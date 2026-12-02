import { prisma } from '../prisma.js';
import { syncPlatformKnowledgeToRag } from '../services/ai/curriculumKnowledgeSeeder.js';

async function main() {
  const results = await syncPlatformKnowledgeToRag();
  const newlyAdded = results.filter((r) => r.status !== 'SKIPPED_DUPLICATE');
  const skipped = results.length - newlyAdded.length;
  const totalDocs = await prisma.knowledgeDocument.count({ where: { scope: 'GLOBAL' } });
  const totalChunks = await prisma.knowledgeChunk.count({ where: { document: { scope: 'GLOBAL' } } });
  const totalEmbeddings = await prisma.embedding.count();

  console.log(
    JSON.stringify(
      {
        syncedEntriesProcessed: results.length,
        newlyIndexedDocs: newlyAdded.length,
        skippedDuplicates: skipped,
        globalKnowledgeDocs: totalDocs,
        globalKnowledgeChunks: totalChunks,
        totalEmbeddings,
      },
      null,
      2
    )
  );
}

main()
  .catch((err) => {
    console.error('RAG book sync failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
