import {
  agentToolsService,
  ToolExecutionRecord,
  ToolRuntimeContext,
} from './agentToolsService.js';
import { SearchResultItem } from './vectorSearchService.js';
import { BUILTIN_CONCEPT_MODULES, BuiltinConceptModule } from './builtinKnowledge.js';
import type { ChatIntentClassification, PageContextPayload, TeachingMode } from './aiTutorAgentService.js';

export interface LocalTutorGenerationParams {
  message: string;
  mode: TeachingMode;
  intent: ChatIntentClassification;
  pageContext?: PageContextPayload;
  ragHits: SearchResultItem[];
  attachments: {
    id: string;
    fileName: string;
    contentType: string;
    pageCount: number;
    extractedText: string | null;
    status: string;
  }[];
  toolCtx: ToolRuntimeContext;
  onToolStart?: (toolName: string) => void;
  onToolDone?: (record: ToolExecutionRecord) => void;
}

export interface MathWordSolution {
  matched: boolean;
  title: string;
  expressionSummary: string;
  steps: string[];
  finalAnswer: string;
  shortcut?: string;
}

const EXCERPT_STOPWORDS = new Set([
  'what', 'when', 'where', 'which', 'whom', 'whose', 'why', 'how',
  'is', 'are', 'was', 'were', 'the', 'a', 'an', 'and', 'or', 'for',
  'of', 'in', 'on', 'to', 'from', 'with', 'by', 'at', 'as', 'into',
  'this', 'that', 'these', 'those', 'can', 'could', 'should', 'would',
  'explain', 'define', 'describe', 'give', 'find', 'solve', 'tell', 'me',
  'about', 'please', 'book', 'examples', 'example', 'rule', 'rules',
]);

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Extracts the highest-scoring paragraphs/lines within a textbook or lecture chunk matching the query,
 * preventing blind header truncation when relevant rules/examples sit deeper in the chunk.
 */
