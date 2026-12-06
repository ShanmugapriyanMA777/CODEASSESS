import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import mammoth from 'mammoth';
import { prisma } from '../../prisma.js';
import { validateMagicBytes, validateUploadFile } from '../ai/documentParserService.js';
import { slugifyPlacement } from './placementCorpusService.js';

const MODULE_DIR = __dirname;

async function loadPdfParse(): Promise<any> {
  const mod: any = await import('pdf-parse');
  return mod.default || mod;
}

function findExtractorScript(): string | null {
  const candidates = [
    path.resolve(MODULE_DIR, '../../../../slm_pipeline/placement_pdf_extractor.py'),
    path.resolve(process.cwd(), 'slm_pipeline/placement_pdf_extractor.py'),
    path.resolve(process.cwd(), '../slm_pipeline/placement_pdf_extractor.py'),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function findMediaOutputDir(): string {
  const candidates = [
    path.resolve(MODULE_DIR, '../../../../frontend/public/placement-media'),
    path.resolve(process.cwd(), 'frontend/public/placement-media'),
    path.resolve(process.cwd(), '../frontend/public/placement-media'),
  ];
  const existing = candidates.find((p) => fs.existsSync(path.dirname(p)));
  return existing || path.join(os.tmpdir(), 'codeassess-placement-media');
}

function runPythonExtractor(filePath: string, mediaDir: string): Promise<any | null> {
  const scriptPath = findExtractorScript();
  if (!scriptPath) return Promise.resolve(null);

  return new Promise((resolve) => {
    const env = {
      PATH: process.env.PATH || '',
      SYSTEMROOT: process.env.SYSTEMROOT || '',
      WINDIR: process.env.WINDIR || '',
      TEMP: os.tmpdir(),
      TMP: os.tmpdir(),
    };
    execFile(
      'python',
      [scriptPath, '--file', filePath, '--media-dir', mediaDir],
      { maxBuffer: 30 * 1024 * 1024, timeout: 90000, env },
      (err, stdout) => {
        if (err || !stdout) return resolve(null);
        try {
          resolve(JSON.parse(stdout));
        } catch {
          resolve(null);
        }
      }
    );
  });
}

function normalizeHash(text: string): string {
  const clean = (text || '').toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
  return crypto.createHash('sha256').update(clean).digest('hex');
}

/**
 * Pure TypeScript fallback extraction when Python/PyMuPDF runtime isn't present
 * (e.g. serverless Vercel upload preview or offline runtime).
 */
async function extractFallbackNode(buffer: Buffer, originalName: string, ext: string): Promise<any> {
  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');
  let rawText = '';
  let totalPages = 1;

  if (ext === '.pdf') {
    const pdfParse = await loadPdfParse();
    const parsed = await pdfParse(buffer);
    rawText = String(parsed.text || '');
    totalPages = Number(parsed.numpages || 1);
  } else if (ext === '.docx') {
    const res = await mammoth.extractRawText({ buffer });
    rawText = String(res.value || '');
  } else {
    rawText = buffer.toString('utf-8');
  }

  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const qBlocks: string[][] = [];
  let curr: string[] | null = null;
  for (const ln of lines) {
    if (/^\s*(?:Q\.?\s*\d+|\d{1,3}\s*[.)])\s+\S/i.test(ln)) {
      if (curr) qBlocks.push(curr);
      curr = [ln.trim()];
    } else if (curr) {
      curr.push(ln);
    }
  }
  if (curr) qBlocks.push(curr);

  const questions = qBlocks
    .map((blk, i) => {
      const text = blk.join('\n').trim();
      if (text.length < 15) return null;
      return {
        questionNumberInSource: String(i + 1),
        questionText: text.replace(/^\s*(?:Q\.?\s*\d+|\d{1,3}\s*[.)])\s*/i, ''),
        questionType: 'SHORT_ANSWER',
        subject: 'General Placement Training',
        topic: path.basename(originalName, ext),
        subtopic: 'Uploaded Material',
        companyTag: 'General',
        sourceFilename: originalName,
        sourcePageNumber: 1,
        options: [],
        answerText: 'Answer Not Available',
        correctOptionKey: null,
        isAnswerAvailable: false,
        explanationText: '',
        media: [],
        verificationStatus: 'PENDING_REVIEW',
        verificationNotes: 'Extracted via basic fallback parser; verify formatting and answers.',
        contentHash: normalizeHash(text),
      };
    })
    .filter(Boolean);

  return {
    report: {
      filename: originalName,
      fileHash,
      fileSizeBytes: buffer.length,
      companyTag: 'General',
      documentType: 'MCQ_PAPER',
      totalPages,
      pagesProcessed: totalPages,
      questionsIdentified: questions.length,
      questionsDigitized: questions.length,
      questionsVerified: 0,
      questionsNeedingManualFix: questions.length,
      questionsMissingAnswer: questions.length,
      learningMaterialsCount: 0,
    },
    questions,
    learningMaterials: [],
  };
}

