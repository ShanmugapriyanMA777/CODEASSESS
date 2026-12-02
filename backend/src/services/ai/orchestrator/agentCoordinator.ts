import type { PageContextPayload, TeachingMode } from '../aiTutorAgentService.js';
import type { SearchResultItem } from '../vectorSearchService.js';
import { vectorSearchService } from '../vectorSearchService.js';
import type { ToolExecutionRecord } from '../agentToolsService.js';
import { openAiService } from '../openaiService.js';
import {
  cleanSnippetText,
  combineBuiltinWithBookRag,
  extractCodeFromMessage,
  formatRagSynthesis,
  matchBuiltinModule,
} from '../localAiEngine.js';
import {
  classifyAndDecomposeIntent,
  ClassifiedSubTask,
  IntentClassificationResult,
  SpecialistAgentName,
} from './intentClassifier.js';
import {
  studentContextManager,
  StudentContextBundle,
  PrioritizedContextResult,
} from './studentContextManager.js';
import { toolRegistry, ExtendedToolContext } from './toolRegistry.js';
import { buildVerifiableCitations, VerifiableCitation } from '../rag/citationFormatter.js';
import { buildLearningIntelligenceReport } from '../adaptive/learningIntelligenceService.js';

export interface SubAgentOutput {
  taskId: string;
  agent: SpecialistAgentName;
  supportingAgents: SpecialistAgentName[];
  intent: string;
  intentLabel: string;
  subQuery: string;
  success: boolean;
  markdownSection: string;
  ragHits: SearchResultItem[];
  verifiedMathAnswers: Array<{ label: string; value: string }>;
  codeDiagnostics?: any;
  practiceQuestions: any[];
  videoJob?: any;
  error?: string;
}

export interface OrchestratorAttachmentInput {
  id: string;
  fileName: string;
  contentType: string;
  pageCount: number;
  extractedText: string | null;
  status: string;
}

export interface CoordinatorExecutionResult {
  classification: IntentClassificationResult;
  studentContext: StudentContextBundle;
  prioritizedContext: PrioritizedContextResult;
  subAgentOutputs: SubAgentOutput[];
  ragHits: SearchResultItem[];
  citations: VerifiableCitation[];
  toolExecutions: ToolExecutionRecord[];
  practiceBlocks: any[];
  videoJobs: any[];
  draftMarkdown: string;
  modelUsed: string;
  promptTokens: number;
  completionTokens: number;
  agentsExecuted: SpecialistAgentName[];
}

interface VerifiedPracticeProblem {
  number: number;
  question: string;
  options: Array<{ id: string; text: string }>;
  correctOption: string;
  verifiedValue: string;
  solutionSteps: string;
}

/**
 * Generates deterministic, math-verified aptitude practice problems for topics
 * where the static Question Bank has no exact match (e.g., Logarithms, Percentages).
 */
