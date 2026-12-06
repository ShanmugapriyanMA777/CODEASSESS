import 'dotenv/config';
import http from 'http';
import jwt from 'jsonwebtoken';
import PDFDocument from 'pdfkit';
import app from '../index.js';
import { prisma } from '../prisma.js';
import { getJwtSecret } from '../config/securityConfig.js';

function assert(cond: any, msg: string) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

function buildTestPdfBuffer(lines: string[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.fontSize(12);
    for (const ln of lines) {
      doc.text(ln);
      doc.moveDown(0.3);
    }
    doc.end();
  });
}

async function reqJson(
  baseUrl: string,
  method: string,
  urlPath: string,
  token?: string,
  body?: any
) {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (body !== undefined && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json };
}

async function main() {
  process.env.NODE_ENV = 'test';
  const fallbackOnly = process.argv.includes('--fallback');

  const secret = getJwtSecret();
  let adminUser: any;
  let studentUser: any;
  if (fallbackOnly) {
    adminUser = { id: 'u1111111-1111-1111-1111-111111111111', email: 'varsha.cse@act.edu.in', role: 'ADMIN', name: 'Admin' };
    studentUser = { id: 'u-std-vercel-fallback', email: 'student@test.com', role: 'STUDENT', name: 'Student' };
  } else {
    adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN', isActive: true } });
    studentUser = await prisma.user.findFirst({ where: { role: 'STUDENT', isActive: true } });
    assert(adminUser, 'Expected at least 1 active ADMIN in dev.db');
    assert(studentUser, 'Expected at least 1 active STUDENT in dev.db');

    // Clean any prior placement attempts/results for this test student so assertions are deterministic
    await prisma.placementPracticeAttempt.deleteMany({ where: { studentId: studentUser!.id } });
    await prisma.placementStudentProgress.deleteMany({ where: { studentId: studentUser!.id } });
    await prisma.placementAssessmentResult.deleteMany({ where: { studentId: studentUser!.id } });
  }

  const adminToken = jwt.sign(
    { id: adminUser!.id, email: adminUser!.email, role: 'ADMIN', name: adminUser!.name },
    secret,
    { algorithm: 'HS256', expiresIn: '1h' }
  );
  const studentToken = jwt.sign(
    { id: studentUser!.id, email: studentUser!.email, role: 'STUDENT', name: studentUser!.name },
    secret,
    { algorithm: 'HS256', expiresIn: '1h' }
  );

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as any;
  const baseUrl = `http://127.0.0.1:${addr.port}/api`;
  console.log(`Test server bound at ${baseUrl}`);

  try {
    // 1. Existing endpoints regression check
    const h = await reqJson(baseUrl, 'GET', '/health');
    assert(h.status === 200 && h.json.status === 'healthy', 'Health endpoint failed');

    if (!fallbackOnly) {
      const oldApt = await reqJson(baseUrl, 'GET', '/aptitude/questions', studentToken);
      assert(oldApt.status === 200 && oldApt.json.success, 'Existing aptitude endpoint regressed');

      const oldQ = await reqJson(baseUrl, 'GET', '/questions', studentToken);
      assert(oldQ.status === 200 && oldQ.json.success, 'Existing coding questions endpoint regressed');
      console.log('[PASS] Regression checks on /health, /aptitude, /questions');
    } else {
      console.log('[PASS] Regression check on /health (VERCEL=1 zero-DB mode)');
    }

    // 2. Auth & RBAC enforcement
    const unauth = await reqJson(baseUrl, 'GET', '/placement-training/dashboard');
    assert(unauth.status === 401, `Expected 401 unauth, got ${unauth.status}`);

    const forbidden = await reqJson(baseUrl, 'GET', '/placement-training/admin/overview', studentToken);
    assert(forbidden.status === 403, `Expected 403 student on admin route, got ${forbidden.status}`);
    console.log('[PASS] Auth (401) & Admin RBAC (403) enforced');

    // 3. Student Dashboard metrics check
    const dashRes = await reqJson(baseUrl, 'GET', '/placement-training/dashboard', studentToken);
    assert(dashRes.status === 200 && dashRes.json.success, 'Dashboard failed');
    const summary = dashRes.json.data.summary;
    assert(summary.totalSubjects === 9, `Expected 9 subjects, got ${summary.totalSubjects}`);
    assert(summary.totalTopics === 46, `Expected 46 active topics, got ${summary.totalTopics}`);
    assert(summary.totalQuestions >= 2990, `Expected >= 2990 published Qs, got ${summary.totalQuestions}`);
    assert(summary.totalPdfSources === 32, `Expected 32 unique PDF sources, got ${summary.totalPdfSources}`);
    console.log(`[PASS] Student Dashboard verified: 9 subjects, 46 active topics, ${summary.totalQuestions} published Qs, 32 sources`);

    // 3b. Verify strict sequential order & Answer Guide integration on INFOSYS 12 July paper
    const infCheck = await reqJson(
      baseUrl,
      'GET',
      '/placement-training/questions?mode=learning&company=Infosys&search=' + encodeURIComponent('INFOSYS EXAM PAPER - 12th July 2021.pdf') + '&limit=65',
      studentToken
    );
    assert(infCheck.status === 200 && infCheck.json.data.questions.length >= 60, 'Expected Infosys 12 July questions');
    const infQs: any[] = infCheck.json.data.questions;
    for (let i = 1; i < infQs.length; i++) {
      assert(
        (infQs[i].orderIndex || 0) >= (infQs[i - 1].orderIndex || 0),
        `Questions out of sequential order at idx ${i}: ${infQs[i - 1].orderIndex} -> ${infQs[i].orderIndex}`
      );
    }
    assert(infQs[0].isAnswerAvailable && infQs[0].answerText !== 'Answer Not Available' && infQs[0].explanationText?.length > 10, 'Expected verified answer & explanation from Infosys Answer Guide');
    console.log(`[PASS] Orderly sequencing & Answer Guide solutions verified (${infQs.length} Infosys Qs ordered ${infQs[0].orderIndex}..${infQs[infQs.length - 1].orderIndex})`);

    // 4. Find an MCQ with available answer & test Practice Mode masking vs Learning Mode reveal
    const mcqSearchPractice = await reqJson(
      baseUrl,
      'GET',
      '/placement-training/questions?mode=practice&questionType=MCQ&limit=30',
      studentToken
    );
    assert(mcqSearchPractice.status === 200, 'Search practice failed');
    const qList: any[] = mcqSearchPractice.json.data.questions;
    const practiceQ = qList.find((q) => q.isAnswerAvailable && q.options?.length > 0);
    assert(practiceQ, 'Expected an MCQ with available answer in search');
    assert(practiceQ.answerText === undefined, 'SECURITY: Practice mode leaked answerText!');
    assert(practiceQ.correctOptionKey === undefined, 'SECURITY: Practice mode leaked correctOptionKey!');
    assert(practiceQ.explanationText === undefined, 'SECURITY: Practice mode leaked explanationText!');
    assert(
      practiceQ.options.every((o: any) => o.isCorrect === undefined),
      'SECURITY: Practice mode leaked option.isCorrect!'
    );
    assert(practiceQ.sourceFilename && practiceQ.sourcePageNumber >= 1, 'Missing PDF source reference');

    const mcqSearchLearn = await reqJson(
      baseUrl,
      'GET',
      `/placement-training/questions?mode=learning&questionType=MCQ&search=${encodeURIComponent(practiceQ.uniqueCode)}`,
      studentToken
    );
    assert(mcqSearchLearn.status === 200, 'Learning search failed');
    const foundLearnQ = mcqSearchLearn.json.data.questions.find((q: any) => q.id === practiceQ.id);
    if (!foundLearnQ || !foundLearnQ.answerText || (!foundLearnQ.correctOptionKey && !foundLearnQ.answerText)) {
      console.error('DEBUG learnQ:', { practiceQ, foundLearnQ, totalReturned: mcqSearchLearn.json.data.questions.length });
    }
    assert(
      foundLearnQ && foundLearnQ.answerText && foundLearnQ.answerText !== 'Answer Not Available',
      `Learning mode did not reveal answer (got ${JSON.stringify(foundLearnQ)})`
    );

    const topicLearnRes = await reqJson(
      baseUrl,
      'GET',
      `/placement-training/topics/${practiceQ.topicId}?mode=learning&limit=25`,
      studentToken
    );
    assert(topicLearnRes.status === 200 && Array.isArray(topicLearnRes.json.data.learningMaterials), 'Topic workspace load failed');

    const completeLearnRes = await reqJson(
      baseUrl,
      'POST',
      `/placement-training/topics/${practiceQ.topicId}/complete-learning`,
      studentToken
    );
    assert(completeLearnRes.status === 200 && completeLearnRes.json.success, 'Mark topic learning complete failed');
    console.log(`[PASS] Practice Mode masks answers; Learning Mode reveals answers & citations (${practiceQ.sourceFilename} p.${practiceQ.sourcePageNumber})`);

    // 5. Pick an MCQ with options & explicit correctOptionKey for submit wrong/right test
    const keyLearnQ =
      mcqSearchLearn.json.data.questions.find((q: any) => q.correctOptionKey && q.options?.length > 1) || foundLearnQ;
    const expectedKey = keyLearnQ.correctOptionKey || keyLearnQ.answerText;
    const wrongOpt =
      keyLearnQ.options.find((o: any) => o.optionKey?.toUpperCase() !== String(expectedKey).toUpperCase()) ||
      keyLearnQ.options[0];
    const subWrong = await reqJson(
      baseUrl,
      'POST',
      `/placement-training/questions/${keyLearnQ.id}/submit`,
      studentToken,
      { selectedAnswer: wrongOpt.optionKey, mode: 'PRACTICE', timeSpentSeconds: 12 }
    );
    assert(subWrong.status === 200 && subWrong.json.data.isCorrect === false, 'Wrong option should mark incorrect');

    const subRight = await reqJson(
      baseUrl,
      'POST',
      `/placement-training/questions/${keyLearnQ.id}/submit`,
      studentToken,
      { selectedAnswer: expectedKey, mode: 'PRACTICE', timeSpentSeconds: 8 }
    );
    assert(
      subRight.status === 200 &&
        subRight.json.data.isCorrect === true &&
        subRight.json.data.answerText === keyLearnQ.answerText,
      `Correct option should evaluate true (got ${JSON.stringify(subRight.json)})`
    );

    // 6. Test question without available answer ("Answer Not Available")
    const noAnsSearch = await reqJson(
      baseUrl,
      'GET',
      '/placement-training/questions?mode=learning&company=Infosys&limit=20',
      studentToken
    );
    const noAnsQ = (noAnsSearch.json.data.questions || []).find((q: any) => !q.isAnswerAvailable);
    if (noAnsQ) {
      assert(noAnsQ.answerText === 'Answer Not Available', 'Expected Answer Not Available text');
      const subNoAns = await reqJson(
        baseUrl,
        'POST',
        `/placement-training/questions/${noAnsQ.id}/submit`,
        studentToken,
        { selectedAnswer: 'My working approach', mode: 'PRACTICE' }
      );
      assert(subNoAns.status === 200 && subNoAns.json.data.isCorrect === null, 'Missing-answer question should set isCorrect=null');
    }
    console.log('[PASS] Answer submission, progress tracking, & Answer Not Available flow verified');

    // 7. Topic-wise & Full Placement Assessment start + submit
    const startTest = await reqJson(
      baseUrl,
      'POST',
      '/placement-training/tests/start',
      studentToken,
      { mode: 'FULL_ASSESSMENT', count: 10 }
    );
    assert(startTest.status === 200 && startTest.json.data.questions.length === 10, 'Test start failed');
    const testQs: any[] = startTest.json.data.questions;
    assert(testQs.every((q) => q.answerText === undefined && q.correctOptionKey === undefined), 'Test leaked answers before submit!');

    const fakeAnswers: Record<string, string> = {};
    for (const tq of testQs) {
      fakeAnswers[tq.id] = tq.options?.[0]?.optionKey || '42';
    }
    const submitTest = await reqJson(
      baseUrl,
      'POST',
      '/placement-training/tests/submit',
      studentToken,
      {
        title: startTest.json.data.title,
        mode: 'FULL_ASSESSMENT',
        answers: fakeAnswers,
        questionIds: testQs.map((q) => q.id),
        timeTakenSeconds: 45,
      }
    );
    assert(
      submitTest.status === 200 &&
        submitTest.json.data.result.totalQuestions === 10 &&
        submitTest.json.data.breakdown.length === 10,
      'Test submit grading failed'
    );
    const resultsList = await reqJson(baseUrl, 'GET', '/placement-training/results', studentToken);
    assert(resultsList.status === 200 && resultsList.json.data.length >= 1, 'Results endpoint missing test record');
    console.log('[PASS] Timed Assessment start (answers locked) & submit grading verified');

    // 8. Admin Overview, Non-auto-publish PDF upload, Duplicate rejection, Edit + Publish, Cleanup
    const admOver = await reqJson(baseUrl, 'GET', '/placement-training/admin/overview', adminToken);
    assert(admOver.status === 200 && admOver.json.data.stats.totalQuestions === 3563, `Admin overview count mismatch (got ${admOver.json.data?.stats?.totalQuestions})`);

    if (fallbackOnly) {
      const qQueue = await reqJson(baseUrl, 'GET', '/placement-training/admin/questions?filter=NEEDS_VERIFICATION', adminToken);
      assert(qQueue.status === 200 && qQueue.json.data.questions.length > 0, 'Fallback admin queue failed');
      console.log('[PASS] Vercel zero-DB fallback mode verified end-to-end (Student + Admin read + Practice + Test grading)');
      return;
    }

    const pdfBuf = await buildTestPdfBuffer([
      'Sample Placement Test Paper - Quantitative Aptitude',
      'Q1. A train running at 72 km/hr crosses a pole in 15 seconds. What is the length of the train?',
      'A. 250 m   B. 300 m   C. 320 m   D. 360 m',
      'Answer: Option B',
    ]);
    const form = new FormData();
    form.append('files', new Blob([pdfBuf], { type: 'application/pdf' }), 'sample_verify_upload.pdf');
    const upRes = await reqJson(baseUrl, 'POST', '/placement-training/admin/upload', adminToken, form);
    assert(upRes.status === 201 && upRes.json.success, `Upload failed: ${JSON.stringify(upRes.json)}`);
    const upItem = upRes.json.data.results[0];
    assert(!upItem.duplicateFile && upItem.source?.id, 'Expected newly created PDF source');
    assert(upItem.summary?.publishedCount === 0, 'CRITICAL: Newly uploaded content MUST NEVER auto-publish!');

    const createdSrcId = upItem.source.id;
    const queuedRes = await reqJson(
      baseUrl,
      'GET',
      `/placement-training/admin/questions?pdfSourceId=${createdSrcId}&filter=ALL`,
      adminToken
    );
    assert(queuedRes.status === 200 && queuedRes.json.data.questions.length >= 1, 'Uploaded question not found in queue');
    const stagedQ = queuedRes.json.data.questions[0];
    assert(stagedQ.isPublished === false, 'CRITICAL: Staged question was auto-published!');

    // Duplicate upload check
    const formDup = new FormData();
    formDup.append('files', new Blob([pdfBuf], { type: 'application/pdf' }), 'sample_verify_duplicate.pdf');
    const dupRes = await reqJson(baseUrl, 'POST', '/placement-training/admin/upload', adminToken, formDup);
    assert(dupRes.status === 201 && dupRes.json.data.results[0].duplicateFile === true, 'Duplicate SHA-256 PDF was not flagged');

    // Admin edit + Verify & Publish
    const editRes = await reqJson(
      baseUrl,
      'PUT',
      `/placement-training/admin/questions/${stagedQ.id}`,
      adminToken,
      {
        questionText: `${stagedQ.questionText} (Verified OCR)`,
        verificationStatus: 'VERIFIED',
        isPublished: true,
      }
    );
    assert(editRes.status === 200 && editRes.json.data.isPublished === true, 'Admin update & publish failed');

    // Delete temporary uploaded test source
    const delRes = await reqJson(baseUrl, 'DELETE', `/placement-training/admin/pdfs/${createdSrcId}`, adminToken);
    assert(delRes.status === 200 && delRes.json.success, 'Delete uploaded test source failed');
    console.log('[PASS] Admin PDF upload (never auto-published), duplicate SHA-256 rejection, edit/publish & cleanup verified');

    // 9. Clean up test student attempts so dev.db stays spotless
    await prisma.placementPracticeAttempt.deleteMany({ where: { studentId: studentUser!.id } });
    await prisma.placementStudentProgress.deleteMany({ where: { studentId: studentUser!.id } });
    await prisma.placementAssessmentResult.deleteMany({ where: { studentId: studentUser!.id } });

    console.log('\nALL PLACEMENT TRAINING E2E VERIFICATIONS PASSED 100%!');
  } finally {
    server.close();
    if (!fallbackOnly) {
      await prisma.$disconnect();
    }
  }
}

main().catch((err) => {
  console.error('\nTEST SUITE FAILED:', err);
  process.exit(1);
});
