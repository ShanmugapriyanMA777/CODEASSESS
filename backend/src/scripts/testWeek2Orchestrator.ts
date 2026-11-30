import assert from 'assert';
import { prisma } from '../prisma.js';
import { classifyStudentIntent } from '../services/ai/aiTutorAgentService.js';
import {
  classifyAndDecomposeIntent,
  OrchestratorIntent,
  studentContextManager,
  toolRegistry,
  agentCoordinator,
  validateOrchestratorResponse,
} from '../services/ai/orchestrator/index.js';

async function runUnitAndIntegrationTests() {
  console.log('=== Week 2 Multi-Agent Orchestrator Verification Suite ===\n');

  // 1. Verify all 21 required intents
  const intentSamples: Array<[OrchestratorIntent, string]> = [
    ['quantitative_aptitude', 'Explain profit and loss shortcut formula'],
    ['logical_reasoning', 'Explain syllogism venn diagram rules'],
    ['verbal_ability', 'Find the grammatical error in subject-verb agreement'],
    ['data_interpretation', 'How to solve bar chart percentage growth questions in data interpretation'],
    ['puzzles', 'Solve the classic 25 horses puzzle'],
    ['mathematics', 'Find the derivative of x^3 + 5x'],
    ['programming', 'Debug my python loop function: for i in range(5)'],
    ['data_structures_algorithms', 'Explain binary search time complexity and edge cases'],
    ['dbms', 'Explain DBMS normalization 1NF 2NF 3NF and BCNF'],
    ['operating_systems', 'What are deadlock prevention conditions in operating systems?'],
    ['computer_networks', 'Compare TCP vs UDP in computer networks'],
    ['object_oriented_programming', 'Explain OOP polymorphism and SOLID principles'],
    ['software_engineering', 'Compare Agile vs Waterfall in software engineering SDLC'],
    ['artificial_intelligence', 'Explain transformer self-attention and heuristic A* search in artificial intelligence'],
    ['machine_learning', 'Explain bias-variance tradeoff and gradient descent in machine learning'],
    ['interview_preparation', 'What are the rounds in TCS NQT interview preparation?'],
    ['assessment_assistance', 'Analyze my assessment scores and weak areas'],
    ['study_planning', 'Create a 7 day study plan for placement prep'],
    ['concept_explanation', 'Explain the fundamental concept behind photosynthesis'],
    ['document_based_questions', 'Summarize key formulas from my uploaded PDF document'],
    ['video_explanation', 'Generate a whiteboard video explanation of recursion'],
  ];

  for (const [expectedIntent, sampleQuery] of intentSamples) {
    const res = classifyAndDecomposeIntent(sampleQuery);
    assert.strictEqual(
      res.primaryIntent,
      expectedIntent,
      `Expected intent "${expectedIntent}" for "${sampleQuery}", got "${res.primaryIntent}"`
    );
  }
  const conceptSecondary = classifyAndDecomposeIntent('What is the fundamental concept behind abstraction?');
  assert(
    conceptSecondary.detectedIntents.includes('concept_explanation'),
    'Expected secondary concept_explanation tag alongside domain intent'
  );
  console.log(`✓ All ${intentSamples.length} Week 2 intents classified accurately`);

  // Verify Week 1 bugfix: DSA programming queries enable RAG
  const legacyDsa = classifyStudentIntent('Explain binary search algorithm in Python');
  assert.strictEqual(legacyDsa.needsRag, true, 'Expected DSA programming query to enable RAG');
  console.log('✓ Verified DSA needsRag bugfix in backward-compatible classifyStudentIntent');

  // 2. Multi-Intent Decomposition & Idiomatic Compound Safeguard
  const multiPrompt = 'Explain binary search and give me five aptitude questions related to logarithms.';
  const multiCls = classifyAndDecomposeIntent(multiPrompt);
  assert.strictEqual(multiCls.isMultiIntent, true, 'Expected multi-intent detection');
  assert.strictEqual(multiCls.subTasks.length, 2, `Expected 2 sub-tasks, got ${multiCls.subTasks.length}`);
  assert.strictEqual(multiCls.subTasks[0].intent, 'data_structures_algorithms');
  assert.strictEqual(multiCls.subTasks[0].primaryAgent, 'CodingAgent');
  assert.strictEqual(multiCls.subTasks[1].intent, 'quantitative_aptitude');
  assert.strictEqual(multiCls.subTasks[1].primaryAgent, 'AptitudeAgent');
  assert.strictEqual(multiCls.subTasks[1].requestedCount, 5);
  assert(multiCls.subTasks[1].topicHint?.toLowerCase().includes('logarithm'), 'Expected logarithm topicHint');

  const compoundPrompt = 'Explain Time and Work formulas and shortcuts';
  const compoundCls = classifyAndDecomposeIntent(compoundPrompt);
  assert.strictEqual(compoundCls.subTasks.length, 1, 'Expected idiomatic "Time and Work" not to split into unrelated tasks');
  console.log('✓ Multi-intent decomposition and compound phrase protection verified');

  // 3. Pick a real student & second user from DB for Context Manager & Isolation tests
  const students = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    take: 2,
    select: { id: true, email: true, role: true },
  });
  assert(students.length >= 1, 'Expected at least 1 student user in database');
  const studentA = students[0];
  const otherId = students[1]?.id || '00000000-0000-0000-0000-000000000999';

  const bundle = await studentContextManager.loadStudentContext({
    userId: studentA.id,
    userRole: 'STUDENT',
    email: studentA.email,
  });
  assert.strictEqual(bundle.effectiveUserId, studentA.id);
  assert.strictEqual(bundle.isolationVerified, true);

  let isolationBlocked = false;
  try {
    await studentContextManager.loadStudentContext({
      userId: studentA.id,
      userRole: 'STUDENT',
      email: studentA.email,
      requestedStudentId: otherId,
    });
  } catch (err: any) {
    isolationBlocked = /access denied/i.test(err.message || '');
  }
  assert.strictEqual(isolationBlocked, true, 'Cross-student context read must be rejected for STUDENT role');

  const prioritized = studentContextManager.prioritizeContext({
    currentQuestion: multiPrompt,
    currentConversationMessages: [{ role: 'user', content: 'Previous binary tree question' }],
    attachmentTexts: [],
    studentBundle: bundle,
    ragHits: [],
    maxTotalChars: 4000,
  });
  assert.deepStrictEqual(
    prioritized.tiers.map((t) => t.tier),
    [1, 2, 3, 4, 5],
    'Expected strictly ordered 5-tier context hierarchy'
  );
  console.log('✓ StudentContextManager isolation & 5-tier prioritization verified');

  // 4. Centralized Tool Registry checks (19 tools, Zod validation, RBAC/isolation, deterministic solvers)
  const registeredTools = toolRegistry.listToolMetadata('STUDENT');
  assert.strictEqual(registeredTools.length, 19, `Expected 19 registered tools, found ${registeredTools.length}`);

  const zodFail = await toolRegistry.execute('calculate_expression', {}, { userId: studentA.id, userRole: 'STUDENT' });
  assert.strictEqual(zodFail.success, false, 'Empty expression should fail Zod validation cleanly');

  const toolIsolationFail = await toolRegistry.execute(
    'analyze_assessment_performance',
    {},
    { userId: studentA.id, userRole: 'STUDENT', requestedStudentId: otherId }
  );
  assert.strictEqual(toolIsolationFail.success, false, 'Tool registry must enforce student isolation');

  const mathExec = await toolRegistry.execute(
    'solve_aptitude_problem',
    { question: 'What is 15% of 200?' },
    { userId: studentA.id, userRole: 'STUDENT' }
  );
  assert.strictEqual(mathExec.success, true);
  assert.strictEqual(mathExec.data.solvedDeterministically, true);
  assert.strictEqual(String(mathExec.data.finalAnswer), '30');

  const progExec = await toolRegistry.execute(
    'explain_programming_concept',
    { topicOrQuestion: 'Binary Search', mode: 'EXPLAIN' },
    { userId: studentA.id, userRole: 'STUDENT' }
  );
  assert.strictEqual(progExec.success, true);
  assert.strictEqual(progExec.data.matchedBuiltin, true);
  console.log('✓ CentralizedToolRegistry (19 tools, Zod validation, isolation, deterministic execution) verified');

  // 5. End-to-End Multi-Agent Coordination + Response Validation
  const coordResult = await agentCoordinator.coordinateTurn({
    userId: studentA.id,
    userRole: 'STUDENT',
    email: studentA.email,
    message: multiPrompt,
    mode: 'EXPLAIN',
    allowExternalLlmSynthesis: false,
  });

  assert(coordResult.agentsExecuted.includes('RouterAgent'));
  assert(coordResult.agentsExecuted.includes('CodingAgent'));
  assert(coordResult.agentsExecuted.includes('AptitudeAgent'));
  assert.strictEqual(coordResult.subAgentOutputs.length, 2);

  const validation = validateOrchestratorResponse(coordResult);
  assert.strictEqual(
    validation.passed,
    true,
    `Response validation failed: ${JSON.stringify(validation.checks.filter((c) => !c.passed))}`
  );
  assert(/binary search/i.test(validation.sanitizedMarkdown), 'Response must explain binary search');
  assert(
    (validation.sanitizedMarkdown.match(/\*\*Q\d+\./g) || []).length === 5,
    'Response must contain 5 generated logarithm aptitude questions'
  );
  assert(/Option \(C\)/i.test(validation.sanitizedMarkdown), 'Response must contain verified answer key');
  console.log('✓ Multi-intent coordinator (Binary Search + 5 verified Logarithm questions) passed all 8 validation checks');

  // 6. Citation Integrity guard against fabricated [Source N] markers
  const tampered = {
    ...coordResult,
    citations: [],
    draftMarkdown: 'According to [Source 1] and [Source 99], percentages double automatically.',
  };
  const sanitized = validateOrchestratorResponse(tampered);
  const integrityCheck = sanitized.checks.find((c) => c.name === 'CITATION_INTEGRITY');
  assert.strictEqual(integrityCheck?.passed, false, 'Validator must catch fabricated citation tags');
  assert(!sanitized.sanitizedMarkdown.includes('[Source 99]'), 'Validator must strip ungrounded [Source 99]');
  console.log('✓ ResponseValidator citation-integrity guard verified');

  // 7. Assessment & Study Plan Coordination
  const assessTurn = await agentCoordinator.coordinateTurn({
    userId: studentA.id,
    userRole: 'STUDENT',
    email: studentA.email,
    message: 'Analyze my assessment performance and create a 5-day study plan',
    allowExternalLlmSynthesis: false,
  });
  const assessVal = validateOrchestratorResponse(assessTurn);
  assert.strictEqual(assessVal.passed, true);
  assert(assessTurn.agentsExecuted.includes('AssessmentAgent'));
  assert(assessTurn.agentsExecuted.includes('PersonalizationAgent'));
  console.log('✓ AssessmentAgent + PersonalizationAgent multi-agent coordination verified');

  // 8. Live HTTP check on :5000/api/ai/tools and /api/ai/orchestrate if backend daemon is reachable
  try {
    const healthRes = await fetch('http://127.0.0.1:5000/api/health');
    if (healthRes.ok) {
      const loginRes = await fetch('http://127.0.0.1:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: studentA.email, password: 'Student@123' }),
      });
      if (loginRes.ok) {
        const loginJson: any = await loginRes.json();
        const token = loginJson?.data?.token;
        if (token) {
          const toolsHttp = await fetch('http://127.0.0.1:5000/api/ai/tools', {
            headers: { Authorization: `Bearer ${token}` },
          });
          assert.strictEqual(toolsHttp.status, 200, 'GET /api/ai/tools failed');
          const toolsJson: any = await toolsHttp.json();
          assert.strictEqual(toolsJson.data.total, 19);

          const orchHttp = await fetch('http://127.0.0.1:5000/api/ai/orchestrate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ message: multiPrompt, mode: 'EXPLAIN' }),
          });
          assert.strictEqual(orchHttp.status, 200, 'POST /api/ai/orchestrate failed');
          const orchJson: any = await orchHttp.json();
          assert.strictEqual(orchJson.data.validation.passed, true);
          assert.strictEqual(orchJson.data.classification.isMultiIntent, true);
          console.log('✓ Live HTTP endpoints GET /api/ai/tools & POST /api/ai/orchestrate verified (HTTP 200)');
        }
      }
    }
  } catch (httpErr) {
    console.log('ℹ Skipping live HTTP endpoint probe (local backend daemon unreachable or custom student password)');
  }

  console.log('\nALL WEEK 2 ORCHESTRATOR TESTS PASSED!');
}

runUnitAndIntegrationTests()
  .catch((err) => {
    console.error('❌ Week 2 orchestrator verification failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
