/**
 * Non-destructive Express <-> FastAPI CodeAssess-SLM Bridge Service.
 *
 * When the Python FastAPI SLM Engine (`SLM_SERVICE_URL`, default http://127.0.0.1:8000)
 * is running, routes new CodeAssess-SLM capabilities (Dual RAG, 13-intent router,
 * deterministic aptitude verification, isolated code sandbox, explain/debug/generate)
 * directly to FastAPI. If FastAPI is offline, gracefully falls back to the built-in
 * Node/TypeScript AI & execution services so the existing platform never breaks.
 */

import { codeExecutionService } from '../codeExecutionService.js';
import { agentToolsService } from './agentToolsService.js';
import { aiTutorAgentService } from './aiTutorAgentService.js';
import { adaptiveLearningService } from './adaptiveLearningService.js';
import { prisma } from '../../prisma.js';

const SLM_URL = (process.env.SLM_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const SLM_INTERNAL_KEY = process.env.SLM_INTERNAL_KEY || 'codeassess-local-dev-key';

async function callSlm(
  path: string,
  method: 'GET' | 'POST',
  userId: string,
  body?: any,
  timeoutMs = 15000
): Promise<{ ok: boolean; data?: any }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`${SLM_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-internal-key': SLM_INTERNAL_KEY,
        'x-user-id': userId,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return { ok: false };
    const json: any = await res.json();
    return { ok: true, data: json?.data !== undefined ? json.data : json };
  } catch (_) {
    return { ok: false };
  }
}

export const slmBridgeService = {
  async getHealth(userId: string) {
    const fast = await callSlm('/api/ai/health', 'GET', userId, undefined, 4000);
    if (fast.ok) {
      return { slmEngineConnected: true, ...fast.data };
    }
    return {
      slmEngineConnected: false,
      status: 'degraded_node_fallback',
      service: 'Express Built-in AI Fallback',
      note: `FastAPI SLM service not reachable at ${SLM_URL}; using built-in Node engine.`,
    };
  },

  async getModelInfo(userId: string) {
    const fast = await callSlm('/api/ai/model-info', 'GET', userId, undefined, 4000);
    if (fast.ok) return { slmEngineConnected: true, ...fast.data };
    return {
      slmEngineConnected: false,
      active_inference: {
        mode: 'node_builtin_fallback',
        provider: 'CodeAssess Node Built-in Hybrid AI',
        model: 'codeassess-hybrid-rag-v1',
      },
      supported_languages: ['C', 'C++', 'Python', 'Java'],
      rag_pipelines: ['node_unified_rag'],
    };
  },

  async explainCode(userId: string, email: string | undefined, payload: { code: string; language?: string; question?: string }) {
    const fast = await callSlm('/api/ai/explain-code', 'POST', userId, payload, 20000);
    if (fast.ok) return fast.data;

    const turn = await aiTutorAgentService.runTutorTurn({
      userId,
      userRole: 'STUDENT',
      email,
      mode: 'EXPLAIN',
      message: `Explain this ${payload.language || ''} code line by line:\n\`\`\`${payload.language || ''}\n${payload.code}\n\`\`\`\n${payload.question || ''}`,
    });
    return {
      language: payload.language || 'python',
      explanation_markdown: turn.message.content,
      line_explanations: [],
      sandbox_execution: null,
      sources: turn.citations,
      fallback: true,
    };
  },

  async debugCode(userId: string, email: string | undefined, payload: { code: string; language?: string; error_message?: string; stdin?: string }) {
    const fast = await callSlm('/api/ai/debug-code', 'POST', userId, payload, 25000);
    if (fast.ok) return fast.data;

    const lang = payload.language || 'python';
    const execRes = await codeExecutionService.execute(lang, payload.code, payload.stdin || '');
    const turn = await aiTutorAgentService.runTutorTurn({
      userId,
      userRole: 'STUDENT',
      email,
      mode: 'DEBUG',
      message: `Debug this ${lang} code (execution status: ${execRes.status}, error: ${execRes.stderr || payload.error_message || 'none'}):\n\`\`\`${lang}\n${payload.code}\n\`\`\``,
    });
    return {
      language: lang,
      findings: execRes.stderr ? [execRes.stderr] : [],
      suggestions: [],
      sandbox_result: execRes,
      debug_markdown: turn.message.content,
      sources: turn.citations,
      fallback: true,
    };
  },

  async generateCode(userId: string, email: string | undefined, payload: { prompt: string; language?: string }) {
    const fast = await callSlm('/api/ai/generate-code', 'POST', userId, payload, 20000);
    if (fast.ok) return fast.data;

    const turn = await aiTutorAgentService.runTutorTurn({
      userId,
      userRole: 'STUDENT',
      email,
      mode: 'EXPLAIN',
      message: `Write ${payload.language || 'python'} code for: ${payload.prompt}`,
    });
    return {
      language: payload.language || 'python',
      code: '',
      expected_output: '',
      markdown: turn.message.content,
      sources: turn.citations,
      fallback: true,
    };
  },

  async solveAptitude(userId: string, email: string | undefined, payload: { question: string; category?: string }) {
    const fast = await callSlm('/api/ai/solve-aptitude', 'POST', userId, payload, 20000);
    if (fast.ok) return fast.data;

    const turn = await aiTutorAgentService.runTutorTurn({
      userId,
      userRole: 'STUDENT',
      email,
      mode: 'STEP_BY_STEP',
      pageContext: payload.category ? { category: payload.category } : undefined,
      message: payload.question,
    });
    return {
      solved_deterministically: false,
      needs_clarification: false,
      markdown: turn.message.content,
      sources: turn.citations,
      fallback: true,
    };
  },

  async generatePractice(userId: string, payload: { domain?: string; topic?: string; difficulty?: string; count?: number }) {
    const fast = await callSlm('/api/ai/generate-practice', 'POST', userId, payload, 12000);
    if (fast.ok) return fast.data;

    const toolRes = await agentToolsService.executeTool(
      'generate_practice_questions',
      { category: payload.domain === 'programming' ? 'CODING' : 'All', topic: payload.topic, difficulty: payload.difficulty, count: payload.count || 3 },
      { userId, userRole: 'STUDENT' }
    );
    const items = Array.isArray(toolRes.data) ? toolRes.data : [];
    return { count: items.length, questions: items, fallback: true };
  },

  async searchRag(
    userId: string,
    payload: { query: string; domain?: 'programming' | 'aptitude' | 'auto'; top_k?: number }
  ) {
    const fast = await callSlm('/api/ai/rag/search', 'POST', userId, payload, 5500);
    if (!fast.ok || !Array.isArray(fast.data?.hits)) {
      return [];
    }
    return fast.data.hits.map((h: any, idx: number) => ({
      chunkId: String(h.chunk_id || `${h.document_id || 'slm'}-c${idx}`),
      documentId: String(h.document_id || `slm-${idx}`),
      title: String(h.title || 'Book Reference'),
      category: String(h.category || 'General Academics'),
      chapter: h.category || null,
      topic: h.topic || h.title || null,
      subtopic: null,
      formula: null,
      example: null,
      difficulty: 'Intermediate',
      sourceDocument: String(h.source || h.title || 'Book Reference'),
      sourceType: 'SLM_BOOK_RAG',
      pageNumber: null,
      content: String(h.excerpt || h.content || ''),
      snippet: String(h.excerpt || h.content || '').slice(0, 260),
      semanticScore: Number(h.score || 0),
      keywordScore: Number(h.score || 0),
      score: Number(h.score || 0),
    }));
  },

  async evaluateAnswer(userId: string, payload: { question: string; student_answer: string; expected_answer?: string; question_id?: string; domain?: string; topic?: string }) {
    const fast = await callSlm('/api/ai/evaluate-answer', 'POST', userId, payload, 12000);
    if (fast.ok) return fast.data;

    if (payload.question_id) {
      const toolRes = await agentToolsService.executeTool(
        'evaluate_student_answer',
        { questionId: payload.question_id, selectedOption: payload.student_answer },
        { userId, userRole: 'STUDENT' }
      );
      return { ...toolRes.data, fallback: true };
    }
    return {
      correct: payload.expected_answer
        ? payload.student_answer.trim().toLowerCase() === payload.expected_answer.trim().toLowerCase()
        : null,
      student_answer: payload.student_answer,
      correct_answer: payload.expected_answer || null,
      fallback: true,
    };
  },

  async evaluateCode(userId: string, payload: { language: string; code: string; test_cases?: { input?: string; expected_output?: string }[]; topic?: string }) {
    const fast = await callSlm('/api/ai/evaluate-code', 'POST', userId, payload, 25000);
    if (fast.ok) return fast.data;

    const cases = payload.test_cases && payload.test_cases.length > 0 ? payload.test_cases : [{ input: '', expected_output: undefined }];
    const results: any[] = [];
    let passed = 0;
    let compiled = true;
    for (let i = 0; i < cases.length; i++) {
      const tc = cases[i];
      const execRes = await codeExecutionService.execute(payload.language, payload.code, tc.input || '');
      if (execRes.status === 'Compilation Error') compiled = false;
      const actualNorm = (execRes.stdout || '').trim();
      const expNorm = tc.expected_output !== undefined ? String(tc.expected_output).trim() : null;
      const ok = execRes.status === 'Accepted' && (expNorm === null || actualNorm === expNorm);
      if (ok) passed++;
      results.push({
        case_index: i + 1,
        status: ok ? 'PASSED' : execRes.status !== 'Accepted' ? 'ERROR' : 'FAILED',
        execution_status: execRes.status,
        input: tc.input || '',
        expected_output: tc.expected_output ?? null,
        actual_output: execRes.stdout,
        stderr: execRes.stderr,
        execution_time_ms: execRes.executionTime,
        error: execRes.error,
      });
    }
    return {
      compiled,
      passed_count: passed,
      total_count: results.length,
      all_passed: compiled && passed === results.length,
      isolation_mode: 'node_subprocess_fallback',
      results,
      fallback: true,
    };
  },

  async getLearningProgress(userId: string, email?: string) {
    const fast = await callSlm('/api/ai/analytics/progress', 'GET', userId, undefined, 6000);
    const snapshot = await adaptiveLearningService.refreshAndGetStudentSnapshot(userId, email);
    if (fast.ok) {
      return { ...fast.data, platformSnapshot: snapshot };
    }
    return {
      minimum_attempts_threshold: 3,
      topic_performance: snapshot.weakTopics.map((w) => ({
        domain: w.category === 'CODING' ? 'programming' : 'aptitude',
        topic: w.topic,
        attempts: w.attemptsCount,
        correct: Math.max(0, w.attemptsCount - w.mistakesCount),
        mistakes: w.mistakesCount,
        accuracy: w.accuracy,
        status: w.attemptsCount < 3 ? 'insufficient_data' : w.accuracy >= 75 ? 'strong' : 'needs_practice',
      })),
      strong_topics: [],
      weak_topics: snapshot.weakTopics.filter((w) => w.attemptsCount >= 3).map((w) => `${w.topic} (${w.accuracy}%)`),
      insufficient_data_topics: snapshot.weakTopics.filter((w) => w.attemptsCount < 3).map((w) => `${w.topic} (${w.attemptsCount} attempts)`),
      recommendations: snapshot.recommendations.map((r) => r.recommendedAction),
      platformSnapshot: snapshot,
      fallback: true,
    };
  },

  async listSavedExplanations(userId: string) {
    const fast = await callSlm('/api/ai/saved-explanations', 'GET', userId, undefined, 4000);
    if (fast.ok) return fast.data;
    const notes = await prisma.studentLearningNote.findMany({
      where: { studentId: userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return notes.map((n) => ({
      id: n.id,
      title: n.title,
      domain: n.category || 'general',
      topic: n.topic || '',
      content: n.content,
      created_at: n.createdAt,
    }));
  },

  async saveExplanation(userId: string, body: { title: string; domain?: string; topic?: string; content: string }) {
    const fast = await callSlm('/api/ai/saved-explanations', 'POST', userId, body, 4000);
    if (fast.ok) return fast.data;
    const note = await prisma.studentLearningNote.create({
      data: {
        studentId: userId,
        title: body.title,
        content: body.content,
        category: body.domain || 'general',
        topic: body.topic || null,
      },
    });
    return { id: note.id, title: note.title, domain: note.category, topic: note.topic };
  },
};
