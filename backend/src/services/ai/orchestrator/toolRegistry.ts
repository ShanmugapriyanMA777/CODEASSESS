import { z } from 'zod';
import { prisma } from '../../../prisma.js';
import {
  agentToolsService,
  AGENT_TOOL_DEFINITIONS,
  ToolExecutionRecord,
  ToolRuntimeContext,
} from '../agentToolsService.js';
import { vectorSearchService } from '../vectorSearchService.js';
import {
  matchBuiltinModule,
  formatModuleResponse,
  trySolveMathProblem,
  cleanSnippetText,
} from '../localAiEngine.js';
import { studentContextManager } from './studentContextManager.js';

export type ToolCategory =
  | 'rag'
  | 'aptitude'
  | 'math'
  | 'coding'
  | 'assessment'
  | 'personalization'
  | 'video'
  | 'utility';

export type AllowedRole = 'STUDENT' | 'TEACHER' | 'ADMIN';

export interface ExtendedToolContext extends ToolRuntimeContext {
  requestedStudentId?: string;
}

export interface RegisteredToolSpec {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  allowedRoles: AllowedRole[];
  studentScoped: boolean;
  timeoutMs: number;
  inputSchema: z.ZodTypeAny;
  outputSchema: z.ZodTypeAny;
  openAiParameters: Record<string, any>;
  isNativeRegistryTool: boolean;
  handler: (
    parsedInput: any,
    ctx: ExtendedToolContext
  ) => Promise<{ summary: string; data: any }>;
}

export interface ToolCatalogEntry {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  allowedRoles: AllowedRole[];
  studentScoped: boolean;
  timeoutMs: number;
}

const ALL_ROLES: AllowedRole[] = ['STUDENT', 'TEACHER', 'ADMIN'];
const NonNullOutputSchema = z.any().refine((v) => v !== undefined, 'Tool output cannot be undefined');