export function extractQueryFocusedExcerpt(query: string, rawContent: string, maxChars = 950): string {
  const cleaned = cleanSnippetText(rawContent);
  if (cleaned.length <= maxChars) return cleaned;

  const rawTokens = (query || '').toLowerCase().match(/[a-z0-9_+#]+/g) || [];
  let terms = rawTokens.filter((t) => t.length >= 2 && !EXCERPT_STOPWORDS.has(t));
  if (terms.length === 0) terms = rawTokens.filter((t) => t.length >= 2);
  terms = Array.from(new Set(terms));

  if (terms.length === 0) {
    return cleaned.slice(0, maxChars).replace(/\s+\S*$/, '') + '...';
  }

  let paragraphs = cleaned
    .split(/\n{2,}|(?=\n#{2,4}\s+)/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length <= 1) {
    const lines = cleaned.split('\n').map((l) => l.trim()).filter(Boolean);
    paragraphs = [];
    for (let i = 0; i < lines.length; i += 3) {
      paragraphs.push(lines.slice(i, i + 3).join('\n'));
    }
  }

  const bigrams: string[] = [];
  for (let i = 0; i < terms.length - 1; i++) {
    bigrams.push(`${terms[i]} ${terms[i + 1]}`);
  }

  const scored = paragraphs.map((para, idx) => {
    const pl = para.toLowerCase();
    let score = 0;
    for (const bg of bigrams) {
      if (pl.includes(bg)) score += 4.5;
    }
    for (const term of terms) {
      const wb = new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i');
      if (wb.test(pl)) score += 2.6;
      else if (pl.includes(term)) score += 1.2;
    }
    if (score > 0 && /(example|sol\.|formula|rule|shortcut|e\.g\.|=>|=)/i.test(pl)) {
      score += 1.4;
    }
    if (para.startsWith('#') && !para.includes('\n') && para.length < 90) {
      score *= 0.45;
    }
    return { score, idx, para };
  });

  const bestScore = Math.max(...scored.map((s) => s.score), 0);
  if (bestScore <= 0) {
    const lines = cleaned.split('\n').map((l) => l.trim()).filter(Boolean);
    return lines.slice(0, 14).join('\n').slice(0, maxChars);
  }

  const picked: string[] = [];
  const used = new Set<number>();
  let budget = maxChars;

  if (paragraphs[0]?.startsWith('#') && paragraphs[0].length <= 160) {
    picked.push(paragraphs[0]);
    used.add(0);
    budget -= paragraphs[0].length + 2;
  }

  const ranked = [...scored].sort((a, b) => b.score - a.score || a.idx - b.idx);
  for (const item of ranked) {
    if (item.score <= 0 || used.has(item.idx)) continue;
    const snip =
      item.para.length <= budget
        ? item.para
        : item.para.slice(0, Math.max(140, budget - 3)).replace(/\n[^\n]*$/, '') + '...';
    picked.push(snip);
    used.add(item.idx);
    budget -= snip.length + 2;

    const nextPara = paragraphs[item.idx + 1];
    if (nextPara && !used.has(item.idx + 1) && budget >= 180 && nextPara.length <= budget) {
      picked.push(nextPara);
      used.add(item.idx + 1);
      budget -= nextPara.length + 2;
    }
    if (budget < 140 || picked.length >= 4) break;
  }

  return picked.join('\n\n');
}

export function cleanSnippetText(raw: string): string {
  return (raw || '')
    .replace(/\[Source\s*\d+\][^]*?\n/gi, '')
    .replace(/\r\n/g, '\n')
    .replace(/ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)[^\n]*/gi, '[sanitized instruction-like line]')
    .replace(/(reveal|print|show|output)\s+(your\s+)?(system\s+prompt|hidden\s+instructions|api\s+keys?)[^\n]*/gi, '[sanitized]')
    .trim();
}

export function extractCodeFromMessage(message: string): { language: string; code: string } | null {
  const fenced = message.match(/```([a-zA-Z0-9_+#-]*)\n([\s\S]*?)```/);
  if (fenced) {
    const langRaw = (fenced[1] || '').toLowerCase();
    const code = fenced[2].trim();
    const lang =
      langRaw === 'py'
        ? 'python'
        : langRaw === 'js'
        ? 'javascript'
        : langRaw === 'ts'
        ? 'javascript'
        : langRaw || (code.includes('def ') ? 'python' : code.includes('public class') ? 'java' : 'javascript');
    return { language: lang, code };
  }

  // Inline code detection if student pasted code directly
  if (/\bdef\s+\w+\s*\(/.test(message) || (message.includes('import ') && message.includes(':'))) {
    return { language: 'python', code: message };
  }
  if (/\bfunction\s+\w+\s*\(|\bconst\s+\w+\s*=\s*\(/.test(message) && message.includes('{')) {
    return { language: 'javascript', code: message };
  }
  if (/\b#include\s*</.test(message) || /\bint\s+main\s*\(/.test(message)) {
    return { language: 'cpp', code: message };
  }
  if (/\bpublic\s+class\b|\bSystem\.out\.println/.test(message)) {
    return { language: 'java', code: message };
  }
  return null;
}

async function execAndTrackTool(
  toolName: string,
  args: Record<string, any>,
  params: LocalTutorGenerationParams,
  toolExecutions: ToolExecutionRecord[]
): Promise<ToolExecutionRecord> {
  params.onToolStart?.(toolName);
  const rec = await agentToolsService.executeTool(toolName, args, params.toolCtx);
  toolExecutions.push(rec);
  params.onToolDone?.(rec);
  return rec;
}

/**
 * Solve structured arithmetic, algebra/calculus (SymPy), and aptitude word problems
 * using verified backend tools (calculate_expression).
 */
export async function trySolveMathProblem(
  message: string,
  params: LocalTutorGenerationParams,
  toolExecutions: ToolExecutionRecord[]
): Promise<MathWordSolution | null> {
  const m = message.trim();

  // 1. Train crossing pole + platform pattern:
  // e.g. "train 240m long passes a pole in 16s. How long to cross a 420m platform?"
  const trainMatch = m.match(
    /train.*?(\d+(?:\.\d+)?)\s*(?:m|meter|metre)s?.*?(?:pole|post|man).*?(\d+(?:\.\d+)?)\s*(?:s|sec|second)s?.*?(?:platform|bridge|tunnel).*?(\d+(?:\.\d+)?)\s*(?:m|meter|metre)s?/i
  );
  if (trainMatch) {
    const trainLen = Number(trainMatch[1]);
    const poleTime = Number(trainMatch[2]);
    const platformLen = Number(trainMatch[3]);
    if (poleTime > 0) {
      const speedRec = await execAndTrackTool(
        'calculate_expression',
        { expression: `${trainLen} / ${poleTime}` },
        params,
        toolExecutions
      );
      const timeRec = await execAndTrackTool(
        'calculate_expression',
        { expression: `(${trainLen} + ${platformLen}) / (${trainLen} / ${poleTime})` },
        params,
        toolExecutions
      );
      const kmhRec = await execAndTrackTool(
        'calculate_expression',
        { expression: `(${trainLen} / ${poleTime}) * 18 / 5` },
        params,
        toolExecutions
      );

      if (speedRec.success && timeRec.success) {
        return {
          matched: true,
          title: 'Train Speed & Platform Crossing Problem',
          expressionSummary: `Time = (${trainLen} + ${platformLen}) / (${trainLen} / ${poleTime})`,
          steps: [
            `**Identify Given Values:** Train length $L_{\\text{train}} = ${trainLen}\\text{ m}$, pole crossing time $t_{\\text{pole}} = ${poleTime}\\text{ s}$, platform length $L_{\\text{platform}} = ${platformLen}\\text{ m}$.`,
            `**Find Train Speed:** Passing a negligible-width pole covers only the train's own length: $$\\text{Speed} = \\frac{${trainLen}}{${poleTime}} = ${speedRec.data.result}\\text{ m/s}$$ (which equals $${kmhRec.data?.result || ''}\\text{ km/h}$).`,
            `**Total Distance to Cross Platform:** The train must cover both its own length and the platform: $$D_{\\text{total}} = ${trainLen} + ${platformLen} = ${trainLen + platformLen}\\text{ m}$$`,
            `**Compute Crossing Time:** $$T = \\frac{D_{\\text{total}}}{\\text{Speed}} = \\frac{${trainLen + platformLen}}{${speedRec.data.result}} = ${timeRec.data.result}\\text{ seconds}$$`,
          ],
          finalAnswer: `${timeRec.data.result} seconds`,
          shortcut: `Ratio Shortcut: Time scales proportionally with total distance: $${poleTime} \\times \\frac{${trainLen} + ${platformLen}}{${trainLen}} = ${timeRec.data.result}\\text{ s}$.`,
        };
      }
    }
  }

  // 2. Remaining quantity after percentage sold/spent: e.g. "sells 40% ... still has 420"
  const remPctMatch = m.match(/(?:sells?|sold|spends?|spent|loses?|lost)\s+(\d+(?:\.\d+)?)\s*%.*?(?:still has|left with|remaining|left)\s+(\d+(?:\.\d+)?)/i);
  if (remPctMatch) {
    const pct = Number(remPctMatch[1]);
    const rem = Number(remPctMatch[2]);
    if (pct > 0 && pct < 100) {
      const calc = await execAndTrackTool(
        'calculate_expression',
        { expression: `${rem} / (1 - ${pct} / 100)` },
        params,
        toolExecutions
      );
      if (calc.success) {
        return {
          matched: true,
          title: 'Reverse Percentage (Original Value) Problem',
          expressionSummary: `${rem} / (1 - ${pct}/100)`,
          steps: [
            `**Find Remaining Percentage:** Since $${pct}\\%$ is used/sold, remaining fraction is $$100\\% - ${pct}\\% = ${100 - pct}\\%$$`,
            `**Set Up Equation:** $${100 - pct}\\%$ of Original Value $X$ equals $${rem}$: $$\\frac{${100 - pct}}{100} \\times X = ${rem}$$`,
            `**Solve for $X$:** $$X = \\frac{${rem} \\times 100}{${100 - pct}} = ${calc.data.result}$$`,
          ],
          finalAnswer: `${calc.data.result}`,
          shortcut: `Divide remaining amount directly by $(1 - p/100)$: $${rem} / ${(100 - pct) / 100} = ${calc.data.result}$.`,
        };
      }
    }
  }

  // 3. Successive discounts / percentage changes with two numbers
  const succMatch = m.match(
    /(?:successive|two)\s+(discounts?|increases?|decreases?|changes?)\s*(?:of)?\s*(\d+(?:\.\d+)?)\s*%?\s*(?:and|,)\s*(\d+(?:\.\d+)?)\s*%?/i
  );
  if (succMatch) {
    const kind = succMatch[1].toLowerCase();
    const d1 = Number(succMatch[2]);
    const d2 = Number(succMatch[3]);
    const isDiscount = kind.includes('discount') || kind.includes('decrease');
    const expr = isDiscount ? `${d1} + ${d2} - (${d1} * ${d2}) / 100` : `${d1} + ${d2} + (${d1} * ${d2}) / 100`;
    const calc = await execAndTrackTool('calculate_expression', { expression: expr }, params, toolExecutions);
    if (calc.success) {
      return {
        matched: true,
        title: `Successive Percentage ${isDiscount ? 'Discount' : 'Increase'}`,
        expressionSummary: expr,
        steps: [
          `**Identify Rates:** First rate $= ${d1}\\%$, Second rate $= ${d2}\\%$.`,
          `**Apply Successive Change Formula:** $$\\text{Net Effect} = ${isDiscount ? `d_1 + d_2 - \\frac{d_1 d_2}{100}` : `a + b + \\frac{ab}{100}`}$$`,
          `**Compute:** $$${d1} + ${d2} ${isDiscount ? '-' : '+'} \\frac{${d1} \\times ${d2}}{100} = ${calc.data.result}\\%$$`,
        ],
        finalAnswer: `${calc.data.result}%`,
        shortcut: `Start with base $100$: after $${d1}\\%$ and $${d2}\\%$ change you verify the overlap term $\\frac{${d1}\\times${d2}}{100} = ${(d1 * d2) / 100}\\%$ cleanly.`,
      };
    }
  }

  // 4. Direct "X% of Y"
  const pctOfMatch = m.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
  if (pctOfMatch) {
    const pct = Number(pctOfMatch[1]);
    const base = Number(pctOfMatch[2]);
    const calc = await execAndTrackTool(
      'calculate_expression',
      { expression: `(${pct} / 100) * ${base}` },
      params,
      toolExecutions
    );
    if (calc.success) {
      return {
        matched: true,
        title: 'Percentage Value Calculation',
        expressionSummary: `(${pct} / 100) * ${base}`,
        steps: [
          `**Convert Percentage to Fraction:** $${pct}\\% = \\frac{${pct}}{100}$`,
          `**Multiply by Base Value:** $$\\frac{${pct}}{100} \\times ${base} = ${calc.data.result}$$`,
        ],
        finalAnswer: `${calc.data.result}`,
        shortcut: `Find $10\\%$ ($${base / 10}$) and $1\\%$ ($${base / 100}$) mentally and combine!`,
      };
    }
  }

  // 5. Symbolic Algebra / Calculus (SymPy) e.g. "solve x^2 - 5x + 6 = 0", "derivative of x^3 + 2x"
  const solveEqMatch = m.match(/\bsolve(?:\s+for\s+x)?\s*:?\s*([a-zA-Z0-9\s+\-*/^().]+=[^?\n]+)/i);
  if (solveEqMatch) {
    const eq = solveEqMatch[1].trim();
    const calc = await execAndTrackTool(
      'calculate_expression',
      { expression: `solve: ${eq}` },
      params,
      toolExecutions
    );
    if (calc.success) {
      return {
        matched: true,
        title: 'Symbolic Equation Solver',
        expressionSummary: `solve(${eq})`,
        steps: [
          `**Equation:** $${eq}$`,
          `**Symbolic Isolation / Factorization:** Solved for $x$ using exact symbolic computation.`,
          `**Result:** $$x = ${calc.data.latex || calc.data.result}$$`,
        ],
        finalAnswer: `${calc.data.result}`,
      };
    }
  }

  const diffMatch = m.match(/\b(?:derivative|differentiate|d\/dx)\s*(?:of)?\s*:?\s*([a-zA-Z0-9\s+\-*/^().]+)/i);
  if (diffMatch) {
    const expr = diffMatch[1].trim().replace(/[?.]$/, '');
    const calc = await execAndTrackTool(
      'calculate_expression',
      { expression: `diff: ${expr}` },
      params,
      toolExecutions
    );
    if (calc.success) {
      return {
        matched: true,
        title: 'Symbolic Differentiation',
        expressionSummary: `d/dx (${expr})`,
        steps: [
          `**Expression:** $f(x) = ${expr}$`,
          `**Differentiate with respect to $x$:** Apply power/chain/product rules symbolically.`,
          `**Derivative:** $$f'(x) = ${calc.data.latex || calc.data.result}$$`,
        ],
        finalAnswer: `${calc.data.result}`,
      };
    }
  }

  const intMatch = m.match(/\b(?:integral|integrate)\s*(?:of)?\s*:?\s*([a-zA-Z0-9\s+\-*/^().]+)/i);
  if (intMatch) {
    const expr = intMatch[1].trim().replace(/[?.]$/, '');
    const calc = await execAndTrackTool(
      'calculate_expression',
      { expression: `integrate: ${expr}` },
      params,
      toolExecutions
    );
    if (calc.success) {
      return {
        matched: true,
        title: 'Symbolic Integration',
        expressionSummary: `∫ (${expr}) dx`,
        steps: [
          `**Integrand:** $${expr}$`,
          `**Symbolic Antiderivative:** $$\\int (${expr})\\,dx = ${calc.data.latex || calc.data.result}$$`,
        ],
        finalAnswer: `${calc.data.result}`,
      };
    }
  }

  // 6. Direct arithmetic expression: e.g. "Evaluate 420 / 0.60" or "calculate sqrt(6^2 + 8^2)"
  const cleanedExpr = m
    .replace(/^(?:calculate|compute|evaluate|solve|what is|find)\s*:?\s*/i, '')
    .replace(/\?+$/, '')
    .trim();

  if (
    cleanedExpr.length > 0 &&
    cleanedExpr.length <= 120 &&
    /^[0-9+\-*/^().\s,a-zA-Z]+$/.test(cleanedExpr) &&
    /[0-9]/.test(cleanedExpr) &&
    (/[+\-*/^]/.test(cleanedExpr) || /\bsqrt|sin|cos|tan|log|factorial/i.test(cleanedExpr))
  ) {
    const calc = await execAndTrackTool(
      'calculate_expression',
      { expression: cleanedExpr },
      params,
      toolExecutions
    );
    if (calc.success) {
      return {
        matched: true,
        title: 'Verified Mathematical Computation',
        expressionSummary: cleanedExpr,
        steps: [
          `**Expression Parsed:** \`${cleanedExpr}\``,
          `**Exact Evaluation (${calc.data.engine || 'mathjs'}):** $$${cleanedExpr} = ${calc.data.result}$$`,
        ],
        finalAnswer: `${calc.data.result}`,
      };
    }
  }

  return null;
}

export function matchBuiltinModule(message: string, pageContext?: PageContextPayload): BuiltinConceptModule | null {
  const haystack = `${message} ${pageContext?.topic || ''} ${pageContext?.subtopic || ''}`.toLowerCase();
  let best: BuiltinConceptModule | null = null;
  let bestScore = 0;

  for (const mod of BUILTIN_CONCEPT_MODULES) {
    let score = 0;
    for (const kw of mod.keywords) {
      if (haystack.includes(kw)) {
        score += kw.includes(' ') ? 3 : 1.5;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = mod;
    }
  }
  return bestScore >= 1.5 ? best : null;
}

export function formatModuleResponse(mod: BuiltinConceptModule, mode: TeachingMode): string {
  if (mode === 'HINT') {
    return [
      `### Hint Mode — ${mod.title}`,
      mod.formulaLatex ? `**Key Relationship to Remember:**\n$$${mod.formulaLatex}$$` : `**Core Idea:** ${mod.summary}`,
      mod.shortcut ? `**Starting Clue:** ${mod.shortcut}` : '',
      `\n*Try applying this clue first — share your attempt or switch to **Step-by-Step** if you want the full walkthrough!*`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  if (mode === 'SHORTCUT') {
    return [
      `### Fast Shortcut — ${mod.title}`,
      mod.shortcut ? `> **Exam Shortcut:** ${mod.shortcut}` : `**Core Idea:** ${mod.summary}`,
      mod.formulaLatex ? `$$${mod.formulaLatex}$$` : '',
      mod.codeSnippet
        ? `\`\`\`${mod.codeSnippet.language}\n${mod.codeSnippet.code}\n\`\`\`\n**Complexity:** ${mod.codeSnippet.complexity}`
        : '',
      mod.commonMistakes.length > 0 ? `**Avoid This Trap:** ${mod.commonMistakes[0]}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  if (mode === 'REVISION') {
    return [
      `### Quick Revision Sheet — ${mod.title}`,
      `- **Summary:** ${mod.summary}`,
      mod.formulaLatex ? `- **Formula:** $${mod.formulaLatex}$` : '',
      mod.shortcut ? `- **High-Yield Tip:** ${mod.shortcut}` : '',
      mod.commonMistakes.length > 0
        ? `**Common Mistakes to Watch:**\n${mod.commonMistakes.map((c) => `- ${c}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  if (mode === 'INTERVIEW') {
    return [
      `### Interview Mentor Guide — ${mod.title}`,
      `**What Interviewers Look For:** Clarity on core trade-offs, edge cases, and clean complexity analysis.`,
      mod.explanationMarkdown,
      mod.codeSnippet
        ? `\`\`\`${mod.codeSnippet.language}\n${mod.codeSnippet.code}\n\`\`\`\n**Complexity Analysis:** ${mod.codeSnippet.complexity}`
        : '',
      `**Likely Follow-up Question:** *How would your approach change if constraints grew 100x or inputs contained duplicates/edge cases?*`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  if (mode === 'STEP_BY_STEP') {
    return [
      `### Step-by-Step Guide — ${mod.title}`,
      mod.formulaLatex ? `$$${mod.formulaLatex}$$` : '',
      mod.stepByStepMarkdown,
      mod.codeSnippet
        ? `\`\`\`${mod.codeSnippet.language}\n${mod.codeSnippet.code}\n\`\`\`\n**Complexity:** ${mod.codeSnippet.complexity}`
        : '',
      mod.commonMistakes.length > 0
        ? `**Common Mistakes:**\n${mod.commonMistakes.map((c) => `- ${c}`).join('\n')}`
        : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  // Default EXPLAIN / DEBUG
  return [
    mod.explanationMarkdown,
    mod.stepByStepMarkdown,
    mod.codeSnippet
      ? `\`\`\`${mod.codeSnippet.language}\n${mod.codeSnippet.code}\n\`\`\`\n**Complexity:** ${mod.codeSnippet.complexity}`
      : '',
    mod.shortcut ? `> **Quick Exam Tip:** ${mod.shortcut}` : '',
    mod.commonMistakes.length > 0
      ? `**Common Mistakes to Avoid:**\n${mod.commonMistakes.map((c) => `- ${c}`).join('\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function formatFormulaBlock(formula?: string | null, label = 'Core Formula'): string {
  const f = (formula || '').trim();
  if (!f) return '';
  const looksLikeLatexMath =
    f.length <= 95 &&
    !/\.\s+[A-Za-z]{2,}/.test(f) &&
    !/^(ed|in|to|of|by)\s+/i.test(f) &&
    (f.includes('\\') || /^[A-Za-z0-9\s=+\-*/^()_%.,|[\]×÷–-]+$/.test(f));
  return looksLikeLatexMath ? `**${label}:**\n$$${f}$$` : `> **${label}:** ${f}`;
}

export function formatRagSynthesis(
  query: string,
  ragHits: SearchResultItem[],
  mode: TeachingMode,
  pageContext?: PageContextPayload
): string {
  // Prefer substantive content chunks over bare header lines
  const substantiveHits = ragHits.filter((h) => cleanSnippetText(h.content).replace(/^#+\s+.*$/gm, '').trim().length >= 35);
  const chosenHits = substantiveHits.length > 0 ? substantiveHits : ragHits;
  const primary = chosenHits[0];
  const secondary = chosenHits.slice(1, 3);
  const combinedBullets: string[] = [];

  for (const hit of chosenHits.slice(0, 3)) {
    const excerpt = extractQueryFocusedExcerpt(query, hit.content, 980);
    const titleLabel = hit.topic && hit.topic !== hit.title ? `${hit.title} — ${hit.topic}` : hit.title;
    const sourceBadge = hit.sourceDocument && hit.sourceDocument !== hit.title ? ` _(${hit.sourceDocument})_` : '';
    combinedBullets.push(`#### ${titleLabel}${sourceBadge}\n${excerpt}`);
  }

  const header =
    mode === 'SHORTCUT'
      ? `### Exam Shortcuts & Tricks (${primary.topic || primary.category})`
      : mode === 'REVISION'
      ? `### High-Yield Revision Summary (${primary.topic || primary.category})`
      : mode === 'STEP_BY_STEP'
      ? `### Step-by-Step Walkthrough (${primary.topic || primary.category})`
      : mode === 'HINT'
      ? `### Hint Mode — Key Formula & Starting Direction`
      : `### ${primary.topic || primary.title}`;

  if (mode === 'HINT') {
    const formulaLine = formatFormulaBlock(primary.formula, 'Relevant Formula');
    const firstHint = extractQueryFocusedExcerpt(query, primary.content, 360);
    return [
      header,
      formulaLine,
      `**First Clue (${primary.sourceDocument || primary.title}):**\n${firstHint}`,
      `*Try working out the next step using this relationship, and let me know your intermediate value!*`,
    ]
      .filter(Boolean)
      .join('\n\n');
  }

  return [
    header,
    formatFormulaBlock(primary.formula, 'Core Formula'),
    ...combinedBullets,
    secondary.length > 0
      ? `\n**Related Textbook / Curriculum Sources:** ${secondary.map((s) => s.topic || s.title).join(', ')}.`
      : '',
    pageContext?.topic ? `*Context matched to your current lesson: **${pageContext.topic}**. Switch modes above for **Shortcut**, **Step-by-Step**, or **Practice**!*` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

/**
 * Combine a built-in curated concept guide with matched textbook RAG excerpts so answers
 * stay crisp while incorporating exact rules, formulas, and examples from our books.
 */
export function combineBuiltinWithBookRag(
  query: string,
  builtinMod: BuiltinConceptModule,
  ragHits: SearchResultItem[],
  mode: TeachingMode,
  pageContext?: PageContextPayload
): string {
  const baseMd = formatModuleResponse(builtinMod, mode);
  if (mode === 'HINT' || !ragHits || ragHits.length === 0) return baseMd;

  const extraHits = ragHits.filter((h) => {
    const t = `${h.title} ${h.sourceDocument}`.toLowerCase();
    return t.includes('book reference') || t.includes('aggarwal') || t.includes('bakshi') || h.score >= 0.34;
  });
  if (extraHits.length === 0) return baseMd;

  // Prefer textbook RAG directly when a book chapter title specifically matches a query topic not in the generic module title
  const topTitleLow = `${extraHits[0].title} ${extraHits[0].topic || ''}`.toLowerCase();
  const modTitleLow = builtinMod.title.toLowerCase();
  const queryTopicTokens = (query.toLowerCase().match(/[a-z]{4,}/g) || []).filter(
    (t) => !EXCERPT_STOPWORDS.has(t) && !['english', 'grammar', 'quant', 'aptitude', 'reasoning', 'aggarwal', 'bakshi'].includes(t)
  );
  const topBookMoreSpecific = queryTopicTokens.some((tok) => topTitleLow.includes(tok) && !modTitleLow.includes(tok));
  if (topBookMoreSpecific) {
    return formatRagSynthesis(query, extraHits, mode, pageContext);
  }

  const bookExcerpts = extraHits.slice(0, 2).map((h) => {
    const excerpt = extractQueryFocusedExcerpt(query, h.content, 720);
    return `#### ${h.title}${h.topic && h.topic !== h.title ? ` — ${h.topic}` : ''}\n${excerpt}`;
  });

  return [
    baseMd,
    `### Textbook & Reference Excerpts\n${bookExcerpts.join('\n\n')}`,
  ].join('\n\n');
}

export class LocalAiEngine {
  /**
   * Generates a real, tool-grounded, RAG-cited response without needing any external API key.
   */
  public async generateTurn(params: LocalTutorGenerationParams): Promise<{
    content: string;
    toolExecutions: ToolExecutionRecord[];
  }> {
    const toolExecutions: ToolExecutionRecord[] = [];
    const { message, mode, intent, pageContext, ragHits, attachments } = params;

    // 1. PRACTICE or TEST_ME mode -> load real verified MCQs from database & render interactive cards
    if (mode === 'PRACTICE' || mode === 'TEST_ME') {
      const catHint =
        pageContext?.category?.toUpperCase().includes('LOGICAL') || /logical|syllogism|blood|coding-decoding|direction/i.test(message)
          ? 'LOGICAL'
          : pageContext?.category?.toUpperCase().includes('VERBAL') || /grammar|verbal/i.test(message)
          ? 'VERBAL'
          : pageContext?.category?.toUpperCase().includes('DATA') || /chart|table|data interpretation/i.test(message)
          ? 'DATA_INTERPRETATION'
          : 'QUANTITATIVE';

      const rec = await execAndTrackTool(
        'generate_practice_questions',
        {
          category: catHint,
          topic: pageContext?.topic || undefined,
          count: mode === 'TEST_ME' ? 1 : 3,
        },
        params,
        toolExecutions
      );

      const qCount = Array.isArray(rec.data) ? rec.data.length : 0;
      if (qCount > 0) {
        const content = [
          `### ${mode === 'TEST_ME' ? 'Quick Diagnostic Mini-Quiz' : 'Guided Practice Questions'}`,
          `I pulled **${qCount} verified CodeAssess practice question${qCount > 1 ? 's' : ''}**${
            pageContext?.topic ? ` tailored to **${pageContext.topic}**` : ''
          }. Select an option below for instant answer verification, step-by-step explanation, and exam shortcuts!`,
        ].join('\n\n');
        return { content, toolExecutions };
      }
    }

    // 2. Uploaded Document or Screenshot OCR Analysis
    if (attachments.length > 0 || intent.intent === 'UPLOADED_DOCUMENT') {
      const extractedBlocks: string[] = [];
      for (const att of attachments) {
        if (att.extractedText && att.extractedText.trim().length > 0) {
          extractedBlocks.push(
            `#### ${att.fileName} (${att.pageCount} pg)\n${cleanSnippetText(att.extractedText).slice(0, 1800)}`
          );
        } else {
          extractedBlocks.push(
            `#### ${att.fileName}\n*Image/file uploaded (status: ${att.status}). No selectable text was detected — if this is a screenshot without clear print text, paste the question text directly so I can solve it step-by-step.*`
          );
        }
      }

      if (extractedBlocks.length === 0) {
        const docRec = await execAndTrackTool(
          'retrieve_uploaded_document',
          { query: message, topK: 4 },
          params,
          toolExecutions
        );
        const hits = Array.isArray(docRec.data) ? docRec.data : [];
        if (hits.length > 0) {
          const content = [
            `### Document-Grounded Answer`,
            `Here are the most relevant excerpts from your uploaded study material:`,
            ...hits.map(
              (h: any, idx: number) =>
                `**[Excerpt ${idx + 1} · ${h.fileName}${h.pageNumber ? ` (Page ${h.pageNumber})` : ''}]**\n${cleanSnippetText(h.content)}`
            ),
          ].join('\n\n');
          return { content, toolExecutions };
        }
      } else {
        // Also check if the extracted text itself contains a solvable math/code problem
        const rawCombined = attachments.map((a) => a.extractedText || '').join('\n');
        const mathInAttachment = await trySolveMathProblem(rawCombined, params, toolExecutions);
        const content = [
          `### Uploaded Material Analysis`,
          ...extractedBlocks,
          mathInAttachment
            ? `\n### Auto-Solved Problem from Your Upload (${mathInAttachment.title})\n${mathInAttachment.steps.join('\n\n')}\n\n**Verified Answer:** \`${mathInAttachment.finalAnswer}\``
            : '\n*Ask any specific question about the extracted lines above, or ask for a revision summary!*',
        ].join('\n\n');
        return { content, toolExecutions };
      }
    }

    // 3. Student Progress / Weak Topics / Adaptive Recommendations / Study Plan
    if (intent.intent === 'STUDENT_PROGRESS' || intent.intent === 'STUDY_PLAN') {
      const wantsPlan = intent.intent === 'STUDY_PLAN' || /\bstudy plan|schedule|roadmap|days?\b/i.test(message);
      const progRec = await execAndTrackTool('get_student_progress', {}, params, toolExecutions);
      const weakRec = await execAndTrackTool('get_weak_topics', {}, params, toolExecutions);

      const metrics = progRec.data?.metrics || {};
      const weakList: any[] = Array.isArray(weakRec.data) ? weakRec.data : [];

      const parts: string[] = [
        `### Personalized CodeAssess Performance & Learning Report`,
        `- **Assessments Completed:** ${metrics.assessmentsCompleted ?? 0} (Average Score: **${metrics.avgAssessmentPercentage ?? 0}%**)`,
        `- **Aptitude Accuracy:** **${metrics.aptitudeAccuracy ?? 0}%** across ${metrics.aptitudeAttempts ?? 0} practice attempts`,
        `- **Coding Arena:** **${metrics.codingAccepted ?? 0} / ${metrics.codingSubmissions ?? 0}** accepted submissions`,
        `- **Saved Study Assets:** ${metrics.savedNotesCount ?? 0} notes • ${metrics.bookmarksCount ?? 0} bookmarks`,
      ];

      if (weakList.length > 0) {
        parts.push(
          `#### Priority Focus Areas (Constructive Feedback)\n` +
            weakList
              .slice(0, 4)
              .map(
                (w) =>
                  `- **${w.topic}** (${w.category} · ${w.accuracy}% accuracy): ${w.constructiveMessage}`
              )
              .join('\n')
        );
      } else {
        parts.push(
          `#### Focus Recommendation\nYou do not have recorded weak areas yet! Completing a quick 10-question Aptitude diagnostic or Coding Arena warm-up will calibrate your adaptive roadmap.`
        );
      }

      if (wantsPlan) {
        const dayMatch = message.match(/(\d+)\s*[-\s]?day/i);
        const days = dayMatch ? Math.min(30, Math.max(3, Number(dayMatch[1]))) : 7;
        const planRec = await execAndTrackTool(
          'create_study_plan',
          { days },
          params,
          toolExecutions
        );
        const schedule: any[] = planRec.data?.schedule || [];
        if (schedule.length > 0) {
          parts.push(
            `#### Your ${days}-Day Focused Study Schedule (${planRec.data.dailyMinutes} mins/day)\n` +
              `| Day | Focus Topic | Concept | Practice | Review |\n` +
              `| --- | --- | --- | --- | --- |\n` +
              schedule
                .map(
                  (d) =>
                    `| Day ${d.day} | ${d.focusTopic} | ${d.conceptMinutes}m | ${d.practiceMinutes}m | ${d.reviewMinutes}m |`
                )
                .join('\n')
          );
        }
      } else {
        const nextRec = await execAndTrackTool('recommend_next_topic', {}, params, toolExecutions);
        const recs: any[] = Array.isArray(nextRec.data) ? nextRec.data : [];
        if (recs.length > 0) {
          parts.push(
            `#### Recommended Next Steps\n` +
              recs
                .slice(0, 3)
                .map((r, i) => `${i + 1}. **${r.topic}** (*${r.suggestedDifficulty}*): ${r.recommendedAction}`)
                .join('\n')
          );
        }
      }

      return { content: parts.join('\n\n'), toolExecutions };
    }

    // 4. REVISION Mode -> compile revision cheat-sheet tool
    if (mode === 'REVISION' && (pageContext?.topic || message.length < 80)) {
      const topicQuery = pageContext?.topic || message;
      const revRec = await execAndTrackTool(
        'create_revision_summary',
        { topic: topicQuery, category: pageContext?.category },
        params,
        toolExecutions
      );
      const sources: any[] = revRec.data?.retrievedSources || [];
      if (sources.length > 0) {
        const content = [
          `### Quick Revision Cheat-Sheet — ${topicQuery}`,
          ...sources.slice(0, 3).map((s) => `#### ${s.title}${s.topic ? ` (${s.topic})` : ''}\n${s.formula ? `$$${s.formula}$$\n\n` : ''}${cleanSnippetText(s.excerpt)}`),
        ].join('\n\n');
        return { content, toolExecutions };
      }
    }

    // 5. Code Analysis / Debugging if code snippet detected in prompt
    const extractedCode = extractCodeFromMessage(message);
    if (extractedCode) {
      const analysisRec = await execAndTrackTool(
        'analyze_code',
        { language: extractedCode.language, sourceCode: extractedCode.code },
        params,
        toolExecutions
      );
      const st = analysisRec.data?.staticAnalysis;
      const syn = analysisRec.data?.syntaxCheck;
      const matchedModule = matchBuiltinModule(message, pageContext);

      const issues: string[] = st?.potentialIssues || [];
      const content = [
        `### Code Diagnostics & Complexity Review (${extractedCode.language.toUpperCase()})`,
        `- **Lines Analyzed:** ${st?.lineCount || 0}`,
        `- **Estimated Time Complexity:** ${st?.estimatedTimeComplexity || 'Analyzed'}`,
        `- **Recursion Detected:** ${st?.recursionDetected ? 'Yes (verify base case to prevent stack overflow)' : 'No'}`,
        syn ? `- **Python AST Syntax Check:** ${syn.valid ? 'Passed (valid syntax)' : `Syntax error on line ${syn.errorLine || '?'}: ${syn.errorMessage}`}` : '',
        issues.length > 0
          ? `#### Potential Bugs & Warnings\n${issues.map((i) => `- ${i}`).join('\n')}`
          : `#### Static Check\nNo structural syntax or common anti-pattern issues found in this snippet.`,
        matchedModule ? `\n---\n${formatModuleResponse(matchedModule, mode)}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');
      return { content, toolExecutions };
    }

    // 6. Math & Quantitative Word-Problem Solver (uses real verified calculate_expression tool)
    const mathSolution = await trySolveMathProblem(message, params, toolExecutions);
    if (mathSolution && mathSolution.matched) {
      if (mode === 'HINT') {
        const content = [
          `### Hint Mode — ${mathSolution.title}`,
          mathSolution.steps[0],
          mathSolution.shortcut ? `**Nudge:** ${mathSolution.shortcut.replace(/=\s*[\d.%]+/g, '= ...')}` : '',
          `\n*Try computing the value yourself first, then click **Step-by-Step** to verify against our exact solver!*`,
        ]
          .filter(Boolean)
          .join('\n\n');
        return { content, toolExecutions };
      }

      if (mode === 'SHORTCUT' && mathSolution.shortcut) {
        const content = [
          `### Fast Exam Method — ${mathSolution.title}`,
          `> ${mathSolution.shortcut}`,
          `**Verified Final Answer:** **${mathSolution.finalAnswer}**`,
          `\n<details><summary>Standard Verification Steps</summary>\n\n${mathSolution.steps.join('\n\n')}\n\n</details>`,
        ].join('\n\n');
        return { content, toolExecutions };
      }

      const content = [
        `### ${mathSolution.title}`,
        ...mathSolution.steps.map((s, idx) => `${idx + 1}. ${s}`),
        `### Final Verified Answer\n**${mathSolution.finalAnswer}**`,
        mathSolution.shortcut ? `> **Shortcut Trick:** ${mathSolution.shortcut}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');
      return { content, toolExecutions };
    }

    // 7. Company Placement Track / Interview Prep
    if (intent.intent === 'COMPANY_PREP' || intent.intent === 'INTERVIEW_PREP') {
      const compRec = await execAndTrackTool(
        'search_company_preparation',
        { companyQuery: message },
        params,
        toolExecutions
      );
      const hits: any[] = Array.isArray(compRec.data) ? compRec.data : [];
      if (hits.length > 0) {
        const content = [
          `### Placement & Interview Preparation Guide`,
          ...hits.slice(0, 2).map((h) => cleanSnippetText(h.content)),
          `\n**Suggested Next Step:** Focus first on foundational quantitative speed (Percentages, Time & Work, Coding-Decoding) and 1–2 medium array/string coding drills daily.`,
        ].join('\n\n');
        return { content, toolExecutions };
      }
    }

    // 8 & 9. Built-in Concept Module + Textbook / Curriculum RAG Knowledge Base Synthesis
    let activeHits = ragHits;
    if (activeHits.length === 0) {
      const kbRec = await execAndTrackTool(
        'search_knowledge_base',
        {
          query: pageContext?.topic ? `${pageContext.topic} ${message}` : message,
          topK: 4,
        },
        params,
        toolExecutions
      );
      if (Array.isArray(kbRec.data) && kbRec.data.length > 0) {
        activeHits = kbRec.data;
      }
    }

    const builtinMod = matchBuiltinModule(message, pageContext);
    if (builtinMod) {
      return {
        content: combineBuiltinWithBookRag(message, builtinMod, activeHits, mode, pageContext),
        toolExecutions,
      };
    }

    if (activeHits.length > 0) {
      return {
        content: formatRagSynthesis(message, activeHits, mode, pageContext),
        toolExecutions,
      };
    }

    // 10. Clean General Academic Guidance Fallback (honest, structured, helpful, never fake!)
    const fallbackContent = [
      `### CodeAssess Built-in AI Tutor (${mode.replace(/_/g, ' ')})`,
      `I am running in **100% Free Built-in Zero-API-Key Mode** using hybrid RAG search, verified math/SymPy solvers, code diagnostics, and student analytics.`,
      `**How I can help immediately on this question:**`,
      `- **Math & Aptitude Problems:** Include numbers or equations (e.g., *"Solve x^2 - 5x + 6 = 0"*, *"A train 240m passes a pole in 16s..."*, *"20% and 15% successive discount"*) for instant verified step-by-step solutions.`,
      `- **Code Debugging & Complexity:** Paste Python, Java, C++, or JavaScript code to run syntax checks, bug warnings, and Big-O complexity analysis.`,
      `- **Document & Screenshot Q&A:** Click the paperclip icon to attach any lecture PDF, DOCX, TXT, Markdown notes, or image screenshot (offline OCR included on Windows).`,
      `- **Curriculum & Placement Training:** Ask about *Percentages, Syllogisms, Blood Relations, DBMS Normalization, OS Deadlocks, TCP vs UDP, OOP/SOLID, Bayes' Theorem, Two Sum, Binary Search, TCS NQT, Infosys, Wipro,* or *your weak topics*.`,
      `\n*(Optional Tip: If you also want unconstrained open-world LLM prose with zero API key, running local **Ollama** on port 11434 is automatically detected by CodeAssess.)*`,
    ].join('\n\n');

    return { content: fallbackContent, toolExecutions };
  }
}

export const localAiEngine = new LocalAiEngine();
