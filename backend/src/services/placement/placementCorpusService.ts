import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import mammoth from 'mammoth';
import { prisma } from '../../prisma.js';
import { validateMagicBytes, validateUploadFile } from '../ai/documentParserService.js';

const MODULE_DIR = __dirname;

export interface CorpusOption {
  optionKey: string;
  optionText: string;
  isCorrect: boolean;
  orderIndex: number;
}

export interface CorpusQuestion {
  id?: string;
  uniqueCode?: string;
  questionNumberInSource: string;
  orderIndex?: number;
  questionText: string;
  questionType: string;
  subject: string;
  topic: string;
  subtopic: string;
  companyTag: string;
  sourceFilename: string;
  sourcePageNumber: number;
  sharedContext?: string | null;
  options: CorpusOption[];
  answerText: string;
  correctOptionKey?: string | null;
  isAnswerAvailable: boolean;
  explanationText: string;
  formula?: string | null;
  formulaUsed?: string | null;
  codeSnippet?: string | null;
  sampleAnswers?: string[];
  media?: any[];
  verificationStatus: string;
  verificationNotes?: string;
  contentHash: string;
  isDuplicate?: boolean;
  isPublished?: boolean;
  duplicateOfCode?: string;
}

export interface CorpusLearningMaterial {
  id?: string;
  title: string;
  materialType: string;
  subject: string;
  topic: string;
  subtopic: string;
  contentMarkdown: string;
  formulas?: string[];
  tables?: any[];
  examples?: string[];
  media?: any[];
  sourceFilename: string;
  sourcePageNumber: number;
  verificationStatus: string;
  isPublished?: boolean;
  contentHash: string;
}

export interface CorpusSourceReport {
  filename: string;
  fileHash: string;
  fileSizeBytes: number;
  companyTag: string;
  documentType: string;
  totalPages: number;
  pagesProcessed: number;
  questionsIdentified: number;
  questionsDigitized: number;
  questionsVerified: number;
  questionsNeedingManualFix: number;
  questionsMissingAnswer: number;
  learningMaterialsCount: number;
  duplicateCount?: number;
  isDuplicateFile?: boolean;
  duplicateOfFile?: string;
}

export interface PlacementCorpusBundle {
  summary: Record<string, number>;
  sources: CorpusSourceReport[];
  learningMaterials: CorpusLearningMaterial[];
  questions: CorpusQuestion[];
}