const SLM_URL = (process.env.SLM_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const SLM_INTERNAL_KEY = process.env.SLM_INTERNAL_KEY || 'codeassess-local-dev-key';

async function callSlmJson(
  path: string,
  ctx: ExtendedToolContext,
  body: Record<string, any>,
  timeoutMs: number
): Promise<{ ok: boolean; status: number; data?: any; error?: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`${SLM_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-internal-key': SLM_INTERNAL_KEY,
        'x-user-id': ctx.userId,
        'x-user-role': ctx.userRole || 'STUDENT',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timer);
    const json: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json?.detail || json?.message || `HTTP ${res.status}`,
      };
    }
    return { ok: true, status: res.status, data: json?.data !== undefined ? json.data : json };
  } catch (err: any) {
    return { ok: false, status: 503, error: err?.message || 'SLM engine unavailable' };
  }
}

// Lookup OpenAI schema parameters from legacy AGENT_TOOL_DEFINITIONS cleanly
function getLegacyParams(toolName: string): Record<string, any> {
  const found = AGENT_TOOL_DEFINITIONS.find((t) => t.function.name === toolName);
  return found?.function.parameters || { type: 'object', properties: {} };
}

function getLegacyDesc(toolName: string, fallback: string): string {
  const found = AGENT_TOOL_DEFINITIONS.find((t) => t.function.name === toolName);
  return found?.function.description || fallback;
}

const delegateLegacy =
  (toolName: string) =>
  async (parsedInput: any, ctx: ExtendedToolContext): Promise<{ summary: string; data: any }> => {
    const res = await agentToolsService.executeTool(toolName, parsedInput, ctx);
    if (!res.success) {
      throw new Error(res.data?.error || res.summary || `Tool ${toolName} failed`);
    }
    return { summary: res.summary, data: res.data };
  };

const SolveAptitudeInputSchema = z.object({
  question: z.string().min(2).max(2000),
  category: z.string().max(80).optional(),
});

const ExplainProgrammingInputSchema = z.object({
  topicOrQuestion: z.string().min(2).max(2000),
  language: z.string().max(40).optional(),
  sourceCode: z.string().max(25000).optional(),
  mode: z.enum(['EXPLAIN', 'STEP_BY_STEP', 'SHORTCUT', 'REVISION', 'INTERVIEW', 'DEBUG', 'HINT']).optional(),
});

const AnalyzeAssessmentInputSchema = z.object({
  assessmentId: z.string().optional(),
  studentId: z.string().optional(),
});

const GenerateWhiteboardVideoInputSchema = z.object({
  question: z.string().min(2).max(4000),
  category: z.string().max(100).optional(),
  level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  answerMarkdown: z.string().max(15000).optional(),
});

const TOOL_SPECS: RegisteredToolSpec[] = [
  // ── 15 Existing Tools Wrapped From AgentToolsService ──────────────────────
  {
    id: 'rag.search_knowledge_base',
    name: 'search_knowledge_base',
    description: getLegacyDesc('search_knowledge_base', 'Search CodeAssess educational RAG knowledge base.'),
    category: 'rag',
    allowedRoles: ALL_ROLES,
    studentScoped: false,
    timeoutMs: 6000,
    inputSchema: z.object({
      query: z.string().min(1).max(500),
      category: z.string().max(120).optional(),
      difficulty: z.string().max(50).optional(),
      topK: z.number().int().min(1).max(8).optional(),
    }),
    outputSchema: z.array(z.any()),
    openAiParameters: getLegacyParams('search_knowledge_base'),
    isNativeRegistryTool: false,
    handler: async (parsedInput, ctx) => {
      const legacy = await agentToolsService.executeTool('search_knowledge_base', parsedInput, ctx);
      let hits: any[] = Array.isArray(legacy.data) ? legacy.data : [];

      const needsRemoteBoost =
        Boolean(process.env.SLM_SERVICE_URL) &&
        (hits.length === 0 || (Number(hits[0]?.score || 0) < 0.36 && hits.length < 3));

      if (needsRemoteBoost) {
        const slmRag = await callSlmJson(
          '/api/ai/rag/search',
          ctx,
          { query: parsedInput.query, domain: 'auto', top_k: parsedInput.topK || 5 },
          3500
        );
        if (slmRag.ok && Array.isArray(slmRag.data?.hits) && slmRag.data.hits.length > 0) {
          const seenTitles = new Set(hits.map((h) => String(h.title || '').toLowerCase()));
          for (let i = 0; i < slmRag.data.hits.length; i++) {
            const h = slmRag.data.hits[i];
            const title = String(h.title || 'Book Reference');
            if (seenTitles.has(title.toLowerCase())) continue;
            seenTitles.add(title.toLowerCase());
            hits.push({
              chunkId: String(h.chunk_id || `${h.document_id || 'slm'}-c${i}`),
              title,
              category: h.category || 'General Academics',
              topic: h.topic || title,
              subtopic: null,
              formula: null,
              difficulty: 'Intermediate',
              sourceDocument: h.source || title,
              pageNumber: null,
              score: Number(h.score || 0.45),
              content: String(h.excerpt || h.content || ''),
            });
          }
          hits = hits.slice(0, Math.max(parsedInput.topK || 5, 5));
        }
      }

      return {
        summary:
          hits.length > 0
            ? `Retrieved ${hits.length} relevant textbook & curriculum knowledge chunks.`
            : legacy.summary || 'No matching documents found.',
        data: hits,
      };
    },
  },
  {
    id: 'rag.retrieve_uploaded_document',
    name: 'retrieve_uploaded_document',
    description: getLegacyDesc('retrieve_uploaded_document', 'Search student uploaded documents with page citations.'),
    category: 'rag',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 6000,
    inputSchema: z.object({
      query: z.string().min(1).max(500),
      documentId: z.string().optional(),
      topK: z.number().int().min(1).max(8).optional(),
    }),
    outputSchema: z.array(z.any()),
    openAiParameters: getLegacyParams('retrieve_uploaded_document'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('retrieve_uploaded_document'),
  },
  {
    id: 'rag.search_company_preparation',
    name: 'search_company_preparation',
    description: getLegacyDesc('search_company_preparation', 'Retrieve company-specific placement tracks.'),
    category: 'rag',
    allowedRoles: ALL_ROLES,
    studentScoped: false,
    timeoutMs: 6000,
    inputSchema: z.object({
      companyQuery: z.string().max(300).optional(),
    }),
    outputSchema: z.array(z.any()),
    openAiParameters: getLegacyParams('search_company_preparation'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('search_company_preparation'),
  },
  {
    id: 'rag.create_revision_summary',
    name: 'create_revision_summary',
    description: getLegacyDesc('create_revision_summary', 'Compile revision formula sheet for a topic.'),
    category: 'rag',
    allowedRoles: ALL_ROLES,
    studentScoped: false,
    timeoutMs: 6000,
    inputSchema: z.object({
      topic: z.string().min(1).max(200),
      category: z.string().max(120).optional(),
    }),
    outputSchema: z.object({ topic: z.string(), retrievedSources: z.array(z.any()) }),
    openAiParameters: getLegacyParams('create_revision_summary'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('create_revision_summary'),
  },
  {
    id: 'context.get_current_lesson',
    name: 'get_current_lesson',
    description: getLegacyDesc('get_current_lesson', 'Retrieve current active lesson context.'),
    category: 'utility',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 3000,
    inputSchema: z.object({}).passthrough(),
    outputSchema: NonNullOutputSchema,
    openAiParameters: getLegacyParams('get_current_lesson'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('get_current_lesson'),
  },
  {
    id: 'student.get_student_progress',
    name: 'get_student_progress',
    description: getLegacyDesc('get_student_progress', 'Retrieve authenticated student metrics and progress.'),
    category: 'assessment',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 6000,
    inputSchema: z.object({}).passthrough(),
    outputSchema: z.object({ profile: z.any(), metrics: z.any() }),
    openAiParameters: getLegacyParams('get_student_progress'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('get_student_progress'),
  },
  {
    id: 'student.get_weak_topics',
    name: 'get_weak_topics',
    description: getLegacyDesc('get_weak_topics', 'Identify topics needing practice for authenticated student.'),
    category: 'personalization',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 6000,
    inputSchema: z.object({}).passthrough(),
    outputSchema: z.array(z.any()),
    openAiParameters: getLegacyParams('get_weak_topics'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('get_weak_topics'),
  },
  {
    id: 'aptitude.generate_practice_questions',
    name: 'generate_practice_questions',
    description: getLegacyDesc('generate_practice_questions', 'Load verified practice questions from database.'),
    category: 'aptitude',
    allowedRoles: ALL_ROLES,
    studentScoped: false,
    timeoutMs: 5000,
    inputSchema: z.object({
      category: z.string().max(80).optional(),
      topic: z.string().max(120).optional(),
      difficulty: z.string().max(40).optional(),
      count: z.number().int().min(1).max(5).optional(),
    }),
    outputSchema: z.array(z.any()),
    openAiParameters: getLegacyParams('generate_practice_questions'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('generate_practice_questions'),
  },
  {
    id: 'aptitude.evaluate_student_answer',
    name: 'evaluate_student_answer',
    description: getLegacyDesc('evaluate_student_answer', 'Verify selected MCQ answer and record attempt.'),
    category: 'aptitude',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 5000,
    inputSchema: z.object({
      questionId: z.string().min(1),
      selectedOption: z.string().min(1).max(4),
    }),
    outputSchema: z.object({ questionId: z.string(), isCorrect: z.boolean() }).passthrough(),
    openAiParameters: getLegacyParams('evaluate_student_answer'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('evaluate_student_answer'),
  },
  {
    id: 'personalization.recommend_next_topic',
    name: 'recommend_next_topic',
    description: getLegacyDesc('recommend_next_topic', 'Generate personalized next-topic recommendations.'),
    category: 'personalization',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 6000,
    inputSchema: z.object({}).passthrough(),
    outputSchema: z.array(z.any()),
    openAiParameters: getLegacyParams('recommend_next_topic'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('recommend_next_topic'),
  },
  {
    id: 'personalization.save_learning_note',
    name: 'save_learning_note',
    description: getLegacyDesc('save_learning_note', 'Save study notes scoped to authenticated student.'),
    category: 'personalization',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 5000,
    inputSchema: z.object({
      title: z.string().min(1).max(200),
      content: z.string().min(1).max(15000),
      category: z.string().max(100).optional(),
      topic: z.string().max(150).optional(),
    }),
    outputSchema: z.object({ noteId: z.string(), title: z.string() }),
    openAiParameters: getLegacyParams('save_learning_note'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('save_learning_note'),
  },
  {
    id: 'personalization.bookmark_question',
    name: 'bookmark_question',
    description: getLegacyDesc('bookmark_question', 'Bookmark item for student revision.'),
    category: 'personalization',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 5000,
    inputSchema: z.object({
      itemType: z.enum(['QUESTION', 'APTITUDE', 'AI_ANSWER', 'LESSON', 'FORMULA']),
      referenceId: z.string().min(1).max(200),
      title: z.string().min(1).max(250),
      category: z.string().max(100).optional(),
      topic: z.string().max(150).optional(),
      notes: z.string().max(1000).optional(),
    }),
    outputSchema: z.object({ bookmarkId: z.string(), title: z.string() }),
    openAiParameters: getLegacyParams('bookmark_question'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('bookmark_question'),
  },
  {
    id: 'personalization.create_study_plan',
    name: 'create_study_plan',
    description: getLegacyDesc('create_study_plan', 'Generate multi-day personalized study schedule.'),
    category: 'personalization',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 6000,
    inputSchema: z.object({
      days: z.number().int().min(1).max(30).optional(),
      dailyMinutes: z.number().int().min(15).max(480).optional(),
      focusTopics: z.array(z.string()).max(12).optional(),
      targetCompany: z.string().max(100).optional(),
    }),
    outputSchema: z.object({ days: z.number(), schedule: z.array(z.any()) }).passthrough(),
    openAiParameters: getLegacyParams('create_study_plan'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('create_study_plan'),
  },
  {
    id: 'math.calculate_expression',
    name: 'calculate_expression',
    description: getLegacyDesc('calculate_expression', 'Deterministic mathjs & SymPy solver for exact computation.'),
    category: 'math',
    allowedRoles: ALL_ROLES,
    studentScoped: false,
    timeoutMs: 9000,
    inputSchema: z.object({
      expression: z.string().min(1).max(300),
    }),
    outputSchema: z.object({ expression: z.string(), result: z.string() }).passthrough(),
    openAiParameters: getLegacyParams('calculate_expression'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('calculate_expression'),
  },
  {
    id: 'coding.analyze_code',
    name: 'analyze_code',
    description: getLegacyDesc('analyze_code', 'Run static complexity/AST check and optional sample test execution.'),
    category: 'coding',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 12000,
    inputSchema: z.object({
      language: z.string().min(1).max(30),
      sourceCode: z.string().min(1).max(25000),
      questionId: z.string().optional(),
    }),
    outputSchema: z.object({ staticAnalysis: z.any() }).passthrough(),
    openAiParameters: getLegacyParams('analyze_code'),
    isNativeRegistryTool: false,
    handler: delegateLegacy('analyze_code'),
  },

  // ── 4 New Week 2 Orchestrator Tools ───────────────────────────────────────
  {
    id: 'aptitude.solve_aptitude_problem',
    name: 'solve_aptitude_problem',
    description:
      'Solve quantitative aptitude word problems and symbolic mathematics deterministically via backend math/SymPy engines or Python SLM solver.',
    category: 'aptitude',
    allowedRoles: ALL_ROLES,
    studentScoped: false,
    timeoutMs: 12000,
    inputSchema: SolveAptitudeInputSchema,
    outputSchema: z.object({
      solvedDeterministically: z.boolean(),
      title: z.string(),
      finalAnswer: z.string().optional(),
      steps: z.array(z.string()).optional(),
      shortcut: z.string().optional(),
      slmData: z.any().optional(),
    }),
    openAiParameters: {
      type: 'object',
      properties: {
        question: { type: 'string', description: 'Quantitative or logical problem statement' },
        category: { type: 'string', description: 'Optional category hint' },
      },
      required: ['question'],
    },
    isNativeRegistryTool: true,
    handler: async (input, ctx) => {
      const dummyExecs: ToolExecutionRecord[] = [];
      const localSol = await trySolveMathProblem(
        input.question,
        {
          message: input.question,
          mode: 'STEP_BY_STEP',
          intent: {
            intent: 'APTITUDE_CONCEPT',
            domain: 'Quantitative Aptitude',
            needsRag: false,
            needsMathTool: true,
            needsProgressTool: false,
            needsDocumentRag: false,
            needsCompanyRag: false,
          },
          ragHits: [],
          attachments: [],
          toolCtx: ctx,
        },
        dummyExecs
      );

      if (localSol && localSol.matched) {
        return {
          summary: `Deterministically solved "${localSol.title}" -> ${localSol.finalAnswer}`,
          data: {
            solvedDeterministically: true,
            title: localSol.title,
            finalAnswer: localSol.finalAnswer,
            steps: localSol.steps,
            shortcut: localSol.shortcut,
          },
        };
      }

      const slmRes = await callSlmJson(
        '/api/ai/solve-aptitude',
        ctx,
        { question: input.question, category: input.category },
        8000
      );
      if (slmRes.ok && slmRes.data) {
        const resolvedAnswer =
          slmRes.data.final_answer !== undefined && slmRes.data.final_answer !== null
            ? String(slmRes.data.final_answer)
            : slmRes.data.verified_answer !== undefined && slmRes.data.verified_answer !== null
            ? String(slmRes.data.verified_answer)
            : undefined;
        return {
          summary: slmRes.data.solved_deterministically
            ? 'Solved deterministically via Python SLM Aptitude Solver.'
            : 'Returned Python SLM aptitude analysis.',
          data: {
            solvedDeterministically: Boolean(slmRes.data.solved_deterministically),
            title: slmRes.data.topic || input.category || 'Aptitude Solver',
            finalAnswer: resolvedAnswer,
            steps: Array.isArray(slmRes.data.steps) ? slmRes.data.steps : [],
            shortcut: slmRes.data.shortcut || undefined,
            slmData: slmRes.data,
          },
        };
      }

      return {
        summary: 'No deterministic numeric solver pattern matched; defer to RAG/concept reasoning.',
        data: {
          solvedDeterministically: false,
          title: 'Conceptual Aptitude Problem',
          steps: [],
        },
      };
    },
  },
  {
    id: 'coding.explain_programming_concept',
    name: 'explain_programming_concept',
    description:
      'Explain programming, DSA, OOP, or software engineering concepts with verified code snippets, complexity analysis, and KB references.',
    category: 'coding',
    allowedRoles: ALL_ROLES,
    studentScoped: false,
    timeoutMs: 8000,
    inputSchema: ExplainProgrammingInputSchema,
    outputSchema: z.object({
      matchedBuiltin: z.boolean(),
      title: z.string(),
      explanationMarkdown: z.string(),
      codeSnippet: z.any().optional(),
      ragSources: z.array(z.any()),
    }),
    openAiParameters: {
      type: 'object',
      properties: {
        topicOrQuestion: { type: 'string', description: 'Concept or coding question, e.g., Binary Search or Dynamic Programming' },
        language: { type: 'string', description: 'Preferred code language' },
        mode: { type: 'string', enum: ['EXPLAIN', 'STEP_BY_STEP', 'SHORTCUT', 'REVISION', 'INTERVIEW', 'DEBUG', 'HINT'] },
      },
      required: ['topicOrQuestion'],
    },
    isNativeRegistryTool: true,
    handler: async (input) => {
      const mod = matchBuiltinModule(input.topicOrQuestion);
      const ragHits = await vectorSearchService.hybridSearch({
        query: input.topicOrQuestion,
        scope: 'GLOBAL',
        topK: 4,
        minScore: 0.14,
      });

      if (mod) {
        return {
          summary: `Compiled programming concept guide for ${mod.title} with ${ragHits.length} KB references.`,
          data: {
            matchedBuiltin: true,
            title: mod.title,
            explanationMarkdown: formatModuleResponse(mod, input.mode || 'EXPLAIN'),
            codeSnippet: mod.codeSnippet,
            ragSources: ragHits.map((h) => ({ chunkId: h.chunkId, title: h.title, topic: h.topic, score: h.score })),
          },
        };
      }

      const excerptMarkdown =
        ragHits.length > 0
          ? ragHits
              .slice(0, 3)
              .map((h) => `#### ${h.title}${h.topic ? ` — ${h.topic}` : ''}\n${cleanSnippetText(h.content).slice(0, 800)}`)
              .join('\n\n')
          : '';

      return {
        summary: ragHits.length > 0
          ? `Retrieved ${ragHits.length} programming/CS knowledge chunks.`
          : 'No built-in programming module matched directly; available for LLM synthesis.',
        data: {
          matchedBuiltin: false,
          title: input.topicOrQuestion,
          explanationMarkdown: excerptMarkdown,
          ragSources: ragHits.map((h) => ({ chunkId: h.chunkId, title: h.title, topic: h.topic, score: h.score })),
        },
      };
    },
  },
  {
    id: 'assessment.analyze_assessment_performance',
    name: 'analyze_assessment_performance',
    description:
      'Analyze authenticated student assessment results, section scores, weak vs strong topics, and constructive improvement targets.',
    category: 'assessment',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 7000,
    inputSchema: AnalyzeAssessmentInputSchema,
    outputSchema: z.object({
      studentId: z.string(),
      assessmentsCount: z.number(),
      averagePercentage: z.number(),
      recentAssessments: z.array(z.any()),
      weakTopics: z.array(z.any()),
      strongTopics: z.array(z.any()),
      recommendations: z.array(z.any()),
    }),
    openAiParameters: {
      type: 'object',
      properties: {
        assessmentId: { type: 'string', description: 'Optional specific assessment ID filter' },
      },
    },
    isNativeRegistryTool: true,
    handler: async (input, ctx) => {
      const bundle = await studentContextManager.loadStudentContext({
        userId: ctx.userId,
        userRole: ctx.userRole,
        email: ctx.email,
        requestedStudentId: input.studentId || ctx.requestedStudentId,
      });

      const filteredAssessments = input.assessmentId
        ? bundle.assessmentHistory.filter((a) => a.assessmentId === input.assessmentId)
        : bundle.assessmentHistory;

      const avgPct =
        filteredAssessments.length > 0
          ? Math.round(
              (filteredAssessments.reduce((acc, a) => acc + a.percentage, 0) / filteredAssessments.length) * 10
            ) / 10
          : 0;

      return {
        summary: `Analyzed ${filteredAssessments.length} assessments (avg ${avgPct}%), ${bundle.weakTopics.length} weak topics, ${bundle.strongTopics.length} strong topics.`,
        data: {
          studentId: bundle.effectiveUserId,
          assessmentsCount: filteredAssessments.length,
          averagePercentage: avgPct,
          recentAssessments: filteredAssessments,
          weakTopics: bundle.weakTopics,
          strongTopics: bundle.strongTopics,
          recommendations: bundle.recommendations,
        },
      };
    },
  },
  {
    id: 'video.generate_whiteboard_video',
    name: 'generate_whiteboard_video',
    description:
      'Schedule an animated whiteboard video explanation job via the FastAPI Manim + Edge-TTS engine.',
    category: 'video',
    allowedRoles: ALL_ROLES,
    studentScoped: true,
    timeoutMs: 15000,
    inputSchema: GenerateWhiteboardVideoInputSchema,
    outputSchema: z.object({
      queued: z.boolean(),
      jobId: z.string().optional(),
      status: z.string(),
      message: z.string(),
      raw: z.any().optional(),
    }),
    openAiParameters: {
      type: 'object',
      properties: {
        question: { type: 'string', description: 'Question or topic to explain visually' },
        category: { type: 'string', description: 'Domain category' },
        level: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'] },
        answerMarkdown: { type: 'string', description: 'Verified explanation text to narrate' },
      },
      required: ['question'],
    },
    isNativeRegistryTool: true,
    handler: async (input, ctx) => {
      const slugHash =
        input.question
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 48) || 'question';

      const slmRes = await callSlmJson(
        '/api/v1/video-jobs',
        ctx,
        {
          topic_id: `ai-${slugHash}`,
          topic: input.question.slice(0, 1000),
          category: input.category || 'general',
          level: input.level || 'beginner',
          language: 'English',
          mode: 'personalized',
          student_context: `Orchestrated whiteboard request for: ${input.question.slice(0, 300)}`,
          question: input.question,
          answer_markdown: input.answerMarkdown ? input.answerMarkdown.slice(0, 15000) : undefined,
        },
        12000
      );

      if (!slmRes.ok) {
        return {
          summary: `Whiteboard video engine offline or returned error (${slmRes.error}); provided fallback text guidance.`,
          data: {
            queued: false,
            status: 'UNAVAILABLE',
            message: slmRes.error || 'Whiteboard engine unavailable',
          },
        };
      }

      const jobObj = slmRes.data;
      const jobId = jobObj?.job_id || jobObj?.id;
      return {
        summary: jobId
          ? `Queued whiteboard video job ${jobId} (${jobObj?.status || 'queued'}).`
          : 'Submitted whiteboard video request.',
        data: {
          queued: true,
          jobId: jobId ? String(jobId) : undefined,
          status: String(jobObj?.status || 'QUEUED'),
          message: 'Whiteboard video generation started in background.',
          raw: jobObj,
        },
      };
    },
  },
];