export async function ensureSubjectHierarchy(subjectName: string, topicName: string, subtopicName?: string | null) {
  const sName = (subjectName || 'Quantitative Aptitude').trim();
  const sSlug = slugifyPlacement(sName);
  const subject = await prisma.placementSubject.upsert({
    where: { slug: sSlug },
    update: {},
    create: {
      name: sName,
      slug: sSlug,
      description: `Digitized placement training materials and practice questions for ${sName}.`,
      isPublished: true,
    },
  });

  const tName = (topicName || 'General').trim();
  const tSlug = slugifyPlacement(tName);
  const topic = await prisma.placementTopic.upsert({
    where: { subjectId_slug: { subjectId: subject.id, slug: tSlug } },
    update: {},
    create: {
      subjectId: subject.id,
      name: tName,
      slug: tSlug,
      isPublished: true,
    },
  });

  let subtopic: any = null;
  if (subtopicName && subtopicName.trim()) {
    const stName = subtopicName.trim();
    const stSlug = slugifyPlacement(stName);
    subtopic = await prisma.placementSubtopic.upsert({
      where: { topicId_slug: { topicId: topic.id, slug: stSlug } },
      update: {},
      create: {
        topicId: topic.id,
        name: stName,
        slug: stSlug,
        isPublished: true,
      },
    });
  }

  return { subject, topic, subtopic };
}

/**
 * Digitizes an Admin-uploaded placement PDF/DOCX file into the database with
 * verificationStatus = 'PENDING_REVIEW' / 'NEEDS_VERIFICATION' and isPublished = false.
 * Never automatically publishes unverified uploads.
 */