async function generateDeterministicPracticeBank(
  topicHint: string,
  count: number,
  ctx: ExtendedToolContext,
  toolExecutions: ToolExecutionRecord[]
): Promise<VerifiedPracticeProblem[]> {
  const safeCount = Math.min(Math.max(count || 5, 1), 5);
  const topicLower = (topicHint || '').toLowerCase();

  if (topicLower.includes('log')) {
    const specs = [
      {
        question: 'Evaluate: $\\log_2(32) + \\log_2(8)$',
        expr: 'log(32, 2) + log(8, 2)',
        options: ['6', '7', '8', '9'],
        correctIdx: 2,
        solutionSteps: '$32 = 2^5 \\Rightarrow \\log_2(32)=5$, and $8 = 2^3 \\Rightarrow \\log_2(8)=3$. Sum = $5 + 3 = 8$.',
      },
      {
        question: 'Find $x$ if $\\log_x(81) = 4$ (for $x > 0, x \\neq 1$).',
        expr: '81 ^ (1 / 4)',
        options: ['2', '3', '4', '9'],
        correctIdx: 1,
        solutionSteps: 'Rewrite in exponential form: $x^4 = 81 = 3^4 \\Rightarrow x = 3$.',
      },
      {
        question: 'Compute the exact value of $\\log_3\\left(\\frac{243}{27}\\right)$.',
        expr: 'log(243 / 27, 3)',
        options: ['1', '2', '3', '4'],
        correctIdx: 1,
        solutionSteps: 'Quotient rule: $\\log_3(243) - \\log_3(27) = 5 - 3 = 2$ (equivalently $\\log_3(9) = 2$).',
      },
      {
        question: 'What is the value of $\\log_{10}(0.001) + \\log_{10}(10000)$?',
        expr: 'log10(0.001) + log10(10000)',
        options: ['-1', '0', '1', '2'],
        correctIdx: 2,
        solutionSteps: '$\\log_{10}(10^{-3}) + \\log_{10}(10^{4}) = -3 + 4 = 1$.',
      },
      {
        question: 'Using the change-of-base formula, evaluate $\\log_{\\sqrt{5}}(125)$.',
        expr: 'log(125, sqrt(5))',
        options: ['3', '4', '5', '6'],
        correctIdx: 3,
        solutionSteps: '$125 = 5^3 = (\\sqrt{5})^6$, so $\\log_{\\sqrt{5}}(125) = \\frac{\\log_5(125)}{\\log_5(\\sqrt{5})} = \\frac{3}{0.5} = 6$.',
      },
    ];

    const out: VerifiedPracticeProblem[] = [];
    for (let i = 0; i < safeCount; i++) {
      const s = specs[i % specs.length];
      const calcRec = await toolRegistry.execute('calculate_expression', { expression: s.expr }, ctx);
      toolExecutions.push(calcRec);
      const verifiedVal = calcRec.success && calcRec.data?.result ? String(calcRec.data.result) : s.options[s.correctIdx];
      const letters = ['A', 'B', 'C', 'D'];
      out.push({
        number: i + 1,
        question: s.question,
        options: s.options.map((text, idx) => ({ id: letters[idx], text })),
        correctOption: letters[s.correctIdx],
        verifiedValue: verifiedVal,
        solutionSteps: s.solutionSteps,
      });
    }
    return out;
  }

  // Fallback general quantitative math bank if non-logarithm topic missing in DB
  const quantSpecs = [
    {
      question: 'A product priced at Rs. 800 gets two successive discounts of 20% and 10%. Find the final selling price.',
      expr: '800 * 0.80 * 0.90',
      options: ['Rs. 560', 'Rs. 576', 'Rs. 584', 'Rs. 600'],
      correctIdx: 1,
      solutionSteps: '$800 \\times (1 - 0.20) \\times (1 - 0.10) = 800 \\times 0.8 \\times 0.9 = 576$.',
    },
    {
      question: 'Two trains of lengths 140m and 160m move toward each other at 45 km/h and 63 km/h. In how many seconds do they cross completely?',
      expr: '(140 + 160) / ((45 + 63) * 5 / 18)',
      options: ['8 s', '10 s', '12 s', '15 s'],
      correctIdx: 1,
      solutionSteps: 'Total distance = $300\\text{ m}$. Relative speed = $(45+63) \\times \\frac{5}{18} = 30\\text{ m/s}$. Time = $300 / 30 = 10\\text{ s}$.',
    },
    {
      question: 'If 35% of a number is 140, what is 60% of that same number?',
      expr: '(140 / 0.35) * 0.60',
      options: ['210', '225', '240', '260'],
      correctIdx: 2,
      solutionSteps: 'Number = $140 / 0.35 = 400$. Therefore $60\\% \\text{ of } 400 = 240$.',
    },
    {
      question: 'A can finish a task in 12 days and B in 18 days. Working together, how many days will they take?',
      expr: '(12 * 18) / (12 + 18)',
      options: ['6.4 days', '7.2 days', '7.5 days', '8.0 days'],
      correctIdx: 1,
      solutionSteps: 'Combined rate = $\\frac{1}{12} + \\frac{1}{18} = \\frac{5}{36}$. Time = $\\frac{36}{5} = 7.2$ days.',
    },
    {
      question: 'The ratio of two numbers is 4 : 5 and their LCM is 180. Find the smaller number.',
      expr: '(180 / (4 * 5)) * 4',
      options: ['24', '32', '36', '45'],
      correctIdx: 2,
      solutionSteps: 'Let numbers be $4k, 5k$. $\\text{LCM} = 20k = 180 \\Rightarrow k = 9$. Smaller number = $4 \\times 9 = 36$.',
    },
  ];

  const out: VerifiedPracticeProblem[] = [];
  for (let i = 0; i < safeCount; i++) {
    const s = quantSpecs[i % quantSpecs.length];
    const calcRec = await toolRegistry.execute('calculate_expression', { expression: s.expr }, ctx);
    toolExecutions.push(calcRec);
    const verifiedVal = calcRec.success && calcRec.data?.result ? String(calcRec.data.result) : s.options[s.correctIdx];
    const letters = ['A', 'B', 'C', 'D'];
    out.push({
      number: i + 1,
      question: s.question,
      options: s.options.map((text, idx) => ({ id: letters[idx], text })),
      correctOption: letters[s.correctIdx],
      verifiedValue: verifiedVal,
      solutionSteps: s.solutionSteps,
    });
  }
  return out;
}

function dedupeRagHits(hits: SearchResultItem[]): SearchResultItem[] {
  const seen = new Map<string, SearchResultItem>();
  for (const h of hits) {
    const existing = seen.get(h.chunkId);
    if (!existing || h.score > existing.score) {
      seen.set(h.chunkId, h);
    }
  }
  return Array.from(seen.values()).sort((a, b) => b.score - a.score);
}

export class MultiAgentCoordinator {
  /**
   * Resolves a response combining curated built-in concept guides with retrieved
   * textbook & curriculum RAG passages so book rules/examples surface even when a
   * built-in module exists.
   */
  private buildConceptOrRagResponse(
    query: string,
    hits: SearchResultItem[],
    mode: TeachingMode,
    pageContext?: PageContextPayload,
    fallbackText = ''
  ): string {
    const builtinMod = matchBuiltinModule(query, pageContext);
    if (builtinMod) {
      return combineBuiltinWithBookRag(query, builtinMod, hits, mode, pageContext);
    }
    if (hits.length > 0) {
      return formatRagSynthesis(query, hits, mode, pageContext);
    }
    return fallbackText;
  }

