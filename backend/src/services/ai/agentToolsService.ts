import { z } from 'zod';
import { execFile } from 'child_process';
import { create, all } from 'mathjs';
import { prisma } from '../../prisma.js';
import { vectorSearchService } from './vectorSearchService.js';
import { adaptiveLearningService } from './adaptiveLearningService.js';
import { resolveStudentDetails } from '../../controllers/assessmentController.js';
import { evaluationService } from '../evaluationService.js';
import { CORE_CS_AND_COMPANY_KNOWLEDGE } from './curriculumKnowledgeSeeder.js';

// Restricted mathjs instance — disable JS eval/import/unit mutation functions
const math = create(all, {});
math.import(
  {
    import: function () {
      throw new Error('Function import is disabled for security.');
    },
    createUnit: function () {
      throw new Error('Function createUnit is disabled for security.');
    },
    reviver: function () {
      throw new Error('Function reviver is disabled.');
    },
  },
  { override: true }
);

export interface ToolRuntimeContext {
  userId: string;
  userRole: string;
  email?: string;
  conversationId?: string;
  pageContext?: {
    category?: string;
    chapter?: string;
    topic?: string;
    subtopic?: string;
    lessonId?: string;
    difficulty?: string;
  };
}

export interface ToolExecutionRecord {
  toolName: string;
  args: Record<string, any>;
  success: boolean;
  summary: string;
  data?: any;
  latencyMs: number;
}

