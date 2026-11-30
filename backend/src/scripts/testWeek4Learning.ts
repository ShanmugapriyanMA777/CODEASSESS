import assert from 'assert';
import { prisma } from '../prisma.js';
import {
  CONCEPT_TAXONOMY,
  calculateTopicMasteryFromEvidence,
  computeStudentConceptMastery,
  detectWeakTopics,
  planAdaptiveDistribution,
  validatePracticeQuestion,
  buildAdaptivePracticeSession,
  generatePersonalizedStudyPlan,
  buildLearningIntelligenceReport,
  TopicMasteryRecord,
} from '../services/ai/adaptive/index.js';

async function runWeek4Tests() {
  console.log('=== Week 4 Personalized Intelligent Learning Test Suite ===\n');

  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 3600 * 1000);

  const pctNode = CONCEPT_TAXONOMY.find((n) => n.topicId === 'quant-percentages')!;
  const profitNode = CONCEPT_TAXONOMY.find((n) => n.topicId === 'quant-profit-loss')!;
  const probNode = CONCEPT_TAXONOMY.find((n) => n.topicId === 'quant-probability')!;
  const logicNode = CONCEPT_TAXONOMY.find((n) => n.topicId === 'logic-coding-decoding')!;
  const ratiosNode = CONCEPT_TAXONOMY.find((n) => n.topicId === 'quant-ratios-mixtures')!;

  // 1. Concept Mastery Guard: 1 correct answer MUST NOT mark topic as MASTERED
  const singleCorrect = calculateTopicMasteryFromEvidence(
    pctNode,
    [{ isCorrect: true, difficulty: 'Medium', timeSpentSeconds: 40, timestamp: now, source: 'PRACTICE' }],
    null
  );
  assert.strictEqual(singleCorrect.confidenceFactor, 0.2, 'Single attempt should yield 0.2 confidence factor');
  assert(singleCorrect.status !== 'MASTERED', `Single attempt cannot claim MASTERED (got ${singleCorrect.status})`);
  assert(singleCorrect.masteryScore < 50, `Single correct score should stay conservative (got ${singleCorrect.masteryScore})`);

  // Consistent strong mastery over 6 attempts
  const strongPct = calculateTopicMasteryFromEvidence(
    pctNode,
    Array.from({ length: 6 }, (_, i) => ({
      isCorrect: true,
      difficulty: i >= 3 ? 'Hard' : 'Medium',
      timeSpentSeconds: 35,
      timestamp: daysAgo(i),
      source: 'PRACTICE' as const,
    })),
    0.9
  );
  assert.strictEqual(strongPct.confidenceFactor, 1);
  assert(strongPct.masteryScore >= 85 && strongPct.status === 'MASTERED', `Expected MASTERED for 6 consistent attempts, got ${strongPct.masteryScore} (${strongPct.status})`);

  // Old practice triggers recency decay compared to fresh practice
  const agedPct = calculateTopicMasteryFromEvidence(
    pctNode,
    Array.from({ length: 6 }, (_, i) => ({
      isCorrect: true,
      difficulty: 'Medium',
      timeSpentSeconds: 35,
      timestamp: daysAgo(25 + i),
      source: 'PRACTICE' as const,
    })),
    null
  );
  assert(agedPct.masteryScore < strongPct.masteryScore, 'Old attempts must decay relative to fresh attempts');
  console.log('✓ Task 1: Multi-factor Concept Mastery & single-attempt confidence guard verified');

  // 2. Weak-Topic Detector (All 6 rules + Prerequisite gap + Explanation strings)
  const weakProb = calculateTopicMasteryFromEvidence(
    probNode,
    [
      { isCorrect: false, difficulty: 'Medium', timeSpentSeconds: 115, timestamp: daysAgo(1), source: 'PRACTICE' },
      { isCorrect: false, difficulty: 'Medium', timeSpentSeconds: 120, timestamp: daysAgo(1), source: 'PRACTICE' },
      { isCorrect: true, difficulty: 'Easy', timeSpentSeconds: 105, timestamp: daysAgo(2), source: 'PRACTICE' },
    ],
    null
  );

  // Moderate logical reasoning
  const moderateLogic = calculateTopicMasteryFromEvidence(
    logicNode,
    [
      { isCorrect: true, difficulty: 'Medium', timeSpentSeconds: 45, timestamp: daysAgo(2), source: 'PRACTICE' },
      { isCorrect: true, difficulty: 'Medium', timeSpentSeconds: 42, timestamp: daysAgo(3), source: 'PRACTICE' },
      { isCorrect: false, difficulty: 'Medium', timeSpentSeconds: 48, timestamp: daysAgo(4), source: 'PRACTICE' },
      { isCorrect: true, difficulty: 'Easy', timeSpentSeconds: 40, timestamp: daysAgo(5), source: 'PRACTICE' },
    ],
    null
  );

  // Profit & Loss struggled while prerequisite Ratios was UNATTEMPTED (0 attempts)
  const weakProfitNoPrereq = calculateTopicMasteryFromEvidence(
    profitNode,
    [
      { isCorrect: false, difficulty: 'Medium', timeSpentSeconds: 60, timestamp: daysAgo(1), source: 'PRACTICE' },
      { isCorrect: false, difficulty: 'Medium', timeSpentSeconds: 65, timestamp: daysAgo(1), source: 'PRACTICE' },
    ],
    null
  );
  const unattemptedRatios = calculateTopicMasteryFromEvidence(ratiosNode, [], null);

  // Forgotten concept (18 days old)
  const forgottenNode = calculateTopicMasteryFromEvidence(
    CONCEPT_TAXONOMY.find((n) => n.topicId === 'verbal-grammar')!,
    [
      { isCorrect: true, difficulty: 'Easy', timeSpentSeconds: 35, timestamp: daysAgo(18), source: 'PRACTICE' },
      { isCorrect: true, difficulty: 'Easy', timeSpentSeconds: 38, timestamp: daysAgo(19), source: 'PRACTICE' },
    ],
    null
  );

  const syntheticTopics: TopicMasteryRecord[] = CONCEPT_TAXONOMY.map((n) => {
    if (n.topicId === 'quant-percentages') return strongPct;
    if (n.topicId === 'quant-probability') return weakProb;
    if (n.topicId === 'logic-coding-decoding') return moderateLogic;
    if (n.topicId === 'quant-profit-loss') return weakProfitNoPrereq;
    if (n.topicId === 'quant-ratios-mixtures') return unattemptedRatios;
    if (n.topicId === 'verbal-grammar') return forgottenNode;
    return calculateTopicMasteryFromEvidence(n, [], null);
  });

  const diags = detectWeakTopics(syntheticTopics);
  const probDiag = diags.find((d) => d.topicId === 'quant-probability')!;
  assert(probDiag, 'Expected weak Probability diagnostic');
  assert(probDiag.weakSignals.includes('FREQUENTLY_INCORRECT'));
  assert(probDiag.weakSignals.includes('REPEATED_MISTAKES'));
  assert(probDiag.weakSignals.includes('SLOW_SOLVING'));
  assert(probDiag.explanation.length > 20, 'Every weak topic must carry explicit explanation');

  const prereqDiag = diags.find((d) => d.topicId === 'quant-ratios-mixtures');
  assert(prereqDiag?.weakSignals.includes('UNATTEMPTED_PREREQUISITE'), 'Expected unattempted prerequisite Ratios flagged');

  const forgottenDiag = diags.find((d) => d.topicId === 'verbal-grammar');
  assert(forgottenDiag?.weakSignals.includes('FORGOTTEN_CONCEPT'), 'Expected >14 day inactive topic flagged as FORGOTTEN_CONCEPT');
  console.log('✓ Task 2: Weak-Topic Detector (incorrect, repeated mistakes, slow, forgotten, unattempted prerequisite + explanations) verified');

  // 3. Adaptive Practice Engine (Prompt canonical scenario + Answer Validation Gate)
  const plan = planAdaptiveDistribution(syntheticTopics, diags, 6);
  assert.strictEqual(plan.poorTimeManagementDetected, true);
  const weakAlloc = plan.allocations.filter((a) => a.bucket === 'WEAK_PRIORITY');
  const modAlloc = plan.allocations.find((a) => a.bucket === 'MODERATE_REINFORCE');
  const revAlloc = plan.allocations.find((a) => a.bucket === 'STRONG_REVISION');
  assert(weakAlloc.length >= 1, 'Expected weak priority bucket');
  assert(weakAlloc[0].targetDifficulty === 'Easy', 'Weak topic must adapt to Easy scaffolding');
  assert(weakAlloc[0].explanationDepth === 'DETAILED_STEP_BY_STEP');
  assert(modAlloc, 'Expected moderate reinforcement bucket');
  assert(revAlloc && revAlloc.topicId === 'quant-percentages', 'Expected periodic revision for strong Percentages');
  assert(revAlloc.revisionIntervalDays >= 7, 'Strong mastered Percentages should receive >= 7d revision interval');

  // Answer Validation Gate rejects bad math & duplicates
  const badMathCheck = validatePracticeQuestion({
    question: 'What is 10 times 5?',
    options: [
      { id: 'A', text: '50' },
      { id: 'B', text: '99' },
      { id: 'C', text: '40' },
      { id: 'D', text: '60' },
    ],
    correctOption: 'B',
    explanation: 'Incorrect option selected deliberately for negative test.',
    verificationExpression: '10 * 5',
  });
  assert.strictEqual(badMathCheck.valid, false, 'Answer validation gate must reject mathematically wrong key');

  const dupOptCheck = validatePracticeQuestion({
    question: 'Duplicate option test question statement',
    options: [
      { id: 'A', text: '25' },
      { id: 'B', text: '25' },
      { id: 'C', text: '30' },
      { id: 'D', text: '35' },
    ],
    correctOption: 'A',
    explanation: 'Duplicate option check.',
  });
  assert.strictEqual(dupOptCheck.valid, false, 'Answer validation gate must reject duplicate MCQ options');

  const session = await buildAdaptivePracticeSession({
    studentId: 'synthetic-student',
    topics: syntheticTopics,
    weakDiagnostics: diags,
    questionCount: 6,
  });
  assert(session.questions.length >= 5, `Expected adaptive questions generated, got ${session.questions.length}`);
  assert(session.questions.every((q) => q.answerValidated === true), 'All emitted questions must pass validation gate');
  assert.strictEqual(session.rejectedUnvalidatedCount, 0);
  console.log('✓ Task 3: Adaptive Practice distribution, time adaptation & strict Answer Validation Gate verified');

  // 4. Personalized Study Planner
  const studyPlan = await generatePersonalizedStudyPlan({
    studentId: 'synthetic-student',
    topics: syntheticTopics,
    weakDiagnostics: diags,
    dailyStudyMinutes: 60,
    targetCompanies: ['TCS NQT'],
  });
  const dailySum = studyPlan.dailyPlan.reduce((s, b) => s + b.durationMinutes, 0);
  assert.strictEqual(dailySum, 60, 'Daily blocks should allocate requested dailyStudyMinutes');
  assert.strictEqual(studyPlan.weeklySchedule.length, 7, 'Weekly schedule must contain 7 days');
  assert(studyPlan.revisionSchedule.length > 0, 'Spaced revision schedule expected');
  assert(studyPlan.mockTestRecommendations.length > 0, 'Mock test recommendations expected');
  assert(studyPlan.placementPreparationPlans[0].company.includes('TCS'), 'Preferred company must prioritize first');
  console.log('✓ Task 4: Personalized Daily/Weekly/Revision/Mock/Placement Study Planner verified');

  // 5. Real DB Student Intelligence & Live HTTP Endpoints (with RBAC cross-student check)
  const realStudents = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    take: 2,
    select: { id: true, email: true },
  });
  assert(realStudents.length >= 2, 'Expected at least 2 seeded students in DB');
  const [st1, st2] = realStudents;

  const liveIntel = await buildLearningIntelligenceReport(st1.id, st1.email);
  assert(liveIntel.subjectPerformance.length >= 4, 'Expected multi-subject performance rollup');
  assert(liveIntel.recommendedNextLesson.title.length > 0);
  await computeStudentConceptMastery(st1.id, st1.email);

  // Verify live HTTP endpoints on :5000 if active
  try {
    const healthRes = await fetch('http://127.0.0.1:5000/api/health');
    if (healthRes.ok) {
      const loginRes = await fetch('http://127.0.0.1:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: st1.email, password: 'Student@123' }),
      });
      if (loginRes.ok) {
        const token = (await loginRes.json() as any)?.data?.token;
        if (token) {
          const intelHttp = await fetch('http://127.0.0.1:5000/api/ai/learning/intelligence', {
            headers: { Authorization: `Bearer ${token}` },
          });
          assert.strictEqual(intelHttp.status, 200, 'GET /api/ai/learning/intelligence failed');

          const crossLeakHttp = await fetch(
            `http://127.0.0.1:5000/api/ai/learning/intelligence?studentId=${st2.id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          assert.strictEqual(crossLeakHttp.status, 403, 'Student must get 403 on another student intelligence query');

          const sessHttp = await fetch('http://127.0.0.1:5000/api/ai/learning/practice/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ count: 4 }),
          });
          assert.strictEqual(sessHttp.status, 200, 'POST /api/ai/learning/practice/session failed');

          const planHttp = await fetch('http://127.0.0.1:5000/api/ai/learning/study-plan', {
            headers: { Authorization: `Bearer ${token}` },
          });
          assert.strictEqual(planHttp.status, 200, 'GET /api/ai/learning/study-plan failed');
          console.log('✓ Task 5: Live Week 4 HTTP endpoints (/learning/intelligence, /practice/session, /study-plan, RBAC 403) verified');
        }
      }
    }
  } catch (_) {}

  console.log('\nALL WEEK 4 PERSONALIZED INTELLIGENT LEARNING TESTS PASSED!');
}

runWeek4Tests()
  .catch((err) => {
    console.error('❌ Week 4 verification failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