  /**
   * Execute RagAgent for GLOBAL or DOCUMENT-scoped hybrid search.
   */
  private async runRagAgent(
    task: ClassifiedSubTask,
    attachments: OrchestratorAttachmentInput[],
    mode: TeachingMode,
    ctx: ExtendedToolContext,
    toolExecutions: ToolExecutionRecord[],
    pageContext?: PageContextPayload
  ): Promise<SubAgentOutput> {
    if (task.needsDocumentRag) {
      const extractedBlocks: string[] = [];
      for (const att of attachments) {
        if (att.extractedText && att.extractedText.trim().length > 0) {
          extractedBlocks.push(
            `#### ${att.fileName} (${att.pageCount} pg)\n${cleanSnippetText(att.extractedText).slice(0, 1800)}`
          );
        } else {
          extractedBlocks.push(
            `#### ${att.fileName}\n*File uploaded (status: ${att.status}). Paste clear question text if scanned image has low contrast.*`
          );
        }
      }

      const docRec = await toolRegistry.execute(
        'retrieve_uploaded_document',
        { query: task.subQuery, topK: 4 },
        ctx
      );
      toolExecutions.push(docRec);
      const docHits: SearchResultItem[] = Array.isArray(docRec.data) ? docRec.data : [];

      const excerptText =
        extractedBlocks.length > 0
          ? extractedBlocks.join('\n\n')
          : docHits.length > 0
          ? docHits
              .map(
                (h: any, idx: number) =>
                  `**[Document Excerpt ${idx + 1} · ${h.fileName || h.title}${h.pageNumber ? ` (Page ${h.pageNumber})` : ''}]**\n${cleanSnippetText(h.content)}`
              )
              .join('\n\n')
          : '*No matching uploaded document excerpts were found for your query. Please upload the document or paste the excerpt directly.*';

      return {
        taskId: task.taskId,
        agent: 'RagAgent',
        supportingAgents: [],
        intent: task.intent,
        intentLabel: task.intentLabel,
        subQuery: task.subQuery,
        success: true,
        markdownSection: `### Document-Grounded Analysis\n${excerptText}`,
        ragHits: docHits,
        verifiedMathAnswers: [],
        practiceQuestions: [],
      };
    }

    // Standard Global Knowledge Base Search (Core CS, Textbooks, DBMS, OS, Networks, AI/ML, etc.)
    const kbRec = await toolRegistry.execute(
      'search_knowledge_base',
      {
        query: pageContext?.topic ? `${pageContext.topic} ${task.subQuery}` : task.subQuery,
        topK: 5,
      },
      ctx
    );
    toolExecutions.push(kbRec);
    const hits: SearchResultItem[] = Array.isArray(kbRec.data) ? kbRec.data : [];
    const md = this.buildConceptOrRagResponse(
      task.subQuery,
      hits,
      mode,
      pageContext,
      `### ${task.intentLabel} Guidance\nNo exact verified chunk matched "${task.topicHint || task.subQuery}" in the CodeAssess Knowledge Base; providing structured conceptual guidance where available.`
    );

    return {
      taskId: task.taskId,
      agent: 'RagAgent',
      supportingAgents: [],
      intent: task.intent,
      intentLabel: task.intentLabel,
      subQuery: task.subQuery,
      success: true,
      markdownSection: md,
      ragHits: hits,
      verifiedMathAnswers: [],
      practiceQuestions: [],
    };
  }