// ─── OpenAI Function Calling Tool Definitions (15 Tools) ────────────────────
export const AGENT_TOOL_DEFINITIONS = [
  {
    type: 'function' as const,
    function: {
      name: 'search_knowledge_base',
      description:
        'Search CodeAssess educational knowledge base (aptitude formulas, logical reasoning, verbal, DI, puzzles, Core CS, coding banks) using hybrid semantic + keyword search.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query in plain English.' },
          category: { type: 'string', description: 'Optional category filter (e.g. Quantitative Aptitude, Logical Reasoning, Core Computer Science).' },
          difficulty: { type: 'string', description: 'Optional difficulty filter (Beginner, Easy, Intermediate, Medium, Hard, Advanced).' },
          topK: { type: 'number', description: 'Number of relevant chunks to retrieve (1-8).' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_current_lesson',
      description: 'Retrieve the student current active page/lesson context inside CodeAssess (category, chapter, topic, subtopic, lessonId, difficulty).',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_student_progress',
      description: 'Retrieve the authenticated student assessment scores, coding submission stats, aptitude accuracy, completed lessons, notes, and bookmarks.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_weak_topics',
      description: 'Identify topics where the authenticated student has lower accuracy or mistakes, with constructive next-step guidance.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'generate_practice_questions',
      description: 'Retrieve real verified practice questions from CodeAssess database or curated knowledge for a given category/topic/difficulty.',
      parameters: {
        type: 'object',
        properties: {
          category: { type: 'string', description: 'e.g. QUANTITATIVE, LOGICAL, VERBAL, DATA_INTERPRETATION, CODING' },
          topic: { type: 'string', description: 'Subtopic e.g. Percentages, Blood Relations, Arrays' },
          difficulty: { type: 'string', description: 'Easy, Medium, Hard' },
          count: { type: 'number', description: 'Number of questions (1-5)' },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'evaluate_student_answer',
      description: 'Evaluate a student selected answer option against the verified answer key of a CodeAssess aptitude question.',
      parameters: {
        type: 'object',
        properties: {
          questionId: { type: 'string', description: 'AptitudeQuestion ID' },
          selectedOption: { type: 'string', description: 'Student answer option (A, B, C, or D)' },
        },
        required: ['questionId', 'selectedOption'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'recommend_next_topic',
      description: 'Generate personalized constructive topic & difficulty recommendations based on student history.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'save_learning_note',
      description: 'Save an explanation, formula summary, or takeaway to the student personal learning notes.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          content: { type: 'string' },
          category: { type: 'string' },
          topic: { type: 'string' },
        },
        required: ['title', 'content'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'bookmark_question',
      description: 'Bookmark an aptitude question, coding problem, or formula/lesson for revision.',
      parameters: {
        type: 'object',
        properties: {
          itemType: { type: 'string', enum: ['QUESTION', 'APTITUDE', 'AI_ANSWER', 'LESSON', 'FORMULA'] },
          referenceId: { type: 'string' },
          title: { type: 'string' },
          category: { type: 'string' },
          topic: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['itemType', 'referenceId', 'title'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'create_study_plan',
      description: 'Generate a personalized day-by-day study schedule aligned with target companies, available hours, and weak topics.',
      parameters: {
        type: 'object',
        properties: {
          days: { type: 'number', description: 'Number of days (3-30)' },
          dailyMinutes: { type: 'number', description: 'Available study minutes per day' },
          focusTopics: { type: 'array', items: { type: 'string' } },
          targetCompany: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'search_company_preparation',
      description: 'Retrieve CodeAssess company-specific placement preparation tracks, exam rounds, and syllabus (TCS NQT, Infosys SP/DSE, Wipro, Accenture, Amazon SDE).',
      parameters: {
        type: 'object',
        properties: {
          companyQuery: { type: 'string', description: 'Company name or role query' },
        },
        required: ['companyQuery'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'retrieve_uploaded_document',
      description: 'Search documents or PDFs uploaded by the authenticated student or authorized admins, returning matching excerpts and page citations.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          documentId: { type: 'string' },
          topK: { type: 'number' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'calculate_expression',
      description: 'Safely compute exact arithmetic, algebraic, percentage, factorial, trigonometry, or square root numerical expressions.',
      parameters: {
        type: 'object',
        properties: {
          expression: { type: 'string', description: 'Mathematical expression like (420 / 0.60), sqrt(6^2 + 8^2), nCr/factorial, etc.' },
        },
        required: ['expression'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'analyze_code',
      description: 'Perform static syntax/complexity/bug analysis on submitted student code, and optionally run sample test cases against a published CodeAssess question.',
      parameters: {
        type: 'object',
        properties: {
          language: { type: 'string', description: 'python, javascript, java, c, cpp' },
          sourceCode: { type: 'string' },
          questionId: { type: 'string', description: 'Optional published Coding Question ID to test against official sample test cases.' },
        },
        required: ['language', 'sourceCode'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'create_revision_summary',
      description: 'Compile a structured formula sheet and key-takeaways revision summary for a requested topic from CodeAssess RAG knowledge.',
      parameters: {
        type: 'object',
        properties: {
          topic: { type: 'string' },
          category: { type: 'string' },
        },
        required: ['topic'],
      },
    },
  },
];

// ─── Tool Input Validation Schemas ─────────────────────────────────────────
const SearchKbSchema = z.object({
  query: z.string().min(1).max(500),
  category: z.string().max(120).optional(),
  difficulty: z.string().max(50).optional(),
  topK: z.number().int().min(1).max(8).optional(),
});

const PracticeGenSchema = z.object({
  category: z.string().max(80).optional(),
  topic: z.string().max(120).optional(),
  difficulty: z.string().max(40).optional(),
  count: z.number().int().min(1).max(5).optional(),
});

const EvalAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOption: z.string().min(1).max(4),
});

const SaveNoteSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(15000),
  category: z.string().max(100).optional(),
  topic: z.string().max(150).optional(),
});

const BookmarkSchema = z.object({
  itemType: z.enum(['QUESTION', 'APTITUDE', 'AI_ANSWER', 'LESSON', 'FORMULA']),
  referenceId: z.string().min(1).max(200),
  title: z.string().min(1).max(250),
  category: z.string().max(100).optional(),
  topic: z.string().max(150).optional(),
  notes: z.string().max(1000).optional(),
});

const StudyPlanSchema = z.object({
  days: z.number().int().min(1).max(30).optional(),
  dailyMinutes: z.number().int().min(15).max(480).optional(),
  focusTopics: z.array(z.string()).max(12).optional(),
  targetCompany: z.string().max(100).optional(),
});

const CalcSchema = z.object({
  expression: z.string().min(1).max(300),
});

const AnalyzeCodeSchema = z.object({
  language: z.string().min(1).max(30),
  sourceCode: z.string().min(1).max(25000),
  questionId: z.string().optional(),
});

function checkPythonAstSyntax(code: string): Promise<{ valid: boolean; errorLine?: number; errorMessage?: string } | null> {
  return new Promise((resolve) => {
    const pyCheck = `
import ast, json, sys
src = sys.stdin.read()
try:
    ast.parse(src)
    print(json.dumps({"valid": True}))
except SyntaxError as e:
    print(json.dumps({"valid": False, "errorLine": e.lineno, "errorMessage": e.msg}))
except Exception as e:
    print(json.dumps({"valid": False, "errorMessage": str(e)}))
`;
    const child = execFile('python', ['-c', pyCheck], { timeout: 3000 }, (err, stdout) => {
      if (err) return resolve(null);
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch (_) {
        resolve(null);
      }
    });
    child.stdin?.write(code);
    child.stdin?.end();
  });
}

export function runSympySymbolicMath(expression: string): Promise<{ result: string; latex?: string; stepsHint?: string } | null> {
  return new Promise((resolve) => {
    const pyScript = `
import json, sys, re
try:
    import sympy as sp
    from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, convert_xor
except Exception as e:
    print(json.dumps({"error": str(e)}))
    sys.exit(0)

q = sys.stdin.read().strip()
trans = standard_transformations + (implicit_multiplication_application, convert_xor)
x, y, z, t, n = sp.symbols('x y z t n')
local_dict = {'x': x, 'y': y, 'z': z, 't': t, 'n': n, 'sqrt': sp.sqrt, 'sin': sp.sin, 'cos': sp.cos, 'tan': sp.tan, 'log': sp.log, 'ln': sp.ln, 'exp': sp.exp, 'pi': sp.pi, 'e': sp.E}

try:
    low = q.lower()
    if low.startswith('solve:'):
        body = q[6:].strip()
        if '=' in body:
            lhs_s, rhs_s = body.split('=', 1)
            eq = sp.Eq(parse_expr(lhs_s, local_dict=local_dict, transformations=trans), parse_expr(rhs_s, local_dict=local_dict, transformations=trans))
        else:
            eq = parse_expr(body, local_dict=local_dict, transformations=trans)
        sol = sp.solve(eq, x)
        print(json.dumps({"result": str(sol), "latex": sp.latex(sol), "stepsHint": "Solved equation symbolically with SymPy."}))
    elif low.startswith('diff:'):
        body = q[5:].strip()
        expr = parse_expr(body, local_dict=local_dict, transformations=trans)
        res = sp.diff(expr, x)
        print(json.dumps({"result": str(res), "latex": sp.latex(res), "stepsHint": "Differentiated with respect to x."}))
    elif low.startswith('integrate:'):
        body = q[10:].strip()
        expr = parse_expr(body, local_dict=local_dict, transformations=trans)
        res = sp.integrate(expr, x)
        print(json.dumps({"result": str(res) + " + C", "latex": sp.latex(res) + " + C", "stepsHint": "Integrated with respect to x."}))
    elif low.startswith('factor:'):
        body = q[7:].strip()
        expr = parse_expr(body, local_dict=local_dict, transformations=trans)
        res = sp.factor(expr)
        print(json.dumps({"result": str(res), "latex": sp.latex(res), "stepsHint": "Factored expression symbolically."}))
    else:
        expr = parse_expr(q, local_dict=local_dict, transformations=trans)
        res = sp.simplify(expr)
        print(json.dumps({"result": str(res), "latex": sp.latex(res)}))
except Exception as e:
    print(json.dumps({"error": str(e)}))
`;
    const child = execFile('python', ['-c', pyScript], { timeout: 5000 }, (err, stdout) => {
      if (err) return resolve(null);
      try {
        const parsed = JSON.parse(stdout.trim());
        if (parsed.error) return resolve(null);
        resolve(parsed);
      } catch (_) {
        resolve(null);
      }
    });
    child.stdin?.write(expression);
    child.stdin?.end();
  });
}

function performStaticCodeAnalysis(language: string, code: string) {
  const lines = code.split('\n');
  const loops = (code.match(/\b(for|while)\b/g) || []).length;
  const hasNestedLoop = /for\s*[\(\w].*\n[\s\S]{0,180}\b(for|while)\b/.test(code);
  const recursionHints = (() => {
    const fnMatch = code.match(/def\s+([a-zA-Z_]\w*)|function\s+([a-zA-Z_]\w*)|(?:int|void|long|boolean|String)\s+([a-zA-Z_]\w*)\s*\(/);
    const fnName = fnMatch?.[1] || fnMatch?.[2] || fnMatch?.[3];
    if (!fnName) return false;
    const occurrences = code.match(new RegExp(`\\b${fnName}\\s*\\(`, 'g')) || [];
    return occurrences.length >= 2;
  })();

  const issues: string[] = [];
  if (code.includes('eval(') || code.includes('exec(')) {
    issues.push('Security warning: Avoid dynamic eval()/exec() calls.');
  }
  if ((language === 'c' || language === 'cpp') && /\bgets\s*\(/.test(code)) {
    issues.push('Buffer overflow risk: Replace unsafe gets() with fgets().');
  }
  if (language === 'python' && /\bprint\s+[^(]/.test(code)) {
    issues.push('Python 2 syntax detected: Use print(...) with parentheses in Python 3.');
  }
  if (/\bwhile\s*\(\s*true\s*\)|while\s+True\s*:/.test(code) && !/\b(break|return)\b/.test(code)) {
    issues.push('Potential infinite loop: while(True) detected without a visible break or return statement.');
  }
  if (/==\s*null\b/.test(code) && language === 'python') {
    issues.push('Python style note: Use "is None" instead of "== null".');
  }

  return {
    language,
    lineCount: lines.length,
    estimatedTimeComplexity: hasNestedLoop ? 'O(n^2) or higher (nested loop detected)' : loops > 0 ? 'O(n) (linear iteration)' : recursionHints ? 'Recursive (depends on branching depth)' : 'O(1) constant operations',
    loopCount: loops,
    recursionDetected: recursionHints,
    potentialIssues: issues,
  };
}

export class AgentToolsService {
  public async executeTool(
    toolName: string,
    rawArgs: any,
    ctx: ToolRuntimeContext
  ): Promise<ToolExecutionRecord> {
    const start = Date.now();
    let resultData: any = null;
    let summary = '';
    let success = true;
    let errorMessage: string | undefined;

    try {
      switch (toolName) {
        case 'search_knowledge_base': {
          const args = SearchKbSchema.parse(rawArgs);
          const hits = await vectorSearchService.hybridSearch({
            query: args.query,
            category: args.category,
            difficulty: args.difficulty,
            scope: 'GLOBAL',
            topK: args.topK || 5,
          });
          resultData = hits.map((h) => ({
            chunkId: h.chunkId,
            title: h.title,
            category: h.category,
            topic: h.topic,
            subtopic: h.subtopic,
            formula: h.formula,
            difficulty: h.difficulty,
            sourceDocument: h.sourceDocument,
            pageNumber: h.pageNumber,
            score: h.score,
            content: h.content,
          }));
          summary = hits.length > 0 ? `Retrieved ${hits.length} relevant CodeAssess knowledge chunks.` : 'No matching documents met the relevance threshold in CodeAssess KB.';
          break;
        }

        case 'get_current_lesson': {
          resultData = ctx.pageContext || { note: 'No active lesson page context supplied.' };
          summary = ctx.pageContext?.topic
            ? `Active page context: ${ctx.pageContext.category || ''} -> ${ctx.pageContext.topic}`
            : 'No specific lesson context active.';
          break;
        }

        case 'get_student_progress': {
          const snapshot = await adaptiveLearningService.refreshAndGetStudentSnapshot(ctx.userId, ctx.email);
          resultData = {
            profile: snapshot.profile,
            metrics: snapshot.metrics,
          };
          summary = `Retrieved progress: ${snapshot.metrics.assessmentsCompleted} assessments, ${snapshot.metrics.aptitudeAccuracy}% aptitude accuracy.`;
          break;
        }

        case 'get_weak_topics': {
          const snapshot = await adaptiveLearningService.refreshAndGetStudentSnapshot(ctx.userId, ctx.email);
          resultData = snapshot.weakTopics;
          summary = `Identified ${snapshot.weakTopics.length} topics for constructive practice.`;
          break;
        }

        case 'generate_practice_questions': {
          const args = PracticeGenSchema.parse(rawArgs || {});
          const where: any = { isPublished: true };
          if (args.category && args.category !== 'All') {
            const c = args.category.toUpperCase();
            if (['QUANTITATIVE', 'LOGICAL', 'VERBAL', 'DATA_INTERPRETATION'].includes(c)) {
              where.category = c;
            }
          }
          if (args.topic) {
            where.subCategory = { contains: args.topic };
          }
          if (args.difficulty && ['Easy', 'Medium', 'Hard'].includes(args.difficulty)) {
            where.difficulty = args.difficulty;
          }

          let qs = await prisma.aptitudeQuestion.findMany({
            where,
            take: args.count || 3,
          });
          if (qs.length === 0 && where.subCategory) {
            delete where.subCategory;
            qs = await prisma.aptitudeQuestion.findMany({ where, take: args.count || 3 });
          }

          resultData = qs.map((q) => {
            let options = [];
            try {
              options = JSON.parse(q.optionsJson);
            } catch (_) { }
            return {
              id: q.id,
              category: q.category,
              subCategory: q.subCategory,
              difficulty: q.difficulty,
              question: q.question,
              options,
            };
          });
          summary = `Loaded ${resultData.length} verified practice questions.`;
          break;
        }

        case 'evaluate_student_answer': {
          const args = EvalAnswerSchema.parse(rawArgs);
          const q = await prisma.aptitudeQuestion.findUnique({ where: { id: args.questionId } });
          const isAdmin = ctx.userRole === 'ADMIN' || ctx.userRole === 'FACULTY';
          if (!q || (!isAdmin && !q.isPublished)) {
            throw new Error(`Aptitude question ${args.questionId} not found.`);
          }
          if (!isAdmin) {
            const { studentIdsToMatch } = await resolveStudentDetails(ctx.userId, ctx.email);
            const activeAttempt = await prisma.assessmentAttempt.findFirst({
              where: {
                studentId: { in: studentIdsToMatch },
                status: 'IN_PROGRESS',
                assessment: { aptitudeQuestions: { some: { questionId: q.id } } },
              },
              select: { id: true },
            });
            if (activeAttempt) {
              throw new Error('Cannot reveal or evaluate this answer during an active assessment.');
            }
          }
          const normalized = args.selectedOption.toUpperCase().trim();
          const isCorrect = q.correctOption.toUpperCase().trim() === normalized;
          const { effectiveUserId } = await resolveStudentDetails(ctx.userId, ctx.email);

          // Record authenticated attempt if real DB user exists
          const dbUser = await prisma.user.findUnique({ where: { id: effectiveUserId }, select: { id: true } });
          if (dbUser) {
            await prisma.aptitudePracticeAttempt.create({
              data: {
                studentId: effectiveUserId,
                questionId: q.id,
                selectedOption: normalized,
                isCorrect,
              },
            });
          }

          resultData = {
            questionId: q.id,
            isCorrect,
            selectedOption: normalized,
            correctOption: q.correctOption,
            explanation: q.explanation,
            shortcutMethod: q.shortcutMethod,
          };
          summary = isCorrect ? 'Student answered correctly.' : `Incorrect (expected ${q.correctOption}).`;
          break;
        }

        case 'recommend_next_topic': {
          const snapshot = await adaptiveLearningService.refreshAndGetStudentSnapshot(ctx.userId, ctx.email);
          resultData = snapshot.recommendations;
          summary = `Generated ${snapshot.recommendations.length} constructive learning recommendations.`;
          break;
        }

        case 'save_learning_note': {
          const args = SaveNoteSchema.parse(rawArgs);
          const { effectiveUserId } = await resolveStudentDetails(ctx.userId, ctx.email);
          const note = await prisma.studentLearningNote.create({
            data: {
              studentId: effectiveUserId,
              title: args.title,
              content: args.content,
              category: args.category || ctx.pageContext?.category || null,
              topic: args.topic || ctx.pageContext?.topic || null,
            },
          });
          resultData = { noteId: note.id, title: note.title };
          summary = `Saved learning note "${note.title}".`;
          break;
        }

        case 'bookmark_question': {
          const args = BookmarkSchema.parse(rawArgs);
          const { effectiveUserId } = await resolveStudentDetails(ctx.userId, ctx.email);
          const bm = await prisma.studentBookmark.upsert({
            where: {
              studentId_itemType_referenceId: {
                studentId: effectiveUserId,
                itemType: args.itemType,
                referenceId: args.referenceId,
              },
            },
            update: { title: args.title, notes: args.notes || null },
            create: {
              studentId: effectiveUserId,
              itemType: args.itemType,
              referenceId: args.referenceId,
              title: args.title,
              category: args.category || null,
              topic: args.topic || null,
              notes: args.notes || null,
            },
          });
          resultData = { bookmarkId: bm.id, title: bm.title };
          summary = `Bookmarked "${bm.title}".`;
          break;
        }

        case 'create_study_plan': {
          const args = StudyPlanSchema.parse(rawArgs || {});
          const snapshot = await adaptiveLearningService.refreshAndGetStudentSnapshot(ctx.userId, ctx.email);
          const days = args.days || 7;
          const mins = args.dailyMinutes || snapshot.profile.dailyStudyMinutes || 60;
          const topicsPool =
            args.focusTopics && args.focusTopics.length > 0
              ? args.focusTopics
              : snapshot.weakTopics.length > 0
                ? snapshot.weakTopics.map((w) => `${w.topic} (${w.category})`)
                : [
                  'Percentages & Ratios',
                  'Logical Coding-Decoding & Syllogisms',
                  'Time, Work & Speed-Distance',
                  'Data Interpretation & Charts',
                  'Arrays & Strings Coding Practice',
                  'DBMS & SQL Essentials',
                  'Mock Test & Error Review',
                ];

          const schedule = Array.from({ length: days }, (_, idx) => ({
            day: idx + 1,
            focusTopic: topicsPool[idx % topicsPool.length],
            conceptMinutes: Math.round(mins * 0.4),
            practiceMinutes: Math.round(mins * 0.45),
            reviewMinutes: Math.max(5, Math.round(mins * 0.15)),
            targetCompany: args.targetCompany || 'General Campus Placements',
          }));

          resultData = { days, dailyMinutes: mins, schedule };
          summary = `Created a ${days}-day study plan (${mins} mins/day).`;
          break;
        }

        case 'search_company_preparation': {
          const query = String(rawArgs?.companyQuery || '').trim();
          const hits = await vectorSearchService.hybridSearch({
            query,
            category: 'Company & Interview Prep',
            scope: 'GLOBAL',
            topK: 4,
            minScore: 0.18,
          });
          const fallbackGuide = CORE_CS_AND_COMPANY_KNOWLEDGE.find((c) => c.sourceType === 'COMPANY_PREP');
          resultData = hits.length > 0 ? hits : [{ title: fallbackGuide?.title, content: fallbackGuide?.markdown }];
          summary = `Found company preparation details for "${query}".`;
          break;
        }

        case 'retrieve_uploaded_document': {
          const query = String(rawArgs?.query || '').trim();
          const documentId = rawArgs?.documentId ? String(rawArgs.documentId) : undefined;
          const hits = await vectorSearchService.hybridSearch({
            query,
            documentId,
            scope: 'ALL_ACCESSIBLE',
            studentId: ctx.userId,
            topK: Number(rawArgs?.topK) || 5,
            minScore: 0.18,
          });
          resultData = hits.map((h) => ({
            documentId: h.documentId,
            fileName: h.sourceDocument,
            pageNumber: h.pageNumber,
            score: h.score,
            content: h.content,
          }));
          summary = hits.length > 0 ? `Retrieved ${hits.length} document excerpts with page citations.` : 'No matching excerpts found in accessible uploaded documents.';
          break;
        }

        case 'calculate_expression': {
          const args = CalcSchema.parse(rawArgs);
          const trimmedExpr = args.expression.trim();
          const symMatch = /^(solve|diff|integrate|factor)\s*:/i.test(trimmedExpr);

          // Strict input sandbox: reject braces, brackets, semicolons, quotes, backticks, backslashes, and dangerous words
          if (
            /[;{}\[\]$`\\]|["']|\b(import|eval|exec|require|process|global|child_process|subprocess|open|os|sys|__)\b/i.test(trimmedExpr) ||
            (!symMatch && trimmedExpr.includes('='))
          ) {
            throw new Error('Unsupported or unsafe characters in mathematical expression.');
          }

          if (symMatch) {
            const sym = await runSympySymbolicMath(trimmedExpr);
            if (sym) {
              resultData = { expression: args.expression, result: sym.result, latex: sym.latex, engine: 'sympy' };
              summary = `${args.expression} -> ${sym.result}`;
              break;
            }
          }

          const evaluated = math.evaluate(trimmedExpr);
          const formatted = typeof evaluated === 'object' && evaluated !== null ? evaluated.toString() : String(evaluated);
          resultData = { expression: args.expression, result: formatted, engine: 'mathjs' };
          summary = `${args.expression} = ${formatted}`;
          break;
        }

        case 'analyze_code': {
          const args = AnalyzeCodeSchema.parse(rawArgs);
          const staticAnalysis = performStaticCodeAnalysis(args.language, args.sourceCode);
          let syntaxCheck: { valid: boolean; errorLine?: number; errorMessage?: string } | null = null;
          if (args.language.toLowerCase() === 'python') {
            syntaxCheck = await checkPythonAstSyntax(args.sourceCode);
            if (syntaxCheck && !syntaxCheck.valid) {
              staticAnalysis.potentialIssues.unshift(
                `Python SyntaxError${syntaxCheck.errorLine ? ` (line ${syntaxCheck.errorLine})` : ''}: ${syntaxCheck.errorMessage}`
              );
            }
          }
          let sampleTestRun: any = null;

          // Only execute against published CodeAssess sample test cases when explicitly provided
          if (args.questionId) {
            const pubQ = await prisma.question.findFirst({
              where: { id: args.questionId, isPublished: true },
              select: { id: true },
            });
            if (pubQ) {
              sampleTestRun = await evaluationService.runSampleTestCases(
                pubQ.id,
                args.language,
                args.sourceCode
              );
            }
          }

          resultData = { staticAnalysis, syntaxCheck, sampleTestRun };
          summary = `Analyzed ${args.language} code (${staticAnalysis.lineCount} lines, ${staticAnalysis.estimatedTimeComplexity}).`;
          break;
        }

        case 'create_revision_summary': {
          const topic = String(rawArgs?.topic || '').trim();
          const category = rawArgs?.category ? String(rawArgs.category) : undefined;
          const hits = await vectorSearchService.hybridSearch({
            query: `${topic} formulas concepts shortcuts summary`,
            category,
            scope: 'GLOBAL',
            topK: 5,
            minScore: 0.18,
          });
          resultData = {
            topic,
            retrievedSources: hits.map((h) => ({
              title: h.title,
              topic: h.topic,
              formula: h.formula,
              excerpt: h.content.slice(0, 600),
            })),
          };
          summary = `Compiled revision material for ${topic} (${hits.length} sources).`;
          break;
        }

        default:
          throw new Error(`Unknown tool: ${toolName}`);
      }
    } catch (err: any) {
      success = false;
      errorMessage = err.message || 'Tool execution failed';
      resultData = { error: errorMessage };
      summary = `Tool ${toolName} error: ${errorMessage}`;
    }

    const latencyMs = Date.now() - start;

    // Persist audit/agent execution log cleanly
    try {
      const dbUser = await prisma.user.findUnique({ where: { id: ctx.userId }, select: { id: true } });
      await prisma.agentExecutionLog.create({
        data: {
          userId: dbUser ? ctx.userId : null,
          conversationId: ctx.conversationId || null,
          toolName,
          toolInputJson: JSON.stringify(rawArgs || {}).slice(0, 2000),
          toolOutputJson: JSON.stringify(resultData || {}).slice(0, 4000),
          success,
          errorMessage: errorMessage || null,
          latencyMs,
        },
      });
    } catch (_) { }

    return {
      toolName,
      args: rawArgs || {},
      success,
      summary,
      data: resultData,
      latencyMs,
    };
  }
}

export const agentToolsService = new AgentToolsService();
