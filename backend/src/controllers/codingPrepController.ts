import fs from 'fs';
import path from 'path';
import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { codeExecutionService } from '../services/codeExecutionService.js';
import { evaluationService } from '../services/evaluationService.js';
import { getPublicErrorMessage } from '../config/securityConfig.js';

const MODULE_DIR = __dirname;
const ALLOWED_CODE_LANGUAGES = new Set(['python', 'py', 'java', 'c', 'cpp', 'c++', 'javascript', 'js']);
const MAX_SOURCE_CODE_LENGTH = 100000;
const MAX_CUSTOM_INPUT_LENGTH = 250000;

interface CodingPrepDataset {
  version: string;
  title: string;
  totalProblems: number;
  sections: any[];
  topics: any[];
  topicHelpers: Record<string, any>;
  problems: any[];
}

let cachedDataset: CodingPrepDataset | null = null;
let cachedIndexById: Map<string, any> | null = null;

function resolveDatasetPath(): string | null {
  const candidates = [
    path.resolve(MODULE_DIR, '../../assets/coding_prep/coding_dataset.json'),
    path.resolve(process.cwd(), 'backend/assets/coding_prep/coding_dataset.json'),
    path.resolve(process.cwd(), 'assets/coding_prep/coding_dataset.json'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function getDataset(): CodingPrepDataset {
  if (cachedDataset && cachedIndexById) return cachedDataset;
  const datasetPath = resolveDatasetPath();
  if (!datasetPath) {
    throw new Error('Coding preparation dataset asset not found');
  }
  const raw = fs.readFileSync(datasetPath, 'utf-8');
  const parsed = JSON.parse(raw) as CodingPrepDataset;
  const map = new Map<string, any>();
  for (const p of parsed.problems || []) {
    if (p.id) map.set(p.id, p);
    if (p.slug) map.set(p.slug, p);
  }
  cachedDataset = parsed;
  cachedIndexById = map;
  return cachedDataset;
}

function validateCodePayload(language: unknown, sourceCode: unknown, customInput?: unknown): string | null {
  if (typeof language !== 'string' || !ALLOWED_CODE_LANGUAGES.has(language.toLowerCase().trim())) {
    return 'Unsupported programming language. Supported: Python, Java, C++, C.';
  }
  if (typeof sourceCode !== 'string' || !sourceCode.trim()) {
    return 'sourceCode must be a non-empty string.';
  }
  if (sourceCode.length > MAX_SOURCE_CODE_LENGTH) {
    return 'Source code exceeds the 100KB size limit.';
  }
  if (customInput !== undefined && customInput !== null) {
    if (typeof customInput !== 'string' || customInput.length > MAX_CUSTOM_INPUT_LENGTH) {
      return 'Custom input exceeds the 250KB size limit.';
    }
  }
  return null;
}

export async function getCodingCatalog(req: AuthRequest, res: Response) {
  try {
    const dataset = getDataset();
    const { sectionKey, topicId, difficulty, search } = req.query;

    let filtered = dataset.problems || [];
    if (sectionKey && sectionKey !== 'ALL') {
      filtered = filtered.filter((p) => p.sectionKey === String(sectionKey));
    }
    if (topicId && topicId !== 'ALL') {
      filtered = filtered.filter((p) => p.topicId === String(topicId));
    }
    if (difficulty && difficulty !== 'ALL') {
      filtered = filtered.filter((p) => p.difficulty.toLowerCase() === String(difficulty).toLowerCase());
    }
    if (search) {
      const q = String(search).trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.subtopic.toLowerCase().includes(q)
      );
    }

    const summaryProblems = filtered.map((p) => ({
      id: p.id,
      code: p.code,
      slug: p.slug,
      sectionKey: p.sectionKey,
      topicId: p.topicId,
      subtopic: p.subtopic,
      title: p.title,
      difficulty: p.difficulty,
      judgeMode: p.judgeMode,
      complexity: p.complexity,
      testCaseCount: p.testCases?.length || 0,
    }));

    return sendSuccess(res, {
      version: dataset.version,
      title: dataset.title,
      totalProblems: dataset.totalProblems,
      sections: dataset.sections,
      topics: dataset.topics,
      problems: summaryProblems,
    });
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to load coding catalog'), 500);
  }
}

export async function getCodingProblemDetail(req: AuthRequest, res: Response) {
  try {
    const dataset = getDataset();
    const key = String(req.params.problemId || '').trim();
    const problem = cachedIndexById?.get(key);
    if (!problem) {
      return sendError(res, 'Coding problem not found', 404);
    }

    const isAdmin = req.user?.role === 'ADMIN' || req.user?.role === 'FACULTY';
    const visibleTestCases = (problem.testCases || []).filter((tc: any) => isAdmin || !tc.isHidden);

    return sendSuccess(res, {
      ...problem,
      testCases: visibleTestCases,
      totalTestCaseCount: problem.testCases?.length || 0,
      topicHelper: dataset.topicHelpers?.[problem.topicId] || null,
    });
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to load coding problem'), 500);
  }
}

export async function runCodingPrepCode(req: AuthRequest, res: Response) {
  try {
    const { problemId, language, sourceCode, customInput } = req.body;
    if (!problemId || !language || !sourceCode) {
      return sendError(res, 'problemId, language, and sourceCode are required', 400);
    }

    const validationError = validateCodePayload(language, sourceCode, customInput);
    if (validationError) {
      return sendError(res, validationError, 400);
    }

    getDataset();
    const problem = cachedIndexById?.get(String(problemId).trim());
    if (!problem) {
      return sendError(res, 'Coding problem not found', 404);
    }

    const hasCustomInput = typeof customInput === 'string' && customInput.trim() !== '';
    if (hasCustomInput || problem.judgeMode !== 'stdin' || !(problem.testCases?.length > 0)) {
      const inputStr = typeof customInput === 'string' ? customInput : problem.defaultCustomInput || '';
      const execResult = await codeExecutionService.execute(language, sourceCode, inputStr);
      return sendSuccess(res, {
        results: [
          {
            testCaseId: hasCustomInput ? 'custom' : 'sandbox-run',
            orderIndex: 1,
            isHidden: false,
            status: execResult.status === 'Accepted' ? 'PASSED' : 'ERROR',
            input: inputStr,
            expectedOutput: hasCustomInput
              ? 'Custom Input Run'
              : (problem.examples?.[0]?.output || 'Program executed cleanly'),
            actualOutput: execResult.stdout || execResult.stderr || '(no output)',
            executionTime: execResult.executionTime,
            memoryUsed: execResult.memoryUsed,
            error: execResult.error || (execResult.status !== 'Accepted' ? execResult.stderr : undefined),
          },
        ],
        executionSummary: {
          mode: hasCustomInput ? 'custom' : 'sandbox',
          status: execResult.status,
          executionTime: execResult.executionTime,
        },
      });
    }

    const sampleCases = (problem.testCases || []).filter((tc: any) => !tc.isHidden);
    const toRun = sampleCases.length > 0 ? sampleCases : [problem.testCases[0]];
    const results: any[] = [];
    let totalTime = 0;

    for (let i = 0; i < toRun.length; i++) {
      const tc = toRun[i];
      const execResult = await codeExecutionService.execute(language, sourceCode, tc.input || '');
      totalTime += execResult.executionTime;

      let status: 'PASSED' | 'FAILED' | 'ERROR' = 'FAILED';
      if (execResult.status === 'Accepted') {
        const normActual = evaluationService.normalizeOutput(execResult.stdout || '');
        const normExpected = evaluationService.normalizeOutput(tc.expectedOutput || '');
        status = normActual === normExpected ? 'PASSED' : 'FAILED';
      } else {
        status = 'ERROR';
      }

      results.push({
        testCaseId: `sample-${i + 1}`,
        orderIndex: i + 1,
        isHidden: false,
        status,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: execResult.stdout,
        executionTime: execResult.executionTime,
        memoryUsed: execResult.memoryUsed,
        error: execResult.error || execResult.stderr || undefined,
      });
    }

    return sendSuccess(res, {
      results,
      executionSummary: {
        mode: 'sample',
        totalCases: results.length,
        passedCases: results.filter((r) => r.status === 'PASSED').length,
        averageExecutionTime: results.length ? Math.round(totalTime / results.length) : 0,
      },
    });
  } catch (err: any) {
    console.error('Coding prep run error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Execution failed'), 500);
  }
}

export async function submitCodingPrepCode(req: AuthRequest, res: Response) {
  try {
    const { problemId, language, sourceCode } = req.body;
    if (!problemId || !language || !sourceCode) {
      return sendError(res, 'problemId, language, and sourceCode are required', 400);
    }

    const validationError = validateCodePayload(language, sourceCode);
    if (validationError) {
      return sendError(res, validationError, 400);
    }

    getDataset();
    const problem = cachedIndexById?.get(String(problemId).trim());
    if (!problem) {
      return sendError(res, 'Coding problem not found', 404);
    }

    if (problem.judgeMode !== 'stdin' || !(problem.testCases?.length > 0)) {
      const inputStr = problem.defaultCustomInput || '';
      const execResult = await codeExecutionService.execute(language, sourceCode, inputStr);
      const passed = execResult.status === 'Accepted' ? 1 : 0;
      return sendSuccess(res, {
        status:
          execResult.status === 'Accepted'
            ? 'ACCEPTED'
            : execResult.status === 'Compilation Error'
            ? 'COMPILATION_ERROR'
            : execResult.status === 'Time Limit Exceeded'
            ? 'TIME_LIMIT_EXCEEDED'
            : 'RUNTIME_ERROR',
        testCasesPassed: passed,
        totalTestCases: 1,
        averageExecutionTime: execResult.executionTime,
        testCaseResults: [
          {
            testCaseId: 'reference-submit',
            orderIndex: 1,
            isHidden: false,
            status: passed ? 'PASSED' : 'ERROR',
            input: inputStr,
            actualOutput: execResult.stdout || execResult.stderr || '(no output)',
            executionTime: execResult.executionTime,
            memoryUsed: execResult.memoryUsed,
            error: execResult.error || (passed ? undefined : execResult.stderr),
          },
        ],
      });
    }

    const allCases = problem.testCases || [];
    const testCaseResults: any[] = [];
    let passedCount = 0;
    let totalTime = 0;
    let fatalStatus: string | null = null;

    for (let i = 0; i < allCases.length; i++) {
      const tc = allCases[i];
      const execResult = await codeExecutionService.execute(language, sourceCode, tc.input || '');
      totalTime += execResult.executionTime;

      let status: 'PASSED' | 'FAILED' | 'ERROR' = 'FAILED';
      if (execResult.status === 'Accepted') {
        const normActual = evaluationService.normalizeOutput(execResult.stdout || '');
        const normExpected = evaluationService.normalizeOutput(tc.expectedOutput || '');
        if (normActual === normExpected) {
          status = 'PASSED';
          passedCount++;
        } else {
          status = 'FAILED';
        }
      } else {
        status = 'ERROR';
        if (!fatalStatus) fatalStatus = execResult.status;
      }

      testCaseResults.push({
        testCaseId: `tc-${i + 1}`,
        orderIndex: i + 1,
        isHidden: Boolean(tc.isHidden),
        status,
        input: tc.isHidden ? undefined : tc.input,
        expectedOutput: tc.isHidden ? undefined : tc.expectedOutput,
        actualOutput: tc.isHidden ? undefined : execResult.stdout,
        executionTime: execResult.executionTime,
        memoryUsed: execResult.memoryUsed,
        error: tc.isHidden ? undefined : execResult.error || execResult.stderr || undefined,
      });
    }

    let overallStatus: string = 'WRONG_ANSWER';
    if (passedCount === allCases.length) overallStatus = 'ACCEPTED';
    else if (passedCount > 0) overallStatus = 'PARTIAL';
    else if (fatalStatus === 'Compilation Error') overallStatus = 'COMPILATION_ERROR';
    else if (fatalStatus === 'Time Limit Exceeded') overallStatus = 'TIME_LIMIT_EXCEEDED';
    else if (fatalStatus === 'Runtime Error') overallStatus = 'RUNTIME_ERROR';

    return sendSuccess(res, {
      status: overallStatus,
      testCasesPassed: passedCount,
      totalTestCases: allCases.length,
      averageExecutionTime: allCases.length ? Math.round(totalTime / allCases.length) : 0,
      testCaseResults,
    });
  } catch (err: any) {
    console.error('Coding prep submit error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Submission failed'), 500);
  }
}