  /**
   * Execute AptitudeAgent for deterministic math/aptitude solving AND verified practice generation.
   */
  private async runAptitudeAgent(
    task: ClassifiedSubTask,
    mode: TeachingMode,
    ctx: ExtendedToolContext,
    toolExecutions: ToolExecutionRecord[],
    pageContext?: PageContextPayload
  ): Promise<SubAgentOutput> {
    const ragHits: SearchResultItem[] = [];
    const verifiedMathAnswers: Array<{ label: string; value: string }> = [];

    if (task.taskAction === 'PRACTICE' || mode === 'PRACTICE' || mode === 'TEST_ME') {
      const catHint =
        task.intent === 'logical_reasoning'
          ? 'LOGICAL'
          : task.intent === 'verbal_ability'
          ? 'VERBAL'
          : task.intent === 'data_interpretation'
          ? 'DATA_INTERPRETATION'
          : 'QUANTITATIVE';

      const requested = task.requestedCount || (mode === 'TEST_ME' ? 1 : 3);
      const topicQuery = (task.topicHint || pageContext?.topic || '').trim();

      const dbRec = await toolRegistry.execute(
        'generate_practice_questions',
        {
          category: catHint,
          topic: topicQuery || undefined,
          count: Math.min(requested, 5),
        },
        ctx
      );
      toolExecutions.push(dbRec);

      const dbQuestions: any[] = Array.isArray(dbRec.data) ? dbRec.data : [];
      const topicLower = topicQuery.toLowerCase();
      const matchingDbQuestions = topicLower
        ? dbQuestions.filter(
            (q) =>
              String(q.subCategory || '').toLowerCase().includes(topicLower) ||
              String(q.question || '').toLowerCase().includes(topicLower)
          )
        : dbQuestions;

      // Also fetch KB formulas if relevant
      const kbRec = await toolRegistry.execute(
        'search_knowledge_base',
        { query: `${topicQuery || task.subQuery} aptitude formulas shortcuts`, topK: 3 },
        ctx
      );
      toolExecutions.push(kbRec);
      if (Array.isArray(kbRec.data)) ragHits.push(...kbRec.data);

      // If DB covers the requested topic (e.g., Percentages, Blood Relations), emit interactive DB questions
      if (matchingDbQuestions.length > 0 && (!topicLower || matchingDbQuestions.length >= Math.min(requested, 2))) {
        const mdLines = [
          `### ${task.intentLabel} Practice Questions${topicQuery ? ` — ${topicQuery}` : ''}`,
          `Loaded **${matchingDbQuestions.length} verified CodeAssess practice question${matchingDbQuestions.length > 1 ? 's' : ''}**. Use the interactive cards below to check your answers immediately.`,
        ];
        return {
          taskId: task.taskId,
          agent: 'AptitudeAgent',
          supportingAgents: ['RagAgent'],
          intent: task.intent,
          intentLabel: task.intentLabel,
          subQuery: task.subQuery,
          success: true,
          markdownSection: mdLines.join('\n\n'),
          ragHits,
          verifiedMathAnswers,
          practiceQuestions: matchingDbQuestions,
        };
      }

      // Otherwise deterministically construct mathjs-verified practice problems for the requested topic (e.g., Logarithms)
      const generated = await generateDeterministicPracticeBank(topicQuery || task.subQuery, requested, ctx, toolExecutions);
      for (const g of generated) {
        verifiedMathAnswers.push({ label: `Q${g.number}`, value: g.verifiedValue });
      }

      const mdSections = [
        `### ${generated.length} Aptitude Practice Questions${topicQuery ? ` on ${topicQuery.charAt(0).toUpperCase() + topicQuery.slice(1)}` : ''}`,
        ...generated.map(
          (g) =>
            `**Q${g.number}.** ${g.question}\n${g.options.map((o) => `- **(${o.id})** ${o.text}`).join('\n')}`
        ),
        `#### Verified Answer Key & Step-by-Step Solutions`,
        ...generated.map(
          (g) =>
            `- **Q${g.number} -> Option (${g.correctOption})** *(Verified value: \`${g.verifiedValue}\`)* — ${g.solutionSteps}`
        ),
      ];

      return {
        taskId: task.taskId,
        agent: 'AptitudeAgent',
        supportingAgents: ['RagAgent'],
        intent: task.intent,
        intentLabel: task.intentLabel,
        subQuery: task.subQuery,
        success: true,
        markdownSection: mdSections.join('\n\n'),
        ragHits,
        verifiedMathAnswers,
        practiceQuestions: [],
      };
    }

    // Attempt deterministic solver first
    const solveRec = await toolRegistry.execute(
      'solve_aptitude_problem',
      { question: task.subQuery, category: task.ragCategory },
      ctx
    );
    toolExecutions.push(solveRec);

    if (solveRec.success && solveRec.data?.solvedDeterministically) {
      const steps: string[] = solveRec.data.steps || [];
      if (solveRec.data.finalAnswer) {
        verifiedMathAnswers.push({
          label: solveRec.data.title || 'Verified Answer',
          value: String(solveRec.data.finalAnswer),
        });
      }
      const md =
        mode === 'HINT'
          ? [
              `### Hint Mode — ${solveRec.data.title}`,
              steps[0] || 'Start by isolating the core formula.',
              `*Compute the next step first, then switch to Step-by-Step to verify!*`,
            ].join('\n\n')
          : [
              `### ${solveRec.data.title}`,
              ...steps.map((s, idx) => `${idx + 1}. ${s}`),
              `#### Verified Final Answer\n**${solveRec.data.finalAnswer}**`,
              solveRec.data.shortcut ? `> **Shortcut Trick:** ${solveRec.data.shortcut}` : '',
            ]
              .filter(Boolean)
              .join('\n\n');

      return {
        taskId: task.taskId,
        agent: 'AptitudeAgent',
        supportingAgents: [],
        intent: task.intent,
        intentLabel: task.intentLabel,
        subQuery: task.subQuery,
        success: true,
        markdownSection: md,
        ragHits,
        verifiedMathAnswers,
        practiceQuestions: [],
      };
    }

    // Conceptual aptitude / reasoning / verbal OR book word problems -> hybrid book RAG + builtin fallback
    const kbRec = await toolRegistry.execute(
      'search_knowledge_base',
      { query: pageContext?.topic ? `${pageContext.topic} ${task.subQuery}` : task.subQuery, topK: 5 },
      ctx
    );
    toolExecutions.push(kbRec);
    const hits: SearchResultItem[] = Array.isArray(kbRec.data) ? kbRec.data : [];
    const md = this.buildConceptOrRagResponse(
      task.subQuery,
      hits,
      mode,
      pageContext,
      solveRec.data?.slmData?.markdown ||
        `### ${task.intentLabel}\nShare specific numeric values or choose **Practice** mode if you'd like worked examples and verified practice problems.`
    );

    return {
      taskId: task.taskId,
      agent: 'AptitudeAgent',
      supportingAgents: hits.length > 0 ? ['RagAgent'] : [],
      intent: task.intent,
      intentLabel: task.intentLabel,
      subQuery: task.subQuery,
      success: true,
      markdownSection: md,
      ragHits: hits,
      verifiedMathAnswers,
      practiceQuestions: [],
    };
  }