function resolveCorpusPath(): string | null {
  const candidates = [
    path.resolve(MODULE_DIR, '../../../assets/placement_training/placement_corpus.json'),
    path.resolve(process.cwd(), 'backend/assets/placement_training/placement_corpus.json'),
    path.resolve(process.cwd(), 'assets/placement_training/placement_corpus.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function resolvePythonExtractorPath(): string | null {
  const candidates = [
    path.resolve(MODULE_DIR, '../../../../slm_pipeline/placement_pdf_extractor.py'),
    path.resolve(process.cwd(), '../slm_pipeline/placement_pdf_extractor.py'),
    path.resolve(process.cwd(), 'slm_pipeline/placement_pdf_extractor.py'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function resolvePublicMediaDir(): string {
  const candidates = [
    path.resolve(MODULE_DIR, '../../../../frontend/public/placement-media'),
    path.resolve(process.cwd(), '../frontend/public/placement-media'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(path.dirname(p))) return p;
  }
  return '';
}

let cachedBundle: PlacementCorpusBundle | null = null;

export function clearPlacementCorpusCache(): void {
  cachedBundle = null;
}

export function loadBundledPlacementCorpus(): PlacementCorpusBundle | null {
  if (cachedBundle) return cachedBundle;
  const corpusPath = resolveCorpusPath();
  if (!corpusPath) return null;
  try {
    const raw = fs.readFileSync(corpusPath, 'utf-8');
    const parsed = JSON.parse(raw) as PlacementCorpusBundle;
    parsed.questions = (parsed.questions || []).map((q, idx) => ({
      ...q,
      id: q.id || `pt-q-${idx + 1}`,
      uniqueCode: q.uniqueCode || `PT-CORP-${idx + 1}`,
      isPublished:
        q.isPublished !== undefined
          ? q.isPublished
          : Boolean(!q.isDuplicate && q.verificationStatus === 'VERIFIED'),
    }));
    parsed.learningMaterials = (parsed.learningMaterials || []).map((m, idx) => ({
      ...m,
      id: m.id || `pt-mat-${idx + 1}`,
      isPublished:
        m.isPublished !== undefined
          ? m.isPublished
          : Boolean(m.verificationStatus === 'VERIFIED'),
    }));
    cachedBundle = parsed;
    return cachedBundle;
  } catch (err: any) {
    console.warn('[PlacementCorpus] Failed to load bundled JSON:', err?.message);
    return null;
  }
}

export function slugify(text: string): string {
  const s = (text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 72);
  return s || 'general';
}

export const slugifyPlacement = slugify;

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function isPlacementDbReady(): Promise<boolean> {
  try {
    const count = await prisma.placementSubject.count();
    return count > 0;
  } catch {
    return false;
  }
}

interface MemoryStudentStore {
  attempts: any[];
  results: any[];
  completedTopicIds: Set<string>;
}

const memoryStudentStores = new Map<string, MemoryStudentStore>();

export function getMemoryStudentStore(studentId: string): MemoryStudentStore {
  let store = memoryStudentStores.get(studentId);
  if (!store) {
    store = { attempts: [], results: [], completedTopicIds: new Set() };
    memoryStudentStores.set(studentId, store);
  }
  return store;
}

function normalizeEvalStr(val: string): string {
  return (val || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^(?:ans(?:wer)?|option)\s*[:.-]?\s*/i, '')
    .trim();
}

export function evaluateStudentResponse(
  q: any,
  selectedAnswer: string
): { isEvaluated: boolean; isCorrect: boolean | null } {
  const cleanSelected = (selectedAnswer || '').trim();
  const ansAvail =
    q?.answer?.isAnswerAvailable !== undefined
      ? Boolean(q.answer.isAnswerAvailable)
      : Boolean(q?.isAnswerAvailable);

  if (!ansAvail) {
    return { isEvaluated: false, isCorrect: null };
  }

  const correctKey = (q?.answer?.correctOptionKey ?? q?.correctOptionKey ?? '').trim().toUpperCase();
  const ansText = (q?.answer?.answerText ?? q?.answerText ?? '').trim();

  if (!cleanSelected) {
    return { isEvaluated: true, isCorrect: false };
  }

  const qType = String(q?.questionType || '').toUpperCase();

  // Descriptive/coding prompts with model answers aren't strict auto-graded unless exact option key matches
  if (['DESCRIPTIVE', 'CODING'].includes(qType) && !correctKey && (!q?.options || q.options.length === 0)) {
    return { isEvaluated: false, isCorrect: null };
  }

  if (correctKey && cleanSelected.toUpperCase() === correctKey) {
    return { isEvaluated: true, isCorrect: true };
  }

  // Also check if student sent option text matching the correct option or answer text
  if (Array.isArray(q?.options) && q.options.length > 0 && correctKey) {
    const matchedOpt = q.options.find(
      (o: any) =>
        String(o.optionKey || '').toUpperCase() === correctKey ||
        Boolean(o.isCorrect)
    );
    if (
      matchedOpt &&
      normalizeEvalStr(cleanSelected) === normalizeEvalStr(String(matchedOpt.optionText || ''))
    ) {
      return { isEvaluated: true, isCorrect: true };
    }
    return { isEvaluated: true, isCorrect: false };
  }

  // Numerical comparison with small floating tolerance
  const numSelected = Number(cleanSelected.replace(/[,%\s]/g, '').replace(/^(rs\.?|inr|\$)/i, ''));
  const numAns = Number(ansText.replace(/[,%\s]/g, '').replace(/^(rs\.?|inr|\$)/i, ''));
  if (!Number.isNaN(numSelected) && !Number.isNaN(numAns) && cleanSelected !== '' && ansText !== '') {
    const tol = Math.max(0.01, Math.abs(numAns) * 0.005);
    return { isEvaluated: true, isCorrect: Math.abs(numSelected - numAns) <= tol };
  }

  if (ansText && ansText !== 'Answer Not Available') {
    const normSel = normalizeEvalStr(cleanSelected);
    const normAns = normalizeEvalStr(ansText);
    if (normSel === normAns) {
      return { isEvaluated: true, isCorrect: true };
    }
    return { isEvaluated: true, isCorrect: false };
  }

  return { isEvaluated: false, isCorrect: null };
}

export function serializeQuestionForStudent(
  q: any,
  mode: 'learning' | 'practice' | 'test',
  attemptMap?: Map<string, any>
) {
  const lastAttempt = attemptMap ? attemptMap.get(q.id) || null : null;
  const shouldReveal = mode === 'learning' || (mode === 'practice' && Boolean(lastAttempt));

  const media = Array.isArray(q.media) ? q.media : safeJsonParse<any[]>(q.mediaJson, []);
  const optionsRaw = Array.isArray(q.options) ? q.options : [];
  const options = optionsRaw.map((o: any, idx: number) => ({
    id: o.id,
    optionKey: String(o.optionKey || String.fromCharCode(65 + idx)),
    optionText: String(o.optionText || ''),
    orderIndex: Number(o.orderIndex || idx + 1),
    ...(shouldReveal ? { isCorrect: Boolean(o.isCorrect) } : {}),
  }));

  const isAnswerAvailable =
    q?.answer?.isAnswerAvailable !== undefined
      ? Boolean(q.answer.isAnswerAvailable)
      : Boolean(q?.isAnswerAvailable);

  const correctOptionKey = q?.answer?.correctOptionKey ?? q?.correctOptionKey ?? null;
  const answerText = q?.answer?.answerText ?? q?.answerText ?? 'Answer Not Available';
  const explanationText = q?.explanation?.explanationText ?? q?.explanationText ?? '';
  const formulaUsed = q?.explanation?.formulaUsed ?? q?.formulaUsed ?? q?.formula ?? null;
  const sampleAnswers = Array.isArray(q?.sampleAnswers)
    ? q.sampleAnswers
    : safeJsonParse<string[]>(q?.explanation?.sampleAnswersJson, []);

  return {
    id: q.id,
    uniqueCode: q.uniqueCode || q.id,
    subjectId: q.subjectId || slugifyPlacement(q.subject?.name || q.subject || 'general'),
    subjectName: q.subject?.name || q.subject || 'Placement Training',
    topicId: q.topicId || slugifyPlacement(q.topic?.name || q.topic || 'general'),
    topicName: q.topic?.name || q.topic || 'General',
    subtopicId: q.subtopicId || null,
    subtopicName: q.subtopic?.name || q.subtopic || null,
    questionText: q.questionText,
    questionType: q.questionType || 'MCQ',
    sharedContext: q.sharedContext || null,
    companyTag: q.companyTag || 'General',
    sourceFilename: q.sourceFilename,
    sourcePageNumber: q.sourcePageNumber || 1,
    questionNumberInSource: q.questionNumberInSource || null,
    orderIndex: Number(q.orderIndex || 0),
    formula: q.formula || formulaUsed || null,
    media,
    verificationStatus: q.verificationStatus || 'VERIFIED',
    verificationNotes: q.verificationNotes || '',
    isAnswerAvailable,
    options,
    attempted: Boolean(lastAttempt),
    lastAttempt: lastAttempt
      ? {
          selectedAnswer: lastAttempt.selectedAnswer,
          isCorrect: lastAttempt.isCorrect,
          attemptedAt: lastAttempt.attemptedAt,
        }
      : null,
    // Strictly omit solution/correct key until submission in practice/test mode!
    ...(shouldReveal
      ? {
          correctOptionKey,
          answerText,
          explanationText,
          formulaUsed,
          codeSnippet: q.codeSnippet || null,
          sampleAnswers,
        }
      : {}),
  };
}

function normalizeHash(text: string): string {
  const clean = (text || '').toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
  return crypto.createHash('sha256').update(clean).digest('hex');
}

/**
 * Pure TypeScript fallback extractor used on Vercel/serverless environments
 * if local Python PyMuPDF is not present.
 */
async function extractInNodeFallback(buffer: Buffer, fileName: string, ext: string): Promise<any> {
  let fullText = '';
  let totalPages = 1;

  if (ext === '.pdf') {
    const mod: any = await import('pdf-parse');
    const pdfParse = mod.default || mod;
    const parsed = await pdfParse(buffer);
    fullText = (parsed?.text || '').replace(/\r\n/g, '\n').trim();
    totalPages = parsed?.numpages || 1;
  } else if (ext === '.docx') {
    const res = await mammoth.extractRawText({ buffer });
    fullText = (res?.value || '').replace(/\r\n/g, '\n').trim();
  }

  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');
  const qBlocks = fullText.split(/(?=(?:^|\n)\s*(?:Q\.?\s*\d+|Question\s*\d+|\d{1,3}[\.\)])\s+)/i);
  const questions: CorpusQuestion[] = [];
  let qCounter = 0;

  for (const rawBlk of qBlocks) {
    const blk = rawBlk.trim();
    if (blk.length < 18) continue;
    qCounter += 1;
    questions.push({
      questionNumberInSource: String(qCounter),
      questionText: blk.slice(0, 2000),
      questionType: 'SHORT_ANSWER',
      subject: 'General Placement',
      topic: path.basename(fileName, ext),
      subtopic: 'Uploaded Document',
      companyTag: 'General',
      sourceFilename: fileName,
      sourcePageNumber: 1,
      options: [],
      answerText: 'Answer Not Available',
      correctOptionKey: null,
      isAnswerAvailable: false,
      explanationText: '',
      verificationStatus: 'PENDING_REVIEW',
      verificationNotes: 'Extracted via cloud fallback parser; review & verify before publishing.',
      contentHash: normalizeHash(blk),
    });
  }

  const learningMaterials: CorpusLearningMaterial[] = [];
  if (fullText.length > 0 && questions.length === 0) {
    learningMaterials.push({
      title: `${path.basename(fileName, ext)} — Extracted Content`,
      materialType: 'CONCEPT',
      subject: 'General Placement',
      topic: path.basename(fileName, ext),
      subtopic: 'Uploaded Document',
      contentMarkdown: fullText.slice(0, 40000),
      sourceFilename: fileName,
      sourcePageNumber: 1,
      verificationStatus: 'PENDING_REVIEW',
      contentHash: normalizeHash(fullText.slice(0, 400)),
    });
  }

  return {
    report: {
      filename: fileName,
      fileHash,
      fileSizeBytes: buffer.length,
      companyTag: 'General',
      documentType: questions.length > 0 ? 'MCQ_PAPER' : 'STUDY_MATERIAL',
      totalPages,
      pagesProcessed: totalPages,
      questionsIdentified: questions.length,
      questionsDigitized: questions.length,
      questionsVerified: 0,
      questionsNeedingManualFix: questions.length,
      questionsMissingAnswer: questions.filter((q) => !q.isAnswerAvailable).length,
      learningMaterialsCount: learningMaterials.length,
    },
    questions,
    learningMaterials,
  };
}

/**
 * Validates uploaded PDF/DOCX bytes & runs high-accuracy extraction.
 * New Admin uploads ALWAYS enter with isPublished=false until manually reviewed/published.
 */
export async function extractAndStageUploadedFile(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  uploadedById?: string
) {
  const { ext } = validateUploadFile(fileName, mimeType, buffer.length);
  if (ext !== '.pdf' && ext !== '.docx') {
    throw new Error('Placement Training uploads strictly accept PDF and DOCX files.');
  }
  validateMagicBytes(buffer, ext);

  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');

  // Strict Duplicate File Prevention via fileHash
  const existingSource = await prisma.placementPdfSource.findUnique({ where: { fileHash } });
  if (existingSource) {
    return {
      duplicateFile: true,
      existingSource,
      message: `Duplicate file detected: "${fileName}" has identical SHA-256 hash to existing source "${existingSource.filename}".`,
    };
  }

  let extracted: any = null;
  const pyScript = resolvePythonExtractorPath();
  if (pyScript) {
    const tempFile = path.join(os.tmpdir(), `ca-pt-${crypto.randomBytes(10).toString('hex')}${ext}`);
    const outFile = path.join(os.tmpdir(), `ca-pt-out-${crypto.randomBytes(10).toString('hex')}.json`);
    try {
      fs.writeFileSync(tempFile, buffer);
      const mediaDir = resolvePublicMediaDir();
      const args = [pyScript, '--file', tempFile, '--out', outFile];
      if (mediaDir) args.push('--media-dir', mediaDir);
      await new Promise<void>((resolve, reject) => {
        execFile('python', args, { timeout: 60000, maxBuffer: 25 * 1024 * 1024 }, (err) => {
          if (err) return reject(err);
          resolve();
        });
      });
      if (fs.existsSync(outFile)) {
        extracted = JSON.parse(fs.readFileSync(outFile, 'utf-8'));
      }
    } catch (pyErr: any) {
      console.warn('[PlacementExtractor] Python extractor unavailable, falling back to Node parser:', pyErr?.message);
    } finally {
      try {
        if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
        if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
      } catch (_) {}
    }
  }

  if (!extracted) {
    extracted = await extractInNodeFallback(buffer, fileName, ext);
  }

  // Normalize original upload filename (never expose tmp path)
  extracted.report.filename = fileName;
  extracted.report.fileHash = fileHash;
  extracted.report.fileSizeBytes = buffer.length;
  for (const q of extracted.questions || []) {
    q.sourceFilename = fileName;
  }
  for (const m of extracted.learningMaterials || []) {
    m.sourceFilename = fileName;
  }

  // Persist into DB as PENDING_REVIEW / NEEDS_VERIFICATION and isPublished = false (Rule 8: Never auto-publish unverified uploads!)
  const persisted = await persistExtractedDocumentToDb(extracted, {
    uploadedById,
    autoPublishClean: false,
  });

  return {
    duplicateFile: false,
    source: persisted.source,
    stats: persisted.stats,
  };
}

export async function persistExtractedDocumentToDb(
  extracted: {
    report: CorpusSourceReport;
    questions: CorpusQuestion[];
    learningMaterials: CorpusLearningMaterial[];
  },
  opts: { uploadedById?: string; autoPublishClean: boolean }
) {
  const { report, questions = [], learningMaterials = [] } = extracted;

  const subjectCache = new Map<string, string>();
  const topicCache = new Map<string, string>();
  const subtopicCache = new Map<string, string>();

  async function ensureHierarchy(subjectName: string, topicName: string, subtopicName?: string) {
    const sSlug = slugify(subjectName);
    let subjectId = subjectCache.get(sSlug);
    if (!subjectId) {
      const subRec = await prisma.placementSubject.upsert({
        where: { slug: sSlug },
        update: {},
        create: {
          name: subjectName.trim() || 'General Placement',
          slug: sSlug,
          description: `Digitized study resources & practice questions for ${subjectName}.`,
          isPublished: true,
        },
      });
      subjectId = subRec.id;
      subjectCache.set(sSlug, subjectId);
    }

    const tSlug = slugify(topicName);
    const tKey = `${subjectId}:${tSlug}`;
    let topicId = topicCache.get(tKey);
    if (!topicId) {
      const topRec = await prisma.placementTopic.upsert({
        where: { subjectId_slug: { subjectId, slug: tSlug } },
        update: {},
        create: {
          subjectId,
          name: topicName.trim() || 'General',
          slug: tSlug,
          isPublished: true,
        },
      });
      topicId = topRec.id;
      topicCache.set(tKey, topicId);
    }

    let subtopicId: string | undefined;
    if (subtopicName && subtopicName.trim()) {
      const stSlug = slugify(subtopicName);
      const stKey = `${topicId}:${stSlug}`;
      subtopicId = subtopicCache.get(stKey);
      if (!subtopicId) {
        const stRec = await prisma.placementSubtopic.upsert({
          where: { topicId_slug: { topicId, slug: stSlug } },
          update: {},
          create: {
            topicId,
            name: subtopicName.trim(),
            slug: stSlug,
            isPublished: true,
          },
        });
        subtopicId = stRec.id;
        subtopicCache.set(stKey, subtopicId);
      }
    }

    return { subjectId, topicId, subtopicId };
  }

  const pdfSource = await prisma.placementPdfSource.create({
    data: {
      filename: report.filename,
      fileHash: report.fileHash,
      fileSizeBytes: report.fileSizeBytes || 0,
      companyTag: report.companyTag || 'General',
      documentType: report.documentType || 'MCQ_PAPER',
      totalPages: report.totalPages || 1,
      pagesProcessed: report.pagesProcessed || report.totalPages || 1,
      questionsIdentified: report.questionsIdentified || questions.length,
      questionsDigitized: report.questionsDigitized || questions.length,
      questionsVerified: opts.autoPublishClean ? (report.questionsVerified || 0) : 0,
      questionsNeedingManualFix: report.questionsNeedingManualFix || 0,
      questionsMissingAnswer: report.questionsMissingAnswer || 0,
      duplicateCount: report.duplicateCount || 0,
      learningMaterialsCount: learningMaterials.length,
      extractionStatus: opts.autoPublishClean ? 'REVIEWED' : 'EXTRACTED',
      extractionReportJson: JSON.stringify(report),
      uploadedById: opts.uploadedById || null,
    },
  });

  let createdMatCount = 0;
  for (let idx = 0; idx < learningMaterials.length; idx++) {
    const m = learningMaterials[idx];
    const { subjectId, topicId, subtopicId } = await ensureHierarchy(m.subject, m.topic, m.subtopic);
    const shouldPublish = opts.autoPublishClean && m.verificationStatus === 'VERIFIED';
    await prisma.placementLearningMaterial.create({
      data: {
        subjectId,
        topicId,
        subtopicId: subtopicId || null,
        pdfSourceId: pdfSource.id,
        title: m.title,
        materialType: m.materialType || 'CONCEPT',
        contentMarkdown: m.contentMarkdown,
        formulasJson: m.formulas ? JSON.stringify(m.formulas) : null,
        tablesJson: m.tables ? JSON.stringify(m.tables) : null,
        examplesJson: m.examples ? JSON.stringify(m.examples) : null,
        mediaJson: m.media ? JSON.stringify(m.media) : null,
        sourceFilename: m.sourceFilename || report.filename,
        sourcePageNumber: m.sourcePageNumber || 1,
        contentHash: m.contentHash || normalizeHash(m.contentMarkdown),
        verificationStatus: opts.autoPublishClean ? (m.verificationStatus || 'VERIFIED') : 'PENDING_REVIEW',
        isPublished: shouldPublish,
        orderIndex: idx + 1,
      },
    });
    createdMatCount++;
  }

  let dupDetectedCount = 0;
  let createdQCount = 0;
  for (let idx = 0; idx < questions.length; idx++) {
    const q = questions[idx];
    const { subjectId, topicId, subtopicId } = await ensureHierarchy(q.subject, q.topic, q.subtopic);
    const qHash = q.contentHash || normalizeHash(q.questionText);

    // Check DB duplicate
    const existingDup = qHash
      ? await prisma.placementQuestion.findFirst({ where: { contentHash: qHash, isDuplicate: false }, select: { id: true } })
      : null;
    const isDup = Boolean(q.isDuplicate || existingDup);
    if (isDup) dupDetectedCount++;

    const status = opts.autoPublishClean
      ? (q.verificationStatus || 'VERIFIED')
      : q.verificationStatus === 'NEEDS_VERIFICATION'
        ? 'NEEDS_VERIFICATION'
        : 'PENDING_REVIEW';

    const shouldPublish = Boolean(
      opts.autoPublishClean && !isDup && status === 'VERIFIED'
    );

    const uniqueCode =
      q.uniqueCode || `PT-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${idx + 1}`;

    await prisma.placementQuestion.create({
      data: {
        uniqueCode,
        subjectId,
        topicId,
        subtopicId: subtopicId || null,
        pdfSourceId: pdfSource.id,
        questionText: q.questionText,
        questionType: q.questionType || 'MCQ',
        sharedContext: q.sharedContext || null,
        companyTag: q.companyTag || report.companyTag || 'General',
        sourceFilename: q.sourceFilename || report.filename,
        sourcePageNumber: q.sourcePageNumber || 1,
        questionNumberInSource: q.questionNumberInSource || String(idx + 1),
        orderIndex: Number(q.orderIndex || idx + 1),
        formula: q.formulaUsed || null,
        codeSnippet: q.codeSnippet || null,
        mediaJson: q.media && q.media.length > 0 ? JSON.stringify(q.media) : null,
        contentHash: qHash,
        isDuplicate: isDup,
        duplicateOfId: existingDup?.id || null,
        verificationStatus: status,
        verificationNotes: q.verificationNotes || null,
        isPublished: shouldPublish,
        options: q.options && q.options.length > 0
          ? {
              create: q.options.map((o, oi) => ({
                optionKey: o.optionKey,
                optionText: o.optionText,
                isCorrect: Boolean(o.isCorrect),
                orderIndex: o.orderIndex || oi + 1,
              })),
            }
          : undefined,
        answer: {
          create: {
            answerText: q.answerText || 'Answer Not Available',
            correctOptionKey: q.correctOptionKey || null,
            isAnswerAvailable: Boolean(q.isAnswerAvailable),
          },
        },
        explanation:
          q.explanationText || q.formulaUsed || (q.sampleAnswers && q.sampleAnswers.length > 0)
            ? {
                create: {
                  explanationText: q.explanationText || '',
                  formulaUsed: q.formulaUsed || null,
                  sampleAnswersJson: q.sampleAnswers && q.sampleAnswers.length > 0 ? JSON.stringify(q.sampleAnswers) : null,
                },
              }
            : undefined,
      },
    });
    createdQCount++;
  }

  const updatedSource = await prisma.placementPdfSource.update({
    where: { id: pdfSource.id },
    data: { duplicateCount: dupDetectedCount },
  });

  return {
    source: updatedSource,
    stats: {
      questionsCreated: createdQCount,
      learningMaterialsCreated: createdMatCount,
      duplicatesFlagged: dupDetectedCount,
    },
  };
}
