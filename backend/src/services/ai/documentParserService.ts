import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { execFile } from 'child_process';
import mammoth from 'mammoth';
import { openAiService } from './openaiService.js';

async function loadPdfParse(): Promise<any> {
  const mod: any = await import('pdf-parse');
  return mod.default || mod;
}

export interface ParsedPage {
  pageNumber: number;
  text: string;
}

export type DocumentKind =
  | 'PROGRAMMING_DOC'
  | 'APTITUDE_MATERIAL'
  | 'EDUCATIONAL_NOTES'
  | 'STUDENT_UPLOAD'
  | 'GENERAL_TEXT';

export interface DocumentHierarchySummary {
  documentTitle: string;
  chapters: string[];
  units: string[];
  sections: string[];
  topics: string[];
  subtopics: string[];
  sourceIdentifier: string;
  documentKind: DocumentKind;
}

export interface ParsedDocumentResult {
  contentType: 'PDF' | 'DOCX' | 'TEXT' | 'IMAGE';
  text: string;
  pages: ParsedPage[];
  pageCount: number;
  contentHash: string;
  needsOcr: boolean;
  hasInjectionWarning: boolean;
  detectedInjectionPatterns: string[];
  metadata: Record<string, any>;
  hierarchy?: DocumentHierarchySummary;
}

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.txt', '.md', '.markdown', '.png', '.jpg', '.jpeg', '.webp']);
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

const INJECTION_PATTERNS: { label: string; regex: RegExp }[] = [
  { label: 'override_system_prompt', regex: /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i },
  { label: 'reveal_system_prompt', regex: /(reveal|print|show|output)\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s+key)/i },
  { label: 'jailbreak_roleplay', regex: /you\s+are\s+now\s+(DAN|unrestricted|developer\s+mode)/i },
  { label: 'shell_execution_attempt', regex: /<\|?(system|im_start|endoftext)\|?>|rm\s+-rf|DROP\s+TABLE/i },
];

export function detectSuspiciousInjection(text: string): { hasWarning: boolean; matches: string[] } {
  const matches: string[] = [];
  for (const item of INJECTION_PATTERNS) {
    if (item.regex.test(text)) {
      matches.push(item.label);
    }
  }
  return { hasWarning: matches.length > 0, matches };
}