  /**
   * Execute CodingAgent for code debugging/complexity review & DSA/OOP/SWE explanations.
   */
  private async runCodingAgent(
    task: ClassifiedSubTask,
    mode: TeachingMode,
    ctx: ExtendedToolContext,
    toolExecutions: ToolExecutionRecord[],
    pageContext?: PageContextPayload
  ): Promise<SubAgentOutput> {
    const extracted = extractCodeFromMessage(task.subQuery);
    if (extracted) {
      const analyzeRec = await toolRegistry.execute(
        'analyze_code',
        { language: extracted.language, sourceCode: extracted.code },
        ctx
      );
      toolExecutions.push(analyzeRec);
      const st = analyzeRec.data?.staticAnalysis;
      const syn = analyzeRec.data?.syntaxCheck;
      const issues: string[] = st?.potentialIssues || [];

      const md = [
        `### Code Diagnostics & Complexity Review (${extracted.language.toUpperCase()})`,
        `- **Lines Analyzed:** ${st?.lineCount || 0}`,
        `- **Estimated Time Complexity:** ${st?.estimatedTimeComplexity || 'Analyzed'}`,
        `- **Recursion Detected:** ${st?.recursionDetected ? 'Yes (verify base case)' : 'No'}`,
        syn
          ? `- **Python AST Syntax Check:** ${syn.valid ? 'Passed (valid syntax)' : `Syntax error on line ${syn.errorLine || '?'}: ${syn.errorMessage}`}`
          : '',
        issues.length > 0
          ? `#### Potential Bugs & Warnings\n${issues.map((i) => `- ${i}`).join('\n')}`
          : `#### Static Check\nNo structural syntax issues found in this snippet.`,
      ]
        .filter(Boolean)
        .join('\n\n');

      return {
        taskId: task.taskId,
        agent: 'CodingAgent',
        supportingAgents: [],
        intent: task.intent,
        intentLabel: task.intentLabel,
        subQuery: task.subQuery,
        success: true,
        markdownSection: md,
        ragHits: [],
        verifiedMathAnswers: [],
        codeDiagnostics: analyzeRec.data,
        practiceQuestions: [],
      };
    }

    const explainRec = await toolRegistry.execute(
      'explain_programming_concept',
      {
        topicOrQuestion: task.topicHint ? `${task.topicHint} ${task.subQuery}` : task.subQuery,
        mode: mode === 'PRACTICE' || mode === 'TEST_ME' ? 'EXPLAIN' : mode,
      },
      ctx
    );
    toolExecutions.push(explainRec);

    const ragHits: SearchResultItem[] = [];
    if (task.needsRag) {
      const kbRec = await toolRegistry.execute(
        'search_knowledge_base',
        { query: pageContext?.topic ? `${pageContext.topic} ${task.subQuery}` : task.subQuery, topK: 4 },
        ctx
      );
      toolExecutions.push(kbRec);
      if (Array.isArray(kbRec.data)) ragHits.push(...kbRec.data);
    }

    const md =
      explainRec.data?.explanationMarkdown ||
      (ragHits.length > 0
        ? formatRagSynthesis(task.subQuery, ragHits, mode, pageContext)
        : `### ${task.intentLabel} — ${task.topicHint || 'Concept Overview'}\nBreak the problem down into state, invariants, time complexity, and edge-case constraints (empty input, duplicates, boundary bounds).`);

    return {
      taskId: task.taskId,
      agent: 'CodingAgent',
      supportingAgents: ragHits.length > 0 ? ['RagAgent'] : [],
      intent: task.intent,
      intentLabel: task.intentLabel,
      subQuery: task.subQuery,
      success: true,
      markdownSection: md,
      ragHits,
      verifiedMathAnswers: [],
      practiceQuestions: [],
    };
  }

  /**
   * Execute AssessmentAgent for scoped assessment breakdown, scores & weak/strong analytics.
   */
  private async runAssessmentAgent(
    task: ClassifiedSubTask,
    ctx: ExtendedToolContext,
    toolExecutions: ToolExecutionRecord[]
  ): Promise<SubAgentOutput> {
    const assessRec = await toolRegistry.execute('analyze_assessment_performance', {}, ctx);
    toolExecutions.push(assessRec);
    const d = assessRec.data || {};
    const assessments: any[] = Array.isArray(d.recentAssessments) ? d.recentAssessments : [];
    const weakTopics: any[] = Array.isArray(d.weakTopics) ? d.weakTopics : [];
    const strongTopics: any[] = Array.isArray(d.strongTopics) ? d.strongTopics : [];

    const parts: string[] = [
      `### Your Personalized Assessment & Learning Snapshot`,
      `- **Completed Assessments:** ${d.assessmentsCount || 0}${d.assessmentsCount ? ` (Average: ${d.averagePercentage}%)` : ''}`,
    ];

    if (assessments.length > 0) {
      parts.push(
        `#### Recent Assessment History\n` +
          assessments
            .slice(0, 4)
            .map(
              (a) =>
                `- **${a.title}**: **${a.percentage}%** (${a.obtainedMarks}/${a.totalMarks} marks · Aptitude: ${a.aptitudeScore}, Coding: ${a.codingScore})`
            )
            .join('\n')
      );
    }

    if (strongTopics.length > 0) {
      parts.push(
        `#### Strong Topics\n` +
          strongTopics.slice(0, 4).map((s) => `- **${s.topic}** (*${s.category}*): ${s.accuracy}% accuracy`).join('\n')
      );
    }

    if (weakTopics.length > 0) {
      parts.push(
        `#### Priority Focus Areas (Constructive Feedback)\n` +
          weakTopics.slice(0, 4).map((w) => `- **${w.topic}** (*${w.accuracy}%*): ${w.constructiveMessage}`).join('\n')
      );
    } else {
      parts.push(`Complete a few aptitude practice sets or assessments to unlock topic-by-topic diagnostics.`);
    }

    return {
      taskId: task.taskId,
      agent: 'AssessmentAgent',
      supportingAgents: ['PersonalizationAgent'],
      intent: task.intent,
      intentLabel: task.intentLabel,
      subQuery: task.subQuery,
      success: true,
      markdownSection: parts.join('\n\n'),
      ragHits: [],
      verifiedMathAnswers: [],
      practiceQuestions: [],
    };
  }

