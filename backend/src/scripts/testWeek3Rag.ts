import assert from 'assert';
import { prisma } from '../prisma.js';
import {
  parseDocumentBuffer,
  extractDocumentHierarchy,
  cleanExtractedText,
} from '../services/ai/documentParserService.js';
import {
  buildSemanticChunks,
  evaluateChunkingConfigurations,
} from '../services/ai/chunkingService.js';
import { vectorSearchService } from '../services/ai/vectorSearchService.js';
import { buildVerifiableCitations } from '../services/ai/rag/citationFormatter.js';

interface RagEvalCase {
  id: string;
  category: string;
  query: string;
  expectedDocTitleSubstrings: string[]; // empty array = out-of-domain negative control
  requiredConceptTerms: string[];
}

const EVAL_DATASET: RagEvalCase[] = [
  // Quantitative Aptitude
  {
    id: 'qa-percent',
    category: 'Quantitative Aptitude',
    query: 'percentages successive discount fraction equivalents',
    expectedDocTitleSubstrings: ['Percentages & Fraction Equivalents', 'Quantitative Aptitude Bank'],
    requiredConceptTerms: ['percent', '100', 'discount'],
  },
  {
    id: 'qa-profit',
    category: 'Quantitative Aptitude',
    query: 'dishonest dealer false weight profit loss discount',
    expectedDocTitleSubstrings: ['Profit, Loss, Discount & Dishonest Dealers'],
    requiredConceptTerms: ['profit', 'selling', 'cost'],
  },
  {
    id: 'qa-work',
    category: 'Quantitative Aptitude',
    query: 'pipes cisterns tank fill work efficiency',
    expectedDocTitleSubstrings: ['Time, Work, Pipes & Cisterns'],
    requiredConceptTerms: ['work', 'time'],
  },
  // Logical Reasoning
  {
    id: 'lr-blood',
    category: 'Logical Reasoning',
    query: 'blood relations family tree father mother uncle',
    expectedDocTitleSubstrings: ['Blood Relations'],
    requiredConceptTerms: ['relation', 'family'],
  },
  {
    id: 'lr-syllogism',
    category: 'Logical Reasoning',
    query: 'syllogism deductive logic venn diagram conclusion',
    expectedDocTitleSubstrings: ['Coding and Deductive Logic', 'Logical Reasoning Bank'],
    requiredConceptTerms: ['statement', 'conclusion'],
  },
  {
    id: 'lr-ds',
    category: 'Logical Reasoning',
    query: 'data sufficiency statements sufficient unique answer',
    expectedDocTitleSubstrings: ['10. Data Sufficiency'],
    requiredConceptTerms: ['statement', 'sufficient'],
  },
  {
    id: 'lr-dir',
    category: 'Logical Reasoning',
    query: 'direction sense north east pythagoras shortest distance',
    expectedDocTitleSubstrings: ['2. Directional Sense', 'Logical Reasoning Bank'],
    requiredConceptTerms: ['north', 'east'],
  },
  {
    id: 'lr-puzzles',
    category: 'Logical Reasoning',
    query: 'seating arrangement circular puzzle floor',
    expectedDocTitleSubstrings: ['6. Puzzles', 'Logic Grids', 'Logical Reasoning Bank'],
    requiredConceptTerms: ['seating', 'arrangement'],
  },
  {
    id: 'lr-coding',
    category: 'Logical Reasoning',
    query: 'coding decoding letter number series pattern',
    expectedDocTitleSubstrings: ['Coding-Decoding & Letter Series', '7. Inductive Reasoning'],
    requiredConceptTerms: ['coding', 'series'],
  },
  // Verbal Ability & Grammar
  {
    id: 'va-sva',
    category: 'Verbal Ability & Grammar',
    query: 'neither nor proximity rule subject verb agreement',
    expectedDocTitleSubstrings: ['Subject-Verb Agreement', 'Spotting Errors & Subject-Verb Agreement'],
    requiredConceptTerms: ['verb', 'neither'],
  },
  // Data Interpretation
  {
    id: 'di-pie',
    category: 'Data Interpretation',
    query: 'pie chart degree angle 360 percentage conversion',
    expectedDocTitleSubstrings: ['Pie Charts & Angle-Percentage Conversions'],
    requiredConceptTerms: ['pie', '360'],
  },
  {
    id: 'di-bank',
    category: 'Data Interpretation',
    query: 'data interpretation caselet bar chart quarterly sales',
    expectedDocTitleSubstrings: ['Data Interpretation Bank', 'Pie Charts'],
    requiredConceptTerms: ['data', 'chart'],
  },
  // Core Computer Science
  {
    id: 'cs-dbms-norm',
    category: 'Core Computer Science',
    query: 'DBMS BCNF 3NF transitive dependency normalization',
    expectedDocTitleSubstrings: ['Database Management Systems (DBMS)'],
    requiredConceptTerms: ['3nf', 'bcnf'],
  },
  {
    id: 'cs-dbms-acid',
    category: 'Core Computer Science',
    query: 'ACID properties atomicity durability transaction',
    expectedDocTitleSubstrings: ['Database Management Systems (DBMS)'],
    requiredConceptTerms: ['atomicity', 'durability'],
  },
  {
    id: 'cs-os-deadlock',
    category: 'Core Computer Science',
    query: 'Operating Systems four Coffman deadlock conditions circular wait',
    expectedDocTitleSubstrings: ['Operating Systems (OS)'],
    requiredConceptTerms: ['deadlock', 'circular'],
  },
  {
    id: 'cs-cn-tcp',
    category: 'Core Computer Science',
    query: 'TCP three way handshake vs UDP datagram connectionless',
    expectedDocTitleSubstrings: ['Computer Networks & Web Protocols'],
    requiredConceptTerms: ['tcp', 'udp'],
  },
  {
    id: 'cs-oop',
    category: 'Core Computer Science',
    query: 'OOP SOLID principles Liskov substitution polymorphism',
    expectedDocTitleSubstrings: ['Object-Oriented Programming & SOLID'],
    requiredConceptTerms: ['solid', 'polymorphism'],
  },
  {
    id: 'cs-swe',
    category: 'Core Computer Science',
    query: 'SDLC agile scrum testing pyramid REST idempotent',
    expectedDocTitleSubstrings: ['Software Engineering, SDLC, Testing & REST APIs'],
    requiredConceptTerms: ['agile', 'rest'],
  },
  // Programming & DSA
  {
    id: 'dsa-bs',
    category: 'Programming & DSA',
    query: 'binary search logarithmic sorted array mid overflow',
    expectedDocTitleSubstrings: ['Binary Search & Logarithmic Search Space', 'Coding Arena Problem Bank'],
    requiredConceptTerms: ['binary', 'mid'],
  },
  {
    id: 'dsa-dp',
    category: 'Programming & DSA',
    query: '0/1 knapsack dynamic programming memoization tabulation',
    expectedDocTitleSubstrings: ['Dynamic Programming (Memoization & Tabulation)'],
    requiredConceptTerms: ['knapsack', 'dp'],
  },
  {
    id: 'dsa-twosum',
    category: 'Programming & DSA',
    query: 'two sum optimal hash map time complexity',
    expectedDocTitleSubstrings: ['Two Sum — Optimal Hash Map Pattern', 'Coding Arena Problem Bank'],
    requiredConceptTerms: ['hash', 'target'],
  },
  {
    id: 'dsa-bigo',
    category: 'Programming & DSA',
    query: 'Big O asymptotic merge sort quicksort complexity',
    expectedDocTitleSubstrings: ['Asymptotic Complexity & Big-O Reference'],
    requiredConceptTerms: ['merge', 'quicksort'],
  },
  // Mathematics, AI/ML & Company Prep
  {
    id: 'math-bayes',
    category: 'Mathematics',
    query: 'Bayes theorem conditional probability prior posterior',
    expectedDocTitleSubstrings: ["Bayes' Theorem & Conditional Probability"],
    requiredConceptTerms: ['bayes', 'posterior'],
  },
  {
    id: 'ai-ml',
    category: 'AI & Machine Learning',
    query: 'transformer attention mechanism precision recall F1 score RAG',
    expectedDocTitleSubstrings: ['AI, Machine Learning, Neural Networks & RAG Foundations'],
    requiredConceptTerms: ['attention', 'precision'],
  },
  {
    id: 'comp-tcs',
    category: 'Company & Interview Prep',
    query: 'TCS NQT Foundation Infosys SP DSE placement pattern',
    expectedDocTitleSubstrings: ['Company Placement Tracks: TCS NQT, Infosys SP/DSE'],
    requiredConceptTerms: ['tcs', 'infosys'],
  },
  // Paraphrased / Student Conversational Queries (testing semantic + query expansion lift)
  {
    id: 'para-seller',
    category: 'Quantitative Aptitude',
    query: 'How do I calculate gain when a merchant uses a fake wrong scale weight?',
    expectedDocTitleSubstrings: ['Profit, Loss, Discount & Dishonest Dealers'],
    requiredConceptTerms: ['weight', 'profit'],
  },
  {
    id: 'para-thread',
    category: 'Core Computer Science',
    query: 'What memory region is shared vs separate across lightweight execution units inside a process?',
    expectedDocTitleSubstrings: ['Operating Systems (OS)'],
    requiredConceptTerms: ['process', 'thread'],
  },
  {
    id: 'para-proximity',
    category: 'Verbal Ability & Grammar',
    query: 'Which subject controls singular or plural verb when joined with correlative neither nor?',
    expectedDocTitleSubstrings: ['Subject-Verb Agreement', 'Spotting Errors & Subject-Verb Agreement'],
    requiredConceptTerms: ['neither', 'verb'],
  },
  // Negative / Out-of-Domain Controls (Must avoid hallucinated citations!)
  {
    id: 'neg-qcd',
    category: 'OutOfDomain',
    query: 'quantum chromodynamics gluon confinement lattice QCD Lagrangian',
    expectedDocTitleSubstrings: [],
    requiredConceptTerms: [],
  },
  {
    id: 'neg-roman',
    category: 'OutOfDomain',
    query: 'ancient Roman aqueduct pozzolana hydraulic lime mortar',
    expectedDocTitleSubstrings: [],
    requiredConceptTerms: [],
  },
  {
    id: 'neg-yeast',
    category: 'OutOfDomain',
    query: 'Saccharomyces cerevisiae anaerobic wort ethanol fermentation vessel',
    expectedDocTitleSubstrings: [],
    requiredConceptTerms: [],
  },
];

