import 'dotenv/config';
import { prisma } from '../prisma.js';
import {
  clearPlacementCorpusCache,
  loadBundledPlacementCorpus,
  persistExtractedDocumentToDb,
} from '../services/placement/placementCorpusService.js';

async function main() {
  const forceReset = process.argv.includes('--reset');
  clearPlacementCorpusCache();
  const bundle = loadBundledPlacementCorpus();

  if (!bundle || !bundle.sources || bundle.sources.length === 0) {
    throw new Error('Could not find backend/assets/placement_training/placement_corpus.json');
  }

  console.log(
    `Loaded placement corpus: ${bundle.sources.length} sources, ${bundle.questions.length} questions, ${bundle.learningMaterials.length} learning materials.`
  );

  if (forceReset) {
    console.log('--reset passed: clearing existing placement training records...');
    await prisma.placementAssessmentResult.deleteMany({});
    await prisma.placementPracticeAttempt.deleteMany({});
    await prisma.placementStudentProgress.deleteMany({});
    await prisma.placementQuestionExplanation.deleteMany({});
    await prisma.placementQuestionAnswer.deleteMany({});
    await prisma.placementQuestionOption.deleteMany({});
    await prisma.placementQuestion.deleteMany({});
    await prisma.placementLearningMaterial.deleteMany({});
    await prisma.placementPdfSource.deleteMany({});
    await prisma.placementSubtopic.deleteMany({});
    await prisma.placementTopic.deleteMany({});
    await prisma.placementSubject.deleteMany({});
  }

  // Group questions and learning materials by sourceFilename
  const qByFile = new Map<string, any[]>();
  for (const q of bundle.questions) {
    const fn = q.sourceFilename;
    if (!qByFile.has(fn)) qByFile.set(fn, []);
    qByFile.get(fn)!.push(q);
  }

  const mByFile = new Map<string, any[]>();
  for (const m of bundle.learningMaterials) {
    const fn = m.sourceFilename;
    if (!mByFile.has(fn)) mByFile.set(fn, []);
    mByFile.get(fn)!.push(m);
  }

  let totalSourcesSeeded = 0;
  let totalQuestionsSeeded = 0;
  let totalMaterialsSeeded = 0;
  let totalSkippedExisting = 0;

  for (const src of bundle.sources) {
    // Check if already seeded by filename + fileHash
    const existing = await prisma.placementPdfSource.findFirst({
      where: { fileHash: src.fileHash, filename: src.filename },
      select: { id: true },
    });
    if (existing) {
      totalSkippedExisting += 1;
      continue;
    }

    // Handle exact duplicate file hash (different filename, e.g., 5_6226494280345583911.pdf)
    const hashExists = await prisma.placementPdfSource.findUnique({
      where: { fileHash: src.fileHash },
      select: { id: true, filename: true },
    });

    if (hashExists) {
      console.log(
        `Skipping byte-identical duplicate file "${src.filename}" (matches "${hashExists.filename}" hash ${src.fileHash.slice(0, 10)})`
      );
      totalSkippedExisting += 1;
      continue;
    }

    const questions = qByFile.get(src.filename) || [];
    const learningMaterials = mByFile.get(src.filename) || [];

    const res = await persistExtractedDocumentToDb(
      {
        report: src,
        questions,
        learningMaterials,
      },
      { autoPublishClean: true }
    );

    totalSourcesSeeded += 1;
    totalQuestionsSeeded += res.stats.questionsCreated;
    totalMaterialsSeeded += res.stats.learningMaterialsCreated;
    console.log(
      `Seeded [${totalSourcesSeeded}] ${src.filename}: Q=${res.stats.questionsCreated}, Mat=${res.stats.learningMaterialsCreated}, Dups=${res.stats.duplicatesFlagged}`
    );
  }

  const [subCnt, topCnt, qTotal, qPub, mTotal, mPub, srcTotal] = await Promise.all([
    prisma.placementSubject.count(),
    prisma.placementTopic.count(),
    prisma.placementQuestion.count(),
    prisma.placementQuestion.count({ where: { isPublished: true } }),
    prisma.placementLearningMaterial.count(),
    prisma.placementLearningMaterial.count({ where: { isPublished: true } }),
    prisma.placementPdfSource.count(),
  ]);

  console.log('\n=== PLACEMENT TRAINING DB SEED SUMMARY ===');
  console.log(`Newly seeded sources: ${totalSourcesSeeded}, skipped existing/dup: ${totalSkippedExisting}`);
  console.log(`Newly seeded questions: ${totalQuestionsSeeded}, learning materials: ${totalMaterialsSeeded}`);
  console.log(
    `DB Totals -> Subjects: ${subCnt}, Topics: ${topCnt}, Sources: ${srcTotal}, Questions: ${qTotal} (Published: ${qPub}), Materials: ${mTotal} (Published: ${mPub})`
  );
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