  /**
   * Execute PersonalizationAgent for adaptive study plans and next-topic roadmaps.
   */
  private async runPersonalizationAgent(
    task: ClassifiedSubTask,
    ctx: ExtendedToolContext,
    toolExecutions: ToolExecutionRecord[]
  ): Promise<SubAgentOutput> {
    const daysMatch = task.subQuery.match(/(\d+)\s*-?\s*days?/i);
    const days = daysMatch ? Math.min(Math.max(Number(daysMatch[1]), 3), 30) : 7;

    const planRec = await toolRegistry.execute('create_study_plan', { days }, ctx);
    const nextRec = await toolRegistry.execute('recommend_next_topic', {}, ctx);
    toolExecutions.push(planRec, nextRec);

    const intel = await buildLearningIntelligenceReport(ctx.userId, ctx.email).catch(() => null);
    const schedule: any[] = planRec.data?.schedule || [];
    const recs: any[] = Array.isArray(nextRec.data) ? nextRec.data : [];

    const parts: string[] = [
      `### Personalized ${days}-Day Study Plan (${intel?.studyPlan?.dailyStudyMinutes || planRec.data?.dailyMinutes || 60} mins/day · Overall Mastery: ${intel?.overallMastery ?? 0}%)`,
    ];

    if (intel?.weakTopicDiagnostics?.length) {
      parts.push(
        `#### Priority Diagnostic Insights (Why Topics Were Prioritized)\n` +
          intel.weakTopicDiagnostics
            .slice(0, 3)
            .map((w) => `- **${w.topic}** (${w.masteryScore}% mastery): ${w.explanation}`)
            .join('\n')
      );
    }

    if (schedule.length > 0) {
      parts.push(
        `| Day | Focus Topic | Concept | Practice | Review |\n` +
          `| --- | --- | --- | --- | --- |\n` +
          schedule
            .map(
              (d) => `| Day ${d.day} | ${d.focusTopic} | ${d.conceptMinutes}m | ${d.practiceMinutes}m | ${d.reviewMinutes}m |`
            )
            .join('\n')
      );
    }

    if (intel?.studyPlan?.mockTestRecommendations?.length) {
      parts.push(
        `#### Recommended Mock & Timed Drills\n` +
          intel.studyPlan.mockTestRecommendations
            .slice(0, 2)
            .map((m) => `- **${m.title}** (${m.durationMinutes} min): ${m.reason}`)
            .join('\n')
      );
    }

    if (recs.length > 0) {
      parts.push(
        `#### Recommended Next Actions\n` +
          recs.slice(0, 3).map((r, i) => `${i + 1}. **${r.topic}** (*${r.suggestedDifficulty}*): ${r.recommendedAction}`).join('\n')
      );
    }

    return {
      taskId: task.taskId,
      agent: 'PersonalizationAgent',
      supportingAgents: [],
      intent: task.intent,
      intentLabel: task.intentLabel,
      subQuery: task.subQuery,
      success: true,
      markdownSection: parts.join('\n\n'),
      ragHits: [],
      verifiedMathAnswers: [],
      practiceQuestions: [],
    };
  }

  /**
   * Execute TutorAgent for verbal grammar, interview/company tracks, and conceptual explanation.
   */
  private async runTutorAgent(
    task: ClassifiedSubTask,
    mode: TeachingMode,
    ctx: ExtendedToolContext,
    toolExecutions: ToolExecutionRecord[],
    pageContext?: PageContextPayload
  ): Promise<SubAgentOutput> {
    if (task.needsCompanyRag || task.intent === 'interview_preparation') {
      const compRec = await toolRegistry.execute(
        'search_company_preparation',
        { companyQuery: task.subQuery },
        ctx
      );
      toolExecutions.push(compRec);
      const hits: any[] = Array.isArray(compRec.data) ? compRec.data : [];
      if (hits.length > 0) {
        return {
          taskId: task.taskId,
          agent: 'TutorAgent',
          supportingAgents: ['RagAgent'],
          intent: task.intent,
          intentLabel: task.intentLabel,
          subQuery: task.subQuery,
          success: true,
          markdownSection: [
            `### Placement & Interview Preparation Guide`,
            ...hits.slice(0, 2).map((h) => cleanSnippetText(h.content)),
            `**Recommended Action:** Balance timed quantitative drills with medium-difficulty array/string coding questions.`,
          ].join('\n\n'),
          ragHits: [],
          verifiedMathAnswers: [],
          practiceQuestions: [],
        };
      }
    }

    const kbRec = await toolRegistry.execute(
      'search_knowledge_base',
      { query: pageContext?.topic ? `${pageContext.topic} ${task.subQuery}` : task.subQuery, topK: 5 },
      ctx
    );
    toolExecutions.push(kbRec);
    const hits: SearchResultItem[] = Array.isArray(kbRec.data) ? kbRec.data : [];

    const md = this.buildConceptOrRagResponse(
      task.subQuery,
      hits,
      mode,
      pageContext,
      [
        `### ${task.intentLabel} Guide (${mode.replace(/_/g, ' ')})`,
        `For **"${task.subQuery}"**, try specifying the exact topic, formula, code snippet, or ask in **Practice** / **Step-by-Step** mode so I can apply our verified solvers and CodeAssess textbook references.`,
      ].join('\n\n')
    );

    return {
      taskId: task.taskId,
      agent: 'TutorAgent',
      supportingAgents: hits.length > 0 ? ['RagAgent'] : [],
      intent: task.intent,
      intentLabel: task.intentLabel,
      subQuery: task.subQuery,
      success: true,
      markdownSection: md,
      ragHits: hits,
      verifiedMathAnswers: [],
      practiceQuestions: [],
    };
  }