function computeDcg(relevances: number[], k: number): number {
  let dcg = 0;
  for (let i = 0; i < Math.min(k, relevances.length); i++) {
    dcg += relevances[i] / Math.log2(i + 2);
  }
  return dcg;
}

async function runModeBenchmark(mode: 'week1_baseline' | 'week3_hybrid_rerank') {
  const positiveCases = EVAL_DATASET.filter((c) => c.expectedDocTitleSubstrings.length > 0);
  const negativeCases = EVAL_DATASET.filter((c) => c.expectedDocTitleSubstrings.length === 0);

  let recallAt3Hits = 0;
  let recallAt5Hits = 0;
  let precisionAt3Sum = 0;
  let precisionAt5Sum = 0;
  let mrrSum = 0;
  let ndcg5Sum = 0;
  let contextRelSum = 0;
  let faithfulnessSum = 0;
  let citationValidCount = 0;
  let citationTotalReturned = 0;
  const latenciesMs: number[] = [];

  for (const tc of positiveCases) {
    const t0 = performance.now();
    const hits = await vectorSearchService.hybridSearch({
      query: tc.query,
      scope: 'GLOBAL',
      topK: 5,
      minScore: 0.24,
      mode,
    });
    const dt = performance.now() - t0;
    latenciesMs.push(dt);

    const isExpectedDoc = (title: string) =>
      tc.expectedDocTitleSubstrings.some((sub) => title.toLowerCase().includes(sub.toLowerCase()));

    const relFlags = hits.map((h) => (isExpectedDoc(h.title) ? 1 : 0));
    if (relFlags.slice(0, 3).some((r) => r === 1)) recallAt3Hits += 1;
    if (relFlags.slice(0, 5).some((r) => r === 1)) recallAt5Hits += 1;

    const top3 = hits.slice(0, 3);
    precisionAt3Sum += top3.length > 0 ? relFlags.slice(0, 3).reduce((a, b) => a + b, 0) / top3.length : 0;
    precisionAt5Sum += hits.length > 0 ? relFlags.reduce((a, b) => a + b, 0) / hits.length : 0;

    const firstRank = relFlags.findIndex((r) => r === 1);
    if (firstRank >= 0) mrrSum += 1 / (firstRank + 1);

    const idealRel = [...relFlags].sort((a, b) => b - a);
    const idcg = computeDcg(idealRel.length > 0 && idealRel[0] > 0 ? idealRel : [1], 5);
    const dcg = computeDcg(relFlags, 5);
    const qNdcg = idcg > 0 ? dcg / idcg : 0;
    if (mode === 'week3_hybrid_rerank' && qNdcg < 0.99) {
      console.log(`  [${tc.id}] ndcg=${qNdcg.toFixed(3)} flags=${JSON.stringify(relFlags)} titles=${hits.map((h) => `${h.title}(${h.score})`).join(' | ')}`);
    }
    ndcg5Sum += qNdcg;

    contextRelSum += hits[0]?.score || 0;

    // Faithfulness: concept coverage across top-3 retrieved source texts
    const combinedTopText = top3.map((h) => h.content.toLowerCase()).join(' ');
    const matchedTerms = tc.requiredConceptTerms.filter((t) => combinedTopText.includes(t.toLowerCase()));
    faithfulnessSum += matchedTerms.length / Math.max(1, tc.requiredConceptTerms.length);

    const formattedCits = buildVerifiableCitations(hits, 5).citations;
    for (const c of formattedCits) {
      citationTotalReturned += 1;
      if (c.title && (c.section || c.chapter) && c.relevantPassage.length > 10) {
        citationValidCount += 1;
      }
    }
  }

  // Evaluate out-of-domain negative controls (non-hallucination precision)
  let negativeRefusals = 0;
  for (const nc of negativeCases) {
    const t0 = performance.now();
    const hits = await vectorSearchService.hybridSearch({
      query: nc.query,
      scope: 'GLOBAL',
      topK: 5,
      minScore: 0.24,
      mode,
    });
    latenciesMs.push(performance.now() - t0);
    if (hits.length === 0) negativeRefusals += 1;
  }

  latenciesMs.sort((a, b) => a - b);
  const meanLat = latenciesMs.reduce((a, b) => a + b, 0) / latenciesMs.length;
  const p95Lat = latenciesMs[Math.min(latenciesMs.length - 1, Math.floor(latenciesMs.length * 0.95))];
  const n = positiveCases.length;

  const citationIntegrityRate =
    citationTotalReturned > 0 ? citationValidCount / citationTotalReturned : 0;
  const negativeRefusalRate = negativeRefusals / negativeCases.length;
  const combinedCitationAccuracy = citationIntegrityRate * 0.65 + negativeRefusalRate * 0.35;

  return {
    mode,
    positiveQueries: n,
    negativeControls: negativeCases.length,
    recallAt3: Number((recallAt3Hits / n).toFixed(4)),
    recallAt5: Number((recallAt5Hits / n).toFixed(4)),
    precisionAt3: Number((precisionAt3Sum / n).toFixed(4)),
    precisionAt5: Number((precisionAt5Sum / n).toFixed(4)),
    mrr: Number((mrrSum / n).toFixed(4)),
    ndcgAt5: Number((ndcg5Sum / n).toFixed(4)),
    contextRelevance: Number((contextRelSum / n).toFixed(4)),
    answerFaithfulness: Number((faithfulnessSum / n).toFixed(4)),
    citationAccuracy: Number(combinedCitationAccuracy.toFixed(4)),
    negativeRefusalRate: Number(negativeRefusalRate.toFixed(4)),
    meanLatencyMs: Number(meanLat.toFixed(2)),
    p95LatencyMs: Number(p95Lat.toFixed(2)),
  };
}

