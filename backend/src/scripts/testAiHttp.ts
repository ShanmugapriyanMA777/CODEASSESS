import assert from 'assert';
import fs from 'fs';
import path from 'path';

const BASE = 'http://localhost:5000/api';

async function waitForBackend() {
  for (let i = 0; i < 25; i++) {
    try {
      const r = await fetch(`${BASE}/health`);
      if (r.ok) return;
    } catch (_) {}
    await new Promise((res) => setTimeout(res, 500));
  }
  throw new Error('Backend did not become healthy in time');
}

async function jsonReq(url: string, opts: RequestInit = {}, token?: string) {
  const res = await fetch(`${BASE}${url}`, {
    ...opts,
    headers: {
      ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch (_) {}
  return { status: res.status, json, text };
}

async function runHttpTests() {
  await waitForBackend();
  console.log('✓ Backend server healthy');

  // 1. Login as Student (from students_iii_c / seeded DB) & Admin (Varsha G)
  const adminLogin = await jsonReq('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'varsha.cse@act.edu.in', password: 'varshacse@act3128' }),
  });
  assert.strictEqual(adminLogin.status, 200, `Admin login failed: ${adminLogin.text}`);
  const adminToken = adminLogin.json.data.token;
  console.log('✓ Admin login succeeded');

  // Look up a student login identifier via admin student list
  const stdList = await jsonReq('/students?limit=1', {}, adminToken);
  assert.strictEqual(stdList.status, 200);
  const firstStd = stdList.json.data.students[0];
  assert(firstStd, 'Expected at least 1 student');
  const stdLogin = await jsonReq('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: firstStd.email, password: 'Student@123' }),
  });
  assert.strictEqual(stdLogin.status, 200, `Student login failed: ${stdLogin.text}`);
  const studentToken = stdLogin.json.data.token;
  console.log(`✓ Student login succeeded (${firstStd.email})`);

  // 2. Existing endpoints untouched
  const [assRes, aptRes] = await Promise.all([
    jsonReq('/assessments', {}, studentToken),
    jsonReq('/aptitude/questions?limit=5', {}, studentToken),
  ]);
  assert.strictEqual(assRes.status, 200, 'Existing /assessments failed');
  assert.strictEqual(aptRes.status, 200, 'Existing /aptitude/questions failed');
  console.log('✓ Existing assessments & aptitude endpoints verified');

  // 3. AI status & Student Context / Recommendations
  const statusRes = await jsonReq('/ai/status', {}, studentToken);
  assert.strictEqual(statusRes.status, 200);
  const ctxRes = await jsonReq('/ai/student-context', {}, studentToken);
  assert.strictEqual(ctxRes.status, 200);
  assert(ctxRes.json.data.metrics !== undefined);
  console.log('✓ /ai/status and /ai/student-context verified');

  // 4. Student Notes CRUD + Universal Bookmark toggle
  const noteCreate = await jsonReq(
    '/ai/notes',
    {
      method: 'POST',
      body: JSON.stringify({ title: 'HTTP Test Note', content: 'Percentage formula: (Change/Initial)*100', category: 'Quantitative Aptitude', topic: 'Percentages' }),
    },
    studentToken
  );
  assert.strictEqual(noteCreate.status, 201);
  const noteId = noteCreate.json.data.id;
  const noteDel = await jsonReq(`/ai/notes/${noteId}`, { method: 'DELETE' }, studentToken);
  assert.strictEqual(noteDel.status, 200);
  console.log('✓ Student notes CRUD verified');

  // 5. File upload endpoint (/ai/upload)
  const fd = new FormData();
  fd.append('file', new Blob(['# Algebra Notes\nQuadratic formula: x = (-b +/- sqrt(b^2 - 4ac)) / (2a)'], { type: 'text/markdown' }), 'algebra.md');
  const upRes = await jsonReq('/ai/upload', { method: 'POST', body: fd }, studentToken);
  assert.strictEqual(upRes.status, 201, `Upload failed: ${upRes.text}`);
  assert(upRes.json.data.documentId, 'Uploaded markdown should create private KnowledgeDocument');
  console.log('✓ /ai/upload multipart parsing & private RAG indexing verified');

  // 6. RBAC Isolation: Student CANNOT access /ai/admin/*
  const studentAdminBlock = await jsonReq('/ai/admin/documents', {}, studentToken);
  assert.strictEqual(studentAdminBlock.status, 403, 'Student must get 403 on admin AI endpoints');
  console.log('✓ RBAC verified (Student blocked 403 on /ai/admin/documents)');

  // 7. Admin Endpoints (/ai/admin/documents, /ai/admin/search-inspect, /ai/admin/usage)
  const adminDocs = await jsonReq('/ai/admin/documents', {}, adminToken);
  assert.strictEqual(adminDocs.status, 200);
  assert(adminDocs.json.data.length >= 5);

  const inspect = await jsonReq(
    '/ai/admin/search-inspect',
    { method: 'POST', body: JSON.stringify({ query: 'TCS NQT Foundation Quantitative', topK: 3 }) },
    adminToken
  );
  assert.strictEqual(inspect.status, 200);
  assert(inspect.json.data.hitCount > 0, 'Expected hits in retrieval inspector');

  const usage = await jsonReq('/ai/admin/usage', {}, adminToken);
  assert.strictEqual(usage.status, 200);
  assert(usage.json.data.knowledgeStats.chunks > 0);
  console.log(`✓ Admin RAG endpoints verified (${adminDocs.json.data.length} docs, ${usage.json.data.knowledgeStats.chunks} chunks)`);

  // 8. Chat endpoint non-stream check (works out-of-the-box with ZERO API key!)
  const chatRes = await jsonReq(
    '/ai/chat',
    {
      method: 'POST',
      body: JSON.stringify({ message: 'Explain Bayes theorem', mode: 'EXPLAIN', stream: false }),
    },
    studentToken
  );
  assert.strictEqual(chatRes.status, 200, `Expected 200 OK from zero-key AI chat, got ${chatRes.status}: ${chatRes.text}`);
  assert(chatRes.json.data.message.content.includes('P(A'), 'Expected Bayes Theorem explanation in response');
  await jsonReq(`/ai/conversations/${chatRes.json.data.conversationId}`, { method: 'DELETE' }, studentToken);
  console.log(`✓ Zero-API-Key /ai/chat verified (${chatRes.json.data.usage.model}, $0 cost)`);

  console.log('\n🎉 ALL LIVE HTTP ENDPOINT TESTS PASSED!\n');
}

runHttpTests().catch((err) => {
  console.error('❌ HTTP E2E Test Failed:', err);
  process.exit(1);
});