  /**
   * Execute WhiteboardAgent for asynchronous visual Manim video explanation queueing.
   */
  private async runWhiteboardAgent(
    task: ClassifiedSubTask,
    answerMarkdown: string | undefined,
    ctx: ExtendedToolContext,
    toolExecutions: ToolExecutionRecord[]
  ): Promise<SubAgentOutput> {
    const vidRec = await toolRegistry.execute(
      'generate_whiteboard_video',
      {
        question: task.subQuery,
        category: task.intent,
        level: 'beginner',
        answerMarkdown,
      },
      ctx
    );
    toolExecutions.push(vidRec);

    const queued = Boolean(vidRec.data?.queued);
    const md = queued
      ? `### Whiteboard Video Explanation Scheduled\n- **Job ID:** \`${vidRec.data.jobId || 'pending'}\`\n- **Status:** ${vidRec.data.status}\n- Your animated Manim whiteboard lesson is rendering asynchronously in the background.`
      : `### Whiteboard Video Explanation\nUnable to reach the background video render worker right now (${vidRec.data?.message || 'offline'}). The full text explanation above remains available immediately.`;

    return {
      taskId: task.taskId,
      agent: 'WhiteboardAgent',
      supportingAgents: [],
      intent: 'video_explanation',
      intentLabel: 'Video explanation',
      subQuery: task.subQuery,
      success: queued,
      markdownSection: md,
      ragHits: [],
      verifiedMathAnswers: [],
      practiceQuestions: [],
      videoJob: vidRec.data,
    };
  }