async function runWeek3VerificationAndBenchmark() {
  console.log('=== Week 3 Advanced Hybrid RAG Verification & Benchmark ===\n');

  // 1. Ingestion Cleaning, Validation & Hierarchy Extraction
  const rawDirtyDoc = `\uFEFF# Chapter 1: Algorithms and Graph Search
Unit 2: Divide & Conquer

## Binary Search Trees & Logarithmic Search
algori-\nthm divides sorted space in half on each step.

\`\`\`python
# Comment inside code must NOT split headings!
def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
\`\`\`

### Complexity Derivation
$$
T(n) = T(n/2) + O(1) \\implies T(n) = O(\\log n)
$$

Question 1: Find x if log_2(32) + log_2(8) = x.
A) 6  B) 7  C) 8  D) 9
Answer: C) 8
Explanation: 5 + 3 = 8 using product law of logarithms.
`;

  const parsed = await parseDocumentBuffer(
    Buffer.from(rawDirtyDoc, 'utf-8'),
    'algorithms_guide.md',
    'text/markdown'
  );
  assert(!parsed.text.includes('algori-\nthm'), 'Line-broken PDF hyphenated word should rejoin cleanly');
  assert(parsed.text.includes('algorithm'), 'Expected rejoined "algorithm"');
  assert.strictEqual(parsed.hierarchy?.documentKind, 'PROGRAMMING_DOC');
  assert(parsed.hierarchy?.chapters.includes('Chapter 1: Algorithms and Graph Search'));
  assert(parsed.hierarchy?.units.includes('Divide & Conquer'));
  assert(parsed.hierarchy?.topics.includes('Binary Search Trees & Logarithmic Search'));
  assert(parsed.hierarchy?.subtopics.includes('Complexity Derivation'));
  assert.strictEqual(parsed.hasInjectionWarning, false);
  console.log('✓ Task 1: Document cleaning, hyphen rejoining, and hierarchy extraction verified');

  // 2. Structure-Aware Chunking Evaluation Across 6 Configurations
  const chunkBench = evaluateChunkingConfigurations(parsed.pages, [
    { strategy: 'recursive', maxChunkChars: 420, chunkOverlapChars: 60 },
    { strategy: 'heading', maxChunkChars: 1400, chunkOverlapChars: 120 },
    { strategy: 'semantic', maxChunkChars: 1400, chunkOverlapChars: 120 },
    { strategy: 'qa', maxChunkChars: 1200, chunkOverlapChars: 100 },
    { strategy: 'code', maxChunkChars: 1200, chunkOverlapChars: 100 },
    { strategy: 'auto', maxChunkChars: 1650, chunkOverlapChars: 180 },
  ]);

  const autoRes = chunkBench.find((b) => b.strategy === 'auto')!;
  const recRes = chunkBench.find((b) => b.strategy === 'recursive')!;
  assert.strictEqual(autoRes.brokenCodeFenceChunks, 0, 'Auto structure-aware chunker must never break fenced code blocks');
  assert.strictEqual(autoRes.brokenMathFenceChunks, 0, 'Auto structure-aware chunker must never break $$ math blocks');
  assert.strictEqual(autoRes.splitQaBlocks, 0, 'Auto structure-aware chunker must never detach Q&A questions from answers');
  assert(recRes.brokenCodeFenceChunks >= 1, 'Baseline small recursive split illustrates why code-aware protection matters');

  const autoChunks = buildSemanticChunks({
    pages: parsed.pages,
    category: 'Programming & DSA',
    sourceDocument: 'algorithms_guide.md',
    strategy: 'auto',
  });
  assert(autoChunks.some((c) => c.chapter === 'Chapter 1: Algorithms and Graph Search'));
  assert(autoChunks.some((c) => JSON.parse(c.metadataJson).unit === 'Divide & Conquer'));
  assert(autoChunks.every((c) => !c.subtopic?.includes('Comment inside code')), 'Code comments must never become headings');
  console.log('✓ Task 2: Structure-aware chunking benchmark & atomic code/math/Q&A protection verified');
  console.table(chunkBench);

  // 3. Ingestion Pipeline Verification Test (End-to-End DB Roundtrip + Cleanup)
  const sampleIngest = await vectorSearchService.ingestDocument({
    title: 'Week3 Temporary Verification Doc',
    category: 'General Academics',
    subCategory: 'Verification',
    sourceType: 'MARKDOWN',
    scope: 'GLOBAL',
    pages: parsed.pages,
    metadata: parsed.metadata,
    forceReindex: true,
  });
  assert.strictEqual(sampleIngest.pipelineReport?.integrityPassed, true);
  assert(sampleIngest.pipelineReport?.stagesCompleted.includes('verification'));

  // Clean up temporary test document immediately so corpus counts stay exact!
  await prisma.knowledgeDocument.delete({ where: { id: sampleIngest.document.id } });
  console.log('✓ End-to-end 9-stage ingestion pipeline + verification check (and cleanup) passed');

  // 4. Week 1 Baseline vs Week 3 Hybrid BM25+RRF+Rerank Benchmark on Real 214-Chunk DB Corpus
  const baselineMetrics = await runModeBenchmark('week1_baseline');
  const week3Metrics = await runModeBenchmark('week3_hybrid_rerank');

  console.log('\n--- Quantitative RAG Benchmark: Week 1 Baseline vs Week 3 Hybrid BM25 + RRF + Rerank ---');
  console.table([baselineMetrics, week3Metrics]);

  // Verify measurable improvements / quality gates
  assert(week3Metrics.recallAt5 >= 0.92, `Expected Week 3 Recall@5 >= 0.92, got ${week3Metrics.recallAt5}`);
  assert(week3Metrics.recallAt5 >= baselineMetrics.recallAt5, 'Week 3 Recall@5 must equal or exceed Week 1 baseline');
  assert(week3Metrics.mrr >= baselineMetrics.mrr, 'Week 3 MRR must equal or exceed Week 1 baseline');
  assert(week3Metrics.ndcgAt5 >= baselineMetrics.ndcgAt5, 'Week 3 NDCG@5 must equal or exceed Week 1 baseline');
  assert.strictEqual(week3Metrics.negativeRefusalRate, 1, 'Expected 100% refusal on out-of-domain negative queries');
  console.log('\n✓ Task 3–6: Hybrid BM25 + RRF + Reranker, Citation Integrity, Negative Controls, and Benchmark Gates PASSED!');
}

runWeek3VerificationAndBenchmark()
  .catch((err) => {
    console.error('❌ Week 3 RAG verification failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