const REGISTRY_BY_NAME = new Map<string, RegisteredToolSpec>(TOOL_SPECS.map((t) => [t.name, t]));

export class CentralizedToolRegistry {
  public listToolMetadata(userRole?: string): ToolCatalogEntry[] {
    const normalized = (userRole || 'STUDENT').toUpperCase() as AllowedRole;
    return TOOL_SPECS.filter((t) => !userRole || t.allowedRoles.includes(normalized)).map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      category: t.category,
      allowedRoles: t.allowedRoles,
      studentScoped: t.studentScoped,
      timeoutMs: t.timeoutMs,
    }));
  }

  public getOpenAiToolDefinitions(userRole: string = 'STUDENT') {
    const normalized = (userRole || 'STUDENT').toUpperCase() as AllowedRole;
    return TOOL_SPECS.filter((t) => t.allowedRoles.includes(normalized)).map((t) => ({
      type: 'function' as const,
      function: {
        name: t.name,
        description: t.description,
        parameters: t.openAiParameters,
      },
    }));
  }

  public getToolSpec(toolName: string): RegisteredToolSpec | undefined {
    return REGISTRY_BY_NAME.get(toolName);
  }

  /**
   * Execute a registered AI tool with RBAC checks, student-isolation enforcement,
   * Zod input validation, timeout boundary, Zod output verification, and audit logging.
   */
  public async execute(
    toolName: string,
    rawArgs: unknown,
    ctx: ExtendedToolContext
  ): Promise<ToolExecutionRecord> {
    const start = Date.now();
    const spec = REGISTRY_BY_NAME.get(toolName);

    if (!spec) {
      return {
        toolName,
        args: (rawArgs as Record<string, any>) || {},
        success: false,
        summary: `Unknown tool: ${toolName}`,
        data: { error: `Unknown tool: ${toolName}` },
        latencyMs: Date.now() - start,
      };
    }

    const normalizedRole = ((ctx.userRole || 'STUDENT').toUpperCase() as AllowedRole);
    if (!spec.allowedRoles.includes(normalizedRole)) {
      return {
        toolName,
        args: (rawArgs as Record<string, any>) || {},
        success: false,
        summary: `Permission denied: Role ${normalizedRole} cannot execute ${toolName}.`,
        data: { error: 'Forbidden tool access' },
        latencyMs: Date.now() - start,
      };
    }

    if (
      spec.studentScoped &&
      ctx.requestedStudentId &&
      normalizedRole === 'STUDENT' &&
      ctx.requestedStudentId !== ctx.userId
    ) {
      return {
        toolName,
        args: {},
        success: false,
        summary: 'Access denied: Cross-student data query blocked by orchestrator isolation guard.',
        data: { error: 'Student data isolation violation' },
        latencyMs: Date.now() - start,
      };
    }

    const parsedInput = spec.inputSchema.safeParse(rawArgs ?? {});
    if (!parsedInput.success) {
      return {
        toolName,
        args: (rawArgs as Record<string, any>) || {},
        success: false,
        summary: `Invalid arguments for ${toolName}: ${parsedInput.error.issues.map((i) => i.message).join('; ')}`,
        data: { error: 'Zod input validation failed', issues: parsedInput.error.flatten() },
        latencyMs: Date.now() - start,
      };
    }

    let resultData: any = null;
    let summary = '';
    let success = true;
    let errorMessage: string | undefined;

    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Tool ${toolName} timed out after ${spec.timeoutMs}ms`)), spec.timeoutMs)
      );

      const execOut = await Promise.race([spec.handler(parsedInput.data, ctx), timeoutPromise]);
      const outputCheck = spec.outputSchema.safeParse(execOut.data);
      if (!outputCheck.success) {
        throw new Error(`Tool ${toolName} produced invalid output structure`);
      }

      resultData = outputCheck.data;
      summary = execOut.summary;
    } catch (err: any) {
      success = false;
      errorMessage = err?.message || `Tool ${toolName} failed`;
      resultData = { error: errorMessage };
      summary = `Tool ${toolName} error: ${errorMessage}`;
    }

    const latencyMs = Date.now() - start;

    // Native tools record telemetry here (legacy tools already log inside AgentToolsService)
    if (spec.isNativeRegistryTool) {
      try {
        const dbUser = await prisma.user.findUnique({ where: { id: ctx.userId }, select: { id: true } });
        await prisma.agentExecutionLog.create({
          data: {
            userId: dbUser ? ctx.userId : null,
            conversationId: ctx.conversationId || null,
            toolName,
            toolInputJson: JSON.stringify(parsedInput.data || {}).slice(0, 2000),
            toolOutputJson: JSON.stringify(resultData || {}).slice(0, 4000),
            success,
            errorMessage: errorMessage || null,
            latencyMs,
          },
        });
      } catch (_) {}
    }

    return {
      toolName,
      args: parsedInput.data || {},
      success,
      summary,
      data: resultData,
      latencyMs,
    };
  }
}

export const toolRegistry = new CentralizedToolRegistry();