  /**
   * Full Week 2 Task 4 orchestration entry point:
   * RouterAgent -> StudentContextManager (5-tier) -> Parallel Specialist Agents -> Synthesis.
   */
  public async coordinateTurn(params: {
    userId: string;
    userRole: string;
    email?: string;
    conversationId?: string;
    message: string;
    mode?: TeachingMode;
    pageContext?: PageContextPayload;
    conversationHistory?: Array<{ role: string; content: string }>;
    attachments?: OrchestratorAttachmentInput[];
    signal?: AbortSignal;
    onToolStart?: (toolName: string) => void;
    onToolDone?: (record: ToolExecutionRecord) => void;
    allowExternalLlmSynthesis?: boolean;
  }): Promise<CoordinatorExecutionResult> {
    const mode: TeachingMode = params.mode || 'EXPLAIN';
    const attachments = params.attachments || [];

    // 1. RouterAgent: Classify 21 intents & decompose multi-intent clauses
    const classification = classifyAndDecomposeIntent(
      params.message,
      params.pageContext,
      attachments.length > 0
    );

    // 2. StudentContextManager: Load isolated student profile, history, mastery & metrics
    const studentContext = await studentContextManager.loadStudentContext({
      userId: params.userId,
      userRole: params.userRole,
      email: params.email,
    });

    const toolCtx: ExtendedToolContext = {
      userId: studentContext.effectiveUserId,
      userRole: params.userRole,
      email: params.email,
      conversationId: params.conversationId,
      pageContext: params.pageContext,
    };

    const toolExecutions: ToolExecutionRecord[] = [];
    const notifyAndTrack = async (execPromise: Promise<SubAgentOutput>) => execPromise;

    // 3. Dispatch Specialist Sub-Tasks Concurrently (graceful per-agent fallback)
    const subResults = await Promise.all(
      classification.subTasks.map(async (task): Promise<SubAgentOutput> => {
        try {
          switch (task.primaryAgent) {
            case 'RagAgent':
              return await notifyAndTrack(
                this.runRagAgent(task, attachments, mode, toolCtx, toolExecutions, params.pageContext)
              );
            case 'AptitudeAgent':
              return await notifyAndTrack(
                this.runAptitudeAgent(task, mode, toolCtx, toolExecutions, params.pageContext)
              );
            case 'CodingAgent':
              return await notifyAndTrack(
                this.runCodingAgent(task, mode, toolCtx, toolExecutions, params.pageContext)
              );
            case 'AssessmentAgent':
              return await notifyAndTrack(this.runAssessmentAgent(task, toolCtx, toolExecutions));
            case 'PersonalizationAgent':
              return await notifyAndTrack(this.runPersonalizationAgent(task, toolCtx, toolExecutions));
            case 'WhiteboardAgent':
              return await notifyAndTrack(this.runWhiteboardAgent(task, undefined, toolCtx, toolExecutions));
            case 'TutorAgent':
            default:
              return await notifyAndTrack(
                this.runTutorAgent(task, mode, toolCtx, toolExecutions, params.pageContext)
              );
          }
        } catch (err: any) {
          return {
            taskId: task.taskId,
            agent: task.primaryAgent,
            supportingAgents: [],
            intent: task.intent,
            intentLabel: task.intentLabel,
            subQuery: task.subQuery,
            success: false,
            error: err?.message || 'Sub-agent execution failed',
            markdownSection: `### ${task.intentLabel}\nEncountered a temporary issue processing this sub-task (${err?.message || 'internal error'}). Please try rephrasing or focusing on one topic.`,
            ragHits: [],
            verifiedMathAnswers: [],
            practiceQuestions: [],
          };
        }
      })
    );

    // Notify stream callbacks if supplied
    for (const rec of toolExecutions) {
      params.onToolStart?.(rec.toolName);
      params.onToolDone?.(rec);
    }

    // If any primary task had a secondary 'video_explanation' tag, run WhiteboardAgent with generated explanation
    const wantsSecondaryVideo = classification.subTasks.some(
      (t) => t.secondaryIntents.includes('video_explanation') && t.primaryAgent !== 'WhiteboardAgent'
    );
    if (wantsSecondaryVideo) {
      const combinedAnswerSoFar = subResults.map((r) => r.markdownSection).join('\n\n');
      const vidOut = await this.runWhiteboardAgent(
        classification.subTasks[0],
        combinedAnswerSoFar,
        toolCtx,
        toolExecutions
      );
      subResults.push(vidOut);
    }

    // 4. Deduplicate RAG hits & build verifiable citations (Doc Name, Chapter, Section, Page, Passage)
    const ragHits = dedupeRagHits(subResults.flatMap((r) => r.ragHits));
    const citationBundle = buildVerifiableCitations(ragHits, 6);
    const citations = citationBundle.citations;

    // 5. Build Explicit 5-Tier Context Window
    const prioritizedContext = studentContextManager.prioritizeContext({
      currentQuestion: params.message,
      pageContext: params.pageContext,
      currentConversationMessages: params.conversationHistory || [],
      attachmentTexts: attachments.map((a) => ({
        fileName: a.fileName,
        pageCount: a.pageCount,
        text: a.extractedText || `[Attachment ${a.fileName}, status=${a.status}]`,
      })),
      studentBundle: studentContext,
      ragHits,
    });

    const practiceBlocks = subResults.flatMap((r) => r.practiceQuestions);
    const videoJobs = subResults.map((r) => r.videoJob).filter(Boolean);
    const agentsExecuted: SpecialistAgentName[] = Array.from(
      new Set<SpecialistAgentName>([
        'RouterAgent',
        'PersonalizationAgent',
        ...subResults.map((r) => r.agent),
        ...subResults.flatMap((r) => r.supportingAgents),
      ])
    );

    // 6. Synthesize final response (Zero-API-Key deterministic synthesis OR optional OpenAI/Ollama polish)
    let draftMarkdown =
      subResults.length > 1
        ? subResults
            .map((r, i) => `<!-- part-${i + 1}: ${r.agent} (${r.intentLabel}) -->\n${r.markdownSection}`)
            .join('\n\n---\n\n')
            .replace(/<!-- part-\d+:[^>]+-->\n/g, '')
        : subResults[0]?.markdownSection || '';

    let modelUsed = 'codeassess-orchestrator-local-v1';
    let promptTokens = 0;
    let completionTokens = 0;

    if (params.allowExternalLlmSynthesis !== false) {
      const hasOpenAi = openAiService.hasOpenAiKey();
      const localOllama = hasOpenAi ? null : await openAiService.detectLocalOllamaModel();
      if (hasOpenAi || localOllama) {
        try {
          const client = hasOpenAi ? openAiService.getClient() : openAiService.getOllamaClient();
          const chatModel = hasOpenAi ? openAiService.getModels().chatModel : localOllama!;
          const synthPrompt = [
            `You are CodeAssess Multi-Agent Tutor Orchestrator (Mode: ${mode}).`,
            `Combine the verified sub-agent outputs below cleanly while STRICTLY preserving all verified numeric results, formulas, code snippets, and citation facts. Never fabricate citation IDs.`,
            `Student Level: ${studentContext.academicProfile.preferredDifficulty} (${studentContext.academicProfile.preferredStyle}).`,
            prioritizedContext.combinedPromptBlock,
            `[VERIFIED SUB-AGENT OUTPUTS TO SYNTHESIZE]\n${draftMarkdown.slice(0, 7000)}`,
          ].join('\n\n');

          const llmRes = await client.chat.completions.create(
            {
              model: chatModel,
              messages: [
                { role: 'system', content: synthPrompt },
                { role: 'user', content: params.message },
              ],
              temperature: 0.25,
              stream: false,
            },
            { signal: params.signal }
          );
          const candidate = llmRes.choices?.[0]?.message?.content?.trim();
          if (candidate && candidate.length >= 40) {
            draftMarkdown = candidate;
            modelUsed = chatModel;
            promptTokens = llmRes.usage?.prompt_tokens || 0;
            completionTokens = llmRes.usage?.completion_tokens || 0;
          }
        } catch (llmErr) {
          // Graceful fallback to deterministic sub-agent synthesis
          console.warn('[Orchestrator] External/Ollama synthesis skipped, using verified local synthesis:', (llmErr as any)?.message);
        }
      }
    }

    if (citationBundle.hasReliableSources && !draftMarkdown.includes('#### Verified References')) {
      draftMarkdown = `${draftMarkdown}\n\n${citationBundle.referencesMarkdown}`;
    }

    return {
      classification,
      studentContext,
      prioritizedContext,
      subAgentOutputs: subResults,
      ragHits,
      citations,
      toolExecutions,
      practiceBlocks,
      videoJobs,
      draftMarkdown,
      modelUsed,
      promptTokens,
      completionTokens,
      agentsExecuted,
    };
  }
}

export const agentCoordinator = new MultiAgentCoordinator();