export async function processAdminPlacementUpload(params: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  uploadedById?: string;
}) {
  const { buffer, originalName, mimeType, uploadedById } = params;
  const safeOriginal = path.basename(originalName || 'upload.pdf');
  const { ext } = validateUploadFile(safeOriginal, mimeType, buffer.length);
  if (!['.pdf', '.docx'].includes(ext)) {
    throw new Error('Only PDF and DOCX files are supported for Placement Training digitization.');
  }
  validateMagicBytes(buffer, ext);

  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');
  const existingSource = await prisma.placementPdfSource.findUnique({ where: { fileHash } });
  if (existingSource) {
    return {
      duplicateFile: true,
      message: `Duplicate file detected: "${existingSource.filename}" has the exact same SHA-256 content hash.`,
      source: existingSource,
    };
  }

  const tmpPath = path.join(os.tmpdir(), `ca-pt-${crypto.randomBytes(12).toString('hex')}${ext}`);
  let extracted: any = null;
  try {
    fs.writeFileSync(tmpPath, buffer);
    const mediaDir = findMediaOutputDir();
    extracted = await runPythonExtractor(tmpPath, mediaDir);
  } finally {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch (_) {}
  }

  if (!extracted) {
    extracted = await extractFallbackNode(buffer, safeOriginal, ext);
  }

  const rep = extracted.report;
  const source = await prisma.placementPdfSource.create({
    data: {
      filename: safeOriginal,
      fileHash,
      fileSizeBytes: buffer.length,
      companyTag: rep.companyTag || 'General',
      documentType: rep.documentType || 'MCQ_PAPER',
      totalPages: Number(rep.totalPages || 1),
      pagesProcessed: Number(rep.pagesProcessed || 1),
      questionsIdentified: Number(rep.questionsIdentified || 0),
      questionsDigitized: Number(rep.questionsDigitized || 0),
      questionsVerified: 0, // Admin uploads start unverified
      questionsNeedingManualFix: Number(rep.questionsNeedingManualFix || 0),
      questionsMissingAnswer: Number(rep.questionsMissingAnswer || 0),
      duplicateCount: 0,
      learningMaterialsCount: Number((extracted.learningMaterials || []).length),
      extractionStatus: 'EXTRACTED',
      extractionReportJson: JSON.stringify(rep),
      uploadedById: uploadedById || null,
    },
  });

  // Persist Learning Materials (unpublished until Admin publishes)
  let savedMaterials = 0;
  for (const mat of extracted.learningMaterials || []) {
    const { subject, topic, subtopic } = await ensureSubjectHierarchy(mat.subject, mat.topic, mat.subtopic);
    await prisma.placementLearningMaterial.create({
      data: {
        subjectId: subject.id,
        topicId: topic.id,
        subtopicId: subtopic?.id || null,
        pdfSourceId: source.id,
        title: String(mat.title || 'Learning Material').slice(0, 300),
        materialType: String(mat.materialType || 'CONCEPT'),
        contentMarkdown: String(mat.contentMarkdown || ''),
        formulasJson: JSON.stringify(mat.formulas || []),
        tablesJson: JSON.stringify(mat.tables || []),
        examplesJson: JSON.stringify(mat.examples || []),
        mediaJson: JSON.stringify(mat.media || []),
        sourceFilename: safeOriginal,
        sourcePageNumber: Number(mat.sourcePageNumber || 1),
        contentHash: mat.contentHash || normalizeHash(mat.contentMarkdown || ''),
        verificationStatus: mat.verificationStatus === 'NEEDS_VERIFICATION' ? 'NEEDS_VERIFICATION' : 'PENDING_REVIEW',
        isPublished: false,
        orderIndex: savedMaterials + 1,
      },
    });
    savedMaterials += 1;
  }

  // Persist Questions with duplicate detection and unverified status (isPublished: false)
  let savedQuestions = 0;
  let dupQuestions = 0;
  for (const q of extracted.questions || []) {
    const { subject, topic, subtopic } = await ensureSubjectHierarchy(q.subject, q.topic, q.subtopic);
    const qHash = q.contentHash || normalizeHash(q.questionText || '');
    const existingDup = qHash
      ? await prisma.placementQuestion.findFirst({
          where: { contentHash: qHash, isDuplicate: false },
          select: { id: true, uniqueCode: true },
        })
      : null;

    const isDup = Boolean(existingDup);
    if (isDup) dupQuestions += 1;

    const uniqueCode = `PT-${slugifyPlacement(rep.companyTag || 'GEN').toUpperCase().slice(0, 4)}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const initialStatus =
      q.verificationStatus === 'NEEDS_VERIFICATION' ? 'NEEDS_VERIFICATION' : 'PENDING_REVIEW';

    const createdQ = await prisma.placementQuestion.create({
      data: {
        uniqueCode,
        subjectId: subject.id,
        topicId: topic.id,
        subtopicId: subtopic?.id || null,
        pdfSourceId: source.id,
        questionText: String(q.questionText || ''),
        questionType: String(q.questionType || 'MCQ'),
        sharedContext: q.sharedContext || null,
        companyTag: q.companyTag || rep.companyTag || 'General',
        sourceFilename: safeOriginal,
        sourcePageNumber: Number(q.sourcePageNumber || 1),
        questionNumberInSource: q.questionNumberInSource ? String(q.questionNumberInSource) : null,
        orderIndex: savedQuestions + 1,
        formula: q.formulaUsed || q.formula || null,
        codeSnippet: q.codeSnippet || null,
        mediaJson: JSON.stringify(q.media || []),
        contentHash: qHash,
        isDuplicate: isDup,
        duplicateOfId: existingDup?.id || null,
        verificationStatus: initialStatus,
        verificationNotes: q.verificationNotes || null,
        isPublished: false,
        options: {
          create: (q.options || []).map((o: any, idx: number) => ({
            optionKey: String(o.optionKey || String.fromCharCode(65 + idx)),
            optionText: String(o.optionText || ''),
            isCorrect: Boolean(o.isCorrect),
            orderIndex: Number(o.orderIndex || idx + 1),
          })),
        },
        answer: {
          create: {
            answerText: String(q.answerText || 'Answer Not Available'),
            correctOptionKey: q.correctOptionKey || null,
            isAnswerAvailable: Boolean(q.isAnswerAvailable),
          },
        },
        explanation: {
          create: {
            explanationText: String(q.explanationText || ''),
            formulaUsed: q.formulaUsed || null,
            sampleAnswersJson: JSON.stringify(q.sampleAnswers || []),
          },
        },
      },
    });
    if (createdQ) savedQuestions += 1;
  }

  const updatedSource = await prisma.placementPdfSource.update({
    where: { id: source.id },
    data: {
      questionsDigitized: savedQuestions,
      duplicateCount: dupQuestions,
      learningMaterialsCount: savedMaterials,
    },
  });

  return {
    duplicateFile: false,
    source: updatedSource,
    summary: {
      filename: safeOriginal,
      totalPages: updatedSource.totalPages,
      pagesProcessed: updatedSource.pagesProcessed,
      questionsDigitized: savedQuestions,
      learningMaterialsCount: savedMaterials,
      duplicateQuestionsDetected: dupQuestions,
      publishedCount: 0,
      note: 'All extracted content has been saved in PENDING_REVIEW / NEEDS_VERIFICATION status for Admin review prior to publishing.',
    },
  };
}