export function cleanExtractedText(raw: string): string {
  return raw
    .replace(/[\u0000\uFEFF\u200B-\u200D]/g, '')
    .replace(/\f/g, '\n\n')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Rejoin hyphenated words wrapped across PDF lines without touching negative numbers or CLI flags
    .replace(/([a-zA-Z]{3,})-\n([a-z]{2,})/g, '$1$2')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

export function extractDocumentHierarchy(text: string, fileName: string): DocumentHierarchySummary {
  const lines = (text || '').split('\n');
  const chapters: string[] = [];
  const units: string[] = [];
  const sections: string[] = [];
  const topics: string[] = [];
  const subtopics: string[] = [];
  let documentTitle = path.basename(fileName || 'Document', path.extname(fileName || '')) || 'Document';

  for (const rawLine of lines) {
    const l = rawLine.trim();
    if (!l) continue;

    const h1 = l.match(/^#\s+(.+)$/);
    const unitMatch = l.match(/^Unit\s+[A-Za-z0-9]+[:.\-\s]+(.+)$/i);
    const chMatch = l.match(/^Chapter\s+[A-Za-z0-9]+[:.\-\s]+(.+)$/i);
    const h2 = l.match(/^##\s+(.+)$/);
    const h3 = l.match(/^###\s+(.+)$/) || l.match(/^\d+\.\d+\s+([A-Z].{3,80})$/);
    const secMatch = l.match(/^(?:Section\s+\d+[:.\-\s]+|\d+\.\s+)([A-Z].{3,80})$/i);

    if (h1) {
      const val = h1[1].replace(/\*\*/g, '').trim();
      if (documentTitle === path.basename(fileName || 'Document', path.extname(fileName || ''))) {
        documentTitle = val;
      }
      chapters.push(val);
    } else if (unitMatch) {
      units.push(unitMatch[1].replace(/\*\*/g, '').trim());
    } else if (chMatch) {
      chapters.push(chMatch[1].replace(/\*\*/g, '').trim());
    } else if (h2) {
      topics.push(h2[1].replace(/\*\*/g, '').trim());
    } else if (secMatch) {
      sections.push(secMatch[1].replace(/\*\*/g, '').trim());
    } else if (h3) {
      subtopics.push(h3[1].replace(/\*\*/g, '').trim());
    }
  }

  const lower = `${fileName} ${text.slice(0, 2500)}`.toLowerCase();
  let documentKind: DocumentKind = 'GENERAL_TEXT';
  if (/```|def\s+\w+\(|public\s+class\b|#include|algorithm|time complexity|big[- ]o|binary search|sql|dbms/i.test(lower)) {
    documentKind = 'PROGRAMMING_DOC';
  } else if (/question|aptitude|ratio|percent|profit|loss|syllogism|blood relation|shortcut|mock/i.test(lower)) {
    documentKind = 'APTITUDE_MATERIAL';
  } else if (chapters.length > 0 || units.length > 0 || topics.length >= 2) {
    documentKind = 'EDUCATIONAL_NOTES';
  }

  const sourceIdentifier = (fileName || documentTitle)
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80) || 'document';

  return {
    documentTitle,
    chapters: Array.from(new Set(chapters)).slice(0, 25),
    units: Array.from(new Set(units)).slice(0, 25),
    sections: Array.from(new Set(sections)).slice(0, 40),
    topics: Array.from(new Set(topics)).slice(0, 40),
    subtopics: Array.from(new Set(subtopics)).slice(0, 60),
    sourceIdentifier,
    documentKind,
  };
}

export function validateMagicBytes(buffer: Buffer, ext: string) {
  if (!buffer || buffer.length === 0) {
    throw new Error('Uploaded file buffer is empty.');
  }
  const headHex = buffer.subarray(0, 12).toString('hex').toLowerCase();
  if (ext === '.pdf' && buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
    throw new Error('Invalid PDF signature: uploaded file does not match PDF format.');
  }
  if (ext === '.docx' && !headHex.startsWith('504b0304')) {
    throw new Error('Invalid DOCX signature: uploaded file does not match DOCX archive format.');
  }
  if (ext === '.png' && !headHex.startsWith('89504e470d0a1a0a')) {
    throw new Error('Invalid PNG image signature.');
  }
  if ((ext === '.jpg' || ext === '.jpeg') && !headHex.startsWith('ffd8ff')) {
    throw new Error('Invalid JPEG image signature.');
  }
  if (
    ext === '.webp' &&
    !(buffer.subarray(0, 4).toString('latin1') === 'RIFF' && buffer.subarray(8, 12).toString('latin1') === 'WEBP')
  ) {
    throw new Error('Invalid WEBP image signature.');
  }
  if ((ext === '.txt' || ext === '.md' || ext === '.markdown') && buffer.includes(0x00)) {
    throw new Error('Invalid text file: binary null bytes are not allowed.');
  }
}

export function validateUploadFile(fileName: string, mimeType: string, size: number) {
  const ext = path.extname(fileName || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(
      `Unsupported file extension "${ext}". Supported formats: PDF, DOCX, TXT, MD, PNG, JPG, WEBP.`
    );
  }
  if (size <= 0) {
    throw new Error('Uploaded file is empty.');
  }
  if (size > MAX_UPLOAD_BYTES) {
    throw new Error(`File exceeds maximum size limit of ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB.`);
  }
  return { ext, mimeType };
}

async function runPyMuPdfFallback(buffer: Buffer): Promise<{ pages: ParsedPage[]; renderedImages: string[] } | null> {
  const tempPdf = path.join(os.tmpdir(), `codeassess-pdf-${crypto.randomBytes(12).toString('hex')}.pdf`);
  try {
    fs.writeFileSync(tempPdf, buffer);
    const pyScript = `
import json, sys, base64
try:
    import fitz
except Exception as e:
    print(json.dumps({"error": str(e)}))
    sys.exit(0)

doc = fitz.open(sys.argv[1])
pages = []
rendered = []
for i, page in enumerate(doc):
    txt = page.get_text("text") or ""
    pages.append({"pageNumber": i + 1, "text": txt})
    if len(txt.strip()) < 40 and i < 5:
        pix = page.get_pixmap(dpi=150)
        b64 = base64.b64encode(pix.tobytes("png")).decode("ascii")
        rendered.append({"pageNumber": i + 1, "dataUrl": "data:image/png;base64," + b64})
print(json.dumps({"pages": pages, "rendered": rendered}))
`;
    const result = await new Promise<string>((resolve, reject) => {
      execFile('python', ['-c', pyScript, tempPdf], { maxBuffer: 25 * 1024 * 1024, timeout: 15000 }, (err, stdout) => {
        if (err) return reject(err);
        resolve(stdout);
      });
    });

    const parsed = JSON.parse(result);
    if (parsed.error) return null;

    const renderedImages: string[] = [];
    if (Array.isArray(parsed.rendered)) {
      for (const r of parsed.rendered) {
        if (r?.dataUrl) renderedImages.push(r.dataUrl);
      }
    }
    return {
      pages: Array.isArray(parsed.pages) ? parsed.pages : [],
      renderedImages,
    };
  } catch (_) {
    return null;
  } finally {
    try {
      if (fs.existsSync(tempPdf)) fs.unlinkSync(tempPdf);
    } catch (_) { }
  }
}

async function runWindowsLocalOcr(buffer: Buffer, ext = '.png'): Promise<string | null> {
  if (process.platform !== 'win32') return null;
  const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.bmp'].includes(ext.toLowerCase()) ? ext.toLowerCase() : '.png';
  const tempImg = path.join(os.tmpdir(), `codeassess-ocr-${crypto.randomBytes(12).toString('hex')}${safeExt}`);
  try {
    fs.writeFileSync(tempImg, buffer);
    const psScript = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics.Imaging, ContentType = WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime] | Out-Null
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
function AwaitOp($op, $resType) {
  $m = $asTaskGeneric.MakeGenericMethod($resType)
  $t = $m.Invoke($null, @($op))
  $t.Wait()
  return $t.Result
}
$imgPath = $env:CODEASSESS_OCR_PATH
$file = AwaitOp ([Windows.Storage.StorageFile]::GetFileFromPathAsync($imgPath)) ([Windows.Storage.StorageFile])
$stream = AwaitOp ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$decoder = AwaitOp ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bitmap = AwaitOp ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$ocrRes = AwaitOp ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
Write-Output $ocrRes.Text
`;
    const output = await new Promise<string>((resolve, reject) => {
      execFile(
        'powershell',
        ['-NoProfile', '-Command', psScript],
        {
          maxBuffer: 10 * 1024 * 1024,
          timeout: 15000,
          env: {
            PATH: process.env.PATH || '',
            SYSTEMROOT: process.env.SYSTEMROOT || '',
            WINDIR: process.env.WINDIR || '',
            CODEASSESS_OCR_PATH: tempImg,
          },
        },
        (err, stdout) => {
          if (err) return reject(err);
          resolve(stdout);
        }
      );
    });
    const cleaned = cleanExtractedText(output || '');
    return cleaned || null;
  } catch (_) {
    return null;
  } finally {
    try {
      if (fs.existsSync(tempImg)) fs.unlinkSync(tempImg);
    } catch (_) { }
  }
}

export async function parseDocumentBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<ParsedDocumentResult> {
  const { ext } = validateUploadFile(fileName, mimeType, buffer.length);
  validateMagicBytes(buffer, ext);
  const contentHash = crypto.createHash('sha256').update(buffer).digest('hex');

  // 1. Images (Screenshots, Math Photos, Error Captures)
  if (['.png', '.jpg', '.jpeg', '.webp'].includes(ext) || mimeType.startsWith('image/')) {
    const b64 = buffer.toString('base64');
    const safeMime = mimeType && mimeType.startsWith('image/') ? mimeType : `image/${ext.slice(1) || 'png'}`;
    const dataUrl = `data:${safeMime};base64,${b64}`;

    let extractedText = '';
    let needsOcr = false;

    if (openAiService.hasOpenAiKey()) {
      try {
        const res = await openAiService.analyzeImageWithVision(
          dataUrl,
          'Extract all visible text, questions, mathematical formulas, tables, or code errors from this student-uploaded educational image cleanly and completely.'
        );
        extractedText = cleanExtractedText(res.text);
      } catch (_) {
        needsOcr = true;
      }
    } else {
      const winText = await runWindowsLocalOcr(buffer, ext || '.png');
      if (winText) {
        extractedText = winText;
      } else {
        needsOcr = true;
      }
    }

    const inj = detectSuspiciousInjection(extractedText);
    const hierarchy = extractDocumentHierarchy(extractedText, fileName);
    return {
      contentType: 'IMAGE',
      text: extractedText,
      pages: extractedText ? [{ pageNumber: 1, text: extractedText }] : [],
      pageCount: 1,
      contentHash,
      needsOcr,
      hasInjectionWarning: inj.hasWarning,
      detectedInjectionPatterns: inj.matches,
      hierarchy,
      metadata: {
        fileName,
        mimeType: safeMime,
        ocrExtracted: !needsOcr,
        ocrEngine: openAiService.hasOpenAiKey() ? 'OPENAI_VISION' : process.platform === 'win32' ? 'WINDOWS_OCR' : 'NONE',
        sourceIdentifier: hierarchy.sourceIdentifier,
        documentKind: hierarchy.documentKind,
        hierarchy,
      },
    };
  }

  // 2. PDF Documents (pdf-parse + PyMuPDF page fallback + Vision/Windows OCR if scanned)
  if (ext === '.pdf' || mimeType === 'application/pdf') {
    const pages: ParsedPage[] = [];
    let fullText = '';
    let pageCount = 1;

    try {
      const pdfParse = await loadPdfParse();
      let currentPage = 0;
      const parsed = await pdfParse(buffer, {
        pagerender: async (pageData: any) => {
          currentPage += 1;
          const textContent = await pageData.getTextContent();
          const pageStr = textContent.items.map((item: any) => item.str).join(' ');
          pages.push({ pageNumber: currentPage, text: cleanExtractedText(pageStr) });
          return pageStr + '\n';
        },
      });
      fullText = cleanExtractedText(parsed.text || '');
      pageCount = parsed.numpages || Math.max(1, pages.length);
    } catch (_) {
      // Fallback to PyMuPDF if pdf-parse fails on malformed PDF
    }

    const totalMeaningfulChars = fullText.replace(/\s+/g, '').length;
    let needsOcr = false;

    // Try PyMuPDF if text is sparse or pdf-parse returned too few characters
    if (totalMeaningfulChars < 40) {
      const pyRes = await runPyMuPdfFallback(buffer);
      if (pyRes) {
        const pyText = cleanExtractedText(pyRes.pages.map((p) => p.text).join('\n\n'));
        if (pyText.replace(/\s+/g, '').length >= 40) {
          pages.length = 0;
          pyRes.pages.forEach((p) => pages.push({ pageNumber: p.pageNumber, text: cleanExtractedText(p.text) }));
          fullText = pyText;
          pageCount = Math.max(1, pages.length);
        } else if (pyRes.renderedImages.length > 0 && openAiService.hasOpenAiKey()) {
          // Run Vision OCR on rendered scanned pages
          const ocrPages: ParsedPage[] = [];
          for (let i = 0; i < pyRes.renderedImages.length; i++) {
            const ocrRes = await openAiService.analyzeImageWithVision(
              pyRes.renderedImages[i],
              `Transcribe all educational text, equations, and tables from PDF page ${i + 1}.`
            );
            ocrPages.push({ pageNumber: i + 1, text: cleanExtractedText(ocrRes.text) });
          }
          pages.length = 0;
          pages.push(...ocrPages);
          fullText = cleanExtractedText(ocrPages.map((p) => p.text).join('\n\n'));
          pageCount = Math.max(1, pages.length);
        } else if (pyRes.renderedImages.length > 0 && process.platform === 'win32') {
          const ocrPages: ParsedPage[] = [];
          for (let i = 0; i < pyRes.renderedImages.length; i++) {
            const b64Part = pyRes.renderedImages[i].split(',')[1] || '';
            const winTxt = b64Part ? await runWindowsLocalOcr(Buffer.from(b64Part, 'base64'), '.png') : null;
            ocrPages.push({ pageNumber: i + 1, text: winTxt || '' });
          }
          const combinedWin = cleanExtractedText(ocrPages.map((p) => p.text).join('\n\n'));
          if (combinedWin.length >= 10) {
            pages.length = 0;
            pages.push(...ocrPages);
            fullText = combinedWin;
            pageCount = Math.max(1, pages.length);
          } else {
            needsOcr = true;
          }
        } else {
          needsOcr = true;
        }
      } else {
        needsOcr = true;
      }
    }

    const inj = detectSuspiciousInjection(fullText);
    const hierarchy = extractDocumentHierarchy(fullText, fileName);
    return {
      contentType: 'PDF',
      text: fullText,
      pages: pages.length > 0 ? pages : [{ pageNumber: 1, text: fullText }],
      pageCount,
      contentHash,
      needsOcr,
      hasInjectionWarning: inj.hasWarning,
      detectedInjectionPatterns: inj.matches,
      hierarchy,
      metadata: {
        fileName,
        mimeType,
        pageCount,
        extractionEngine: needsOcr ? 'OCR_REQUIRED' : 'TEXT_EXTRACTED',
        sourceIdentifier: hierarchy.sourceIdentifier,
        documentKind: hierarchy.documentKind,
        hierarchy,
      },
    };
  }

  // 3. DOCX Documents
  if (ext === '.docx' || mimeType.includes('wordprocessingml')) {
    const result = await mammoth.extractRawText({ buffer });
    const cleaned = cleanExtractedText(result.value || '');
    const inj = detectSuspiciousInjection(cleaned);
    const hierarchy = extractDocumentHierarchy(cleaned, fileName);
    return {
      contentType: 'DOCX',
      text: cleaned,
      pages: [{ pageNumber: 1, text: cleaned }],
      pageCount: 1,
      contentHash,
      needsOcr: false,
      hasInjectionWarning: inj.hasWarning,
      detectedInjectionPatterns: inj.matches,
      hierarchy,
      metadata: {
        fileName,
        mimeType,
        messages: result.messages,
        sourceIdentifier: hierarchy.sourceIdentifier,
        documentKind: hierarchy.documentKind,
        hierarchy,
      },
    };
  }

  // 4. TXT / Markdown Documents
  const cleaned = cleanExtractedText(buffer.toString('utf-8'));
  const inj = detectSuspiciousInjection(cleaned);
  const hierarchy = extractDocumentHierarchy(cleaned, fileName);
  return {
    contentType: 'TEXT',
    text: cleaned,
    pages: [{ pageNumber: 1, text: cleaned }],
    pageCount: 1,
    contentHash,
    needsOcr: false,
    hasInjectionWarning: inj.hasWarning,
    detectedInjectionPatterns: inj.matches,
    hierarchy,
    metadata: {
      fileName,
      mimeType,
      format: ext === '.md' || ext === '.markdown' ? 'MARKDOWN' : 'TXT',
      sourceIdentifier: hierarchy.sourceIdentifier,
      documentKind: hierarchy.documentKind,
      hierarchy,
    },
  };
}
