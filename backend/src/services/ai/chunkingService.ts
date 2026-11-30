import { ParsedPage } from './documentParserService.js';

export type ChunkingStrategy =
  | 'auto'
  | 'heading'
  | 'recursive'
  | 'semantic'
  | 'qa'
  | 'code'
  | 'math';

export interface ChunkingConfig {
  strategy?: ChunkingStrategy;
  maxChunkChars?: number;
  chunkOverlapChars?: number;
  minChunkChars?: number;
}

export interface SemanticChunkInput {
  chunkIndex: number;
  content: string;
  summary: string;
  category: string;
  chapter?: string;
  topic?: string;
  subtopic?: string;
  formula?: string;
  example?: string;
  explanation?: string;
  difficulty: string;
  sourceDocument: string;
  pageNumber?: number;
  keywords: string;
  tokenCount: number;
  metadataJson: string;
}

interface AtomicBlock {
  kind: 'CODE' | 'MATH' | 'QA' | 'TABLE' | 'PROSE';
  text: string;
}

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'for', 'to', 'of', 'in', 'with',
  'by', 'from', 'that', 'this', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had',
  'as', 'it', 'its', 'you', 'your', 'can', 'will', 'may', 'if', 'then', 'when', 'where',
]);

export function estimateTokenCount(text: string): number {
  return Math.max(1, Math.ceil((text || '').length / 4));
}

export function extractKeywords(text: string, extraTerms: (string | undefined)[] = []): string {
  const words = (text + ' ' + extraTerms.filter(Boolean).join(' '))
    .toLowerCase()
    .replace(/[^a-z0-9_+\-#]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const freq = new Map<string, number>();
  for (const w of words) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([word]) => word)
    .join(', ');
}

function extractStructuredFields(sectionText: string) {
  const lines = sectionText.split('\n');
  const formulas: string[] = [];
  const examples: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (/formula|equation|\$\$|\\\[|=/i.test(l) && l.length < 220 && /[=√∑π^/*+\-]/.test(l)) {
      formulas.push(l.replace(/\*\*/g, '').slice(0, 200));
    }
    if (/^(?:\*\*)?(?:example|solved example|problem|question|q\d+\.)/i.test(l)) {
      examples.push(lines.slice(i, Math.min(lines.length, i + 4)).join(' ').slice(0, 320));
    }
  }

  return {
    formula: formulas.slice(0, 3).join(' | ') || undefined,
    example: examples.slice(0, 2).join(' || ') || undefined,
  };
}

function lexicalSimilarity(a: string, b: string): number {
  const toSet = (s: string) =>
    new Set(
      (s || '')
        .toLowerCase()
        .replace(/[^a-z0-9_+\-#\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    );
  const sA = toSet(a);
  const sB = toSet(b);
  if (sA.size === 0 || sB.size === 0) return 0;
  let inter = 0;
  for (const w of sA) {
    if (sB.has(w)) inter += 1;
  }
  return inter / Math.sqrt(sA.size * sB.size);
}

/**
 * Group lines into atomic structural blocks (fenced code, display math, Q&A problems, tables, prose)
 * so formulas, code implementations, and Q&A explanations stay intact.
 */
function segmentIntoAtomicBlocks(sectionText: string, strategy: ChunkingStrategy): AtomicBlock[] {
  const lines = sectionText.split('\n');
  const blocks: AtomicBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // 1. Fenced Code Block (Code-aware protection)
    if (trimmed.startsWith('```') && strategy !== 'recursive') {
      const codeLines = [line];
      i += 1;
      while (i < lines.length) {
        codeLines.push(lines[i]);
        if (lines[i].trim().startsWith('```')) {
          i += 1;
          break;
        }
        i += 1;
      }
      blocks.push({ kind: 'CODE', text: codeLines.join('\n').trim() });
      continue;
    }

    // 2. Display Math Block $$...$$ or \[...\] (Mathematical-content protection)
    if (
      (trimmed.startsWith('$$') || trimmed.startsWith('\\[')) &&
      strategy !== 'recursive'
    ) {
      const endMarker = trimmed.startsWith('$$') ? '$$' : '\\]';
      const mathLines = [line];
      const closedOnSameLine =
        trimmed.length > endMarker.length && trimmed.endsWith(endMarker);
      i += 1;
      if (!closedOnSameLine) {
        while (i < lines.length) {
          mathLines.push(lines[i]);
          if (lines[i].trim().endsWith(endMarker)) {
            i += 1;
            break;
          }
          i += 1;
        }
      }
      blocks.push({ kind: 'MATH', text: mathLines.join('\n').trim() });
      continue;
    }

    // 3. Question + Options + Answer/Explanation atomic Q&A unit
    if (
      (strategy === 'auto' || strategy === 'qa') &&
      /^(?:\*\*)?(?:Q\d+[.:)]|Question\s*\d*[.:)]|Problem\s*\d*[.:)]|Solved Example\s*\d*[.:)])/i.test(trimmed)
    ) {
      const qaLines = [line];
      i += 1;
      while (i < lines.length) {
        const nextTrim = lines[i].trim();
        // Stop only when the NEXT numbered question/heading starts after non-empty lines
        if (
          /^#{1,4}\s+/.test(nextTrim) ||
          (/^(?:\*\*)?(?:Q\d+[.:)]|Question\s*\d*[.:)]|Problem\s*\d*[.:)]|Solved Example\s*\d*[.:)])/i.test(nextTrim) &&
            qaLines.length >= 2)
        ) {
          break;
        }
        qaLines.push(lines[i]);
        i += 1;
      }
      blocks.push({ kind: 'QA', text: qaLines.join('\n').trim() });
      continue;
    }

    // 4. Markdown Table block
    if (trimmed.startsWith('|') && trimmed.includes('|', 1)) {
      const tableLines = [line];
      i += 1;
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i]);
        i += 1;
      }
      blocks.push({ kind: 'TABLE', text: tableLines.join('\n').trim() });
      continue;
    }

    // 5. Prose paragraph until blank line or special block boundary
    const proseLines = [line];
    i += 1;
    while (i < lines.length) {
      const nextTrim = lines[i].trim();
      if (!nextTrim) {
        i += 1;
        break;
      }
      if (
        nextTrim.startsWith('```') ||
        nextTrim.startsWith('$$') ||
        nextTrim.startsWith('\\[') ||
        nextTrim.startsWith('|') ||
        ((strategy === 'auto' || strategy === 'qa') &&
          /^(?:\*\*)?(?:Q\d+[.:)]|Question\s*\d*[.:)]|Problem\s*\d*[.:)])/i.test(nextTrim))
      ) {
        break;
      }
      proseLines.push(lines[i]);
      i += 1;
    }
    blocks.push({ kind: 'PROSE', text: proseLines.join('\n').trim() });
  }

  return blocks.filter((b) => b.text.length > 0);
}

/**
 * Hierarchical recursive splitter along paragraphs, lines, sentences, and word boundaries
 * with configurable overlap.
 */
export function recursiveSplitText(
  text: string,
  maxChunkChars: number,
  chunkOverlapChars: number
): string[] {
  const clean = (text || '').trim();
  if (!clean) return [];
  if (clean.length <= maxChunkChars) return [clean];

  const separators = ['\n\n', '\n', '. ', '; ', ' '];
  let chosenSep = ' ';
  for (const sep of separators) {
    if (clean.includes(sep)) {
      chosenSep = sep;
      break;
    }
  }

  const parts = clean.split(chosenSep);
  const result: string[] = [];
  let current = '';

  for (const part of parts) {
    const candidate = current ? `${current}${chosenSep}${part}` : part;
    if (candidate.length <= maxChunkChars) {
      current = candidate;
    } else {
      if (current.trim()) {
        result.push(current.trim());
        const overlap =
          chunkOverlapChars > 0
            ? current.slice(Math.max(0, current.length - chunkOverlapChars)).trim()
            : '';
        current = overlap ? `${overlap}${chosenSep}${part}` : part;
      } else {
        // Hard slice very long unbroken token/line
        result.push(part.slice(0, maxChunkChars).trim());
        current = part.slice(Math.max(0, maxChunkChars - chunkOverlapChars)).trim();
      }
    }
  }
  if (current.trim()) {
    result.push(current.trim());
  }
  return result;
}

/**
 * Pack atomic blocks according to strategy, configurable size, and overlap while
 * avoiding breaks inside formulas, code fences, or complete Q&A items.
 */
function packBlocksWithStrategy(
  rawSection: string,
  strategy: ChunkingStrategy,
  maxChunkChars: number,
  chunkOverlapChars: number
): { chunks: string[]; blockKinds: string[][] } {
  if (strategy === 'recursive') {
    const split = recursiveSplitText(rawSection, maxChunkChars, chunkOverlapChars);
    return {
      chunks: split,
      blockKinds: split.map(() => ['RECURSIVE']),
    };
  }

  const blocks = segmentIntoAtomicBlocks(rawSection, strategy);
  if (blocks.length === 0) return { chunks: [], blockKinds: [] };

  const outChunks: string[] = [];
  const outKinds: string[][] = [];

  let currentBlocks: AtomicBlock[] = [];
  let currentLen = 0;

  const commitCurrent = () => {
    if (currentBlocks.length === 0) return;
    const text = currentBlocks.map((b) => b.text).join('\n\n').trim();
    if (text) {
      outChunks.push(text);
      outKinds.push(Array.from(new Set(currentBlocks.map((b) => b.kind))));
    }
    currentBlocks = [];
    currentLen = 0;
  };

  for (let idx = 0; idx < blocks.length; idx++) {
    const blk = blocks[idx];
    const isAtomicProtected = blk.kind === 'CODE' || blk.kind === 'MATH' || blk.kind === 'QA' || blk.kind === 'TABLE';

    // Handle an atomic block slightly above maxChunkChars without shattering formulas/code/Q&A
    if (isAtomicProtected && blk.text.length > maxChunkChars && blk.text.length <= maxChunkChars * 1.65) {
      commitCurrent();
      outChunks.push(blk.text);
      outKinds.push([blk.kind]);
      continue;
    }

    // Handle genuinely oversized block (e.g., giant multi-KB text or code listing) cleanly
    if (blk.text.length > maxChunkChars * 1.65) {
      commitCurrent();
      const subParts = recursiveSplitText(blk.text, maxChunkChars, chunkOverlapChars);
      for (const sp of subParts) {
        outChunks.push(sp);
        outKinds.push([blk.kind]);
      }
      continue;
    }

    // Semantic boundary cut when topic similarity drops sharply
    if (
      strategy === 'semantic' &&
      currentBlocks.length > 0 &&
      currentLen >= Math.floor(maxChunkChars * 0.45)
    ) {
      const prevText = currentBlocks[currentBlocks.length - 1].text;
      if (lexicalSimilarity(prevText, blk.text) < 0.14) {
        commitCurrent();
      }
    }

    const projectedLen = currentLen + (currentBlocks.length > 0 ? 2 : 0) + blk.text.length;
    if (projectedLen > maxChunkChars && currentBlocks.length > 0) {
      const lastProse =
        chunkOverlapChars > 0 && currentBlocks[currentBlocks.length - 1].kind === 'PROSE'
          ? currentBlocks[currentBlocks.length - 1].text.slice(-chunkOverlapChars).trim()
          : '';
      commitCurrent();
      if (lastProse && lastProse.length >= 25 && !isAtomicProtected) {
        currentBlocks.push({ kind: 'PROSE', text: lastProse });
        currentLen = lastProse.length;
      }
    }

    currentBlocks.push(blk);
    currentLen += (currentBlocks.length > 1 ? 2 : 0) + blk.text.length;
  }

  commitCurrent();
  return { chunks: outChunks, blockKinds: outKinds };
}

/**
 * Structure-aware multi-strategy chunker preserving Document -> Unit -> Chapter -> Section -> Topic -> Subtopic
 * hierarchy, protecting mathematical formulas, code blocks, and Q&A pairs.
 */
export function buildSemanticChunks(params: {
  pages: ParsedPage[];
  category: string;
  defaultChapter?: string;
  defaultTopic?: string;
  difficulty?: string;
  sourceDocument: string;
  maxChunkChars?: number;
  chunkOverlapChars?: number;
  strategy?: ChunkingStrategy;
  sourceIdentifier?: string;
  contentType?: string;
}): SemanticChunkInput[] {
  const {
    pages,
    category,
    defaultChapter,
    defaultTopic,
    difficulty = 'Intermediate',
    sourceDocument,
    maxChunkChars = 1650,
    chunkOverlapChars = 180,
    strategy = 'auto',
    sourceIdentifier,
    contentType,
  } = params;

  const chunks: SemanticChunkInput[] = [];
  let globalIndex = 0;
  let activeUnit: string | undefined;
  let activeChapter = defaultChapter || sourceDocument;
  let activeSection: string | undefined;
  let activeTopic = defaultTopic || sourceDocument;
  let activeSubtopic: string | undefined;

  for (const page of pages) {
    const rawText = (page.text || '').trim();
    if (!rawText) continue;

    const lines = rawText.split('\n');
    let bufferLines: string[] = [];
    let insideFence = false;

    const flushBuffer = () => {
      const rawSection = bufferLines.join('\n').trim();
      bufferLines = [];
      if (rawSection.length < 25) return;

      const packed = packBlocksWithStrategy(rawSection, strategy, maxChunkChars, chunkOverlapChars);

      for (let sIdx = 0; sIdx < packed.chunks.length; sIdx++) {
        const seg = packed.chunks[sIdx];
        const kinds = packed.blockKinds[sIdx] || [];
        const extracted = extractStructuredFields(seg);
        const firstLine = seg.split('\n')[0].replace(/[#*`]/g, '').trim();
        const summary = `${activeTopic}${activeSubtopic ? ` — ${activeSubtopic}` : ''}: ${firstLine.slice(0, 140)}`;

        chunks.push({
          chunkIndex: globalIndex++,
          content: seg,
          summary,
          category,
          chapter: activeChapter,
          topic: activeTopic,
          subtopic: activeSubtopic || activeSection,
          formula: extracted.formula,
          example: extracted.example,
          explanation: seg.slice(0, 400),
          difficulty,
          sourceDocument,
          pageNumber: page.pageNumber,
          keywords: extractKeywords(seg, [
            category,
            activeUnit,
            activeChapter,
            activeSection,
            activeTopic,
            activeSubtopic,
          ]),
          tokenCount: estimateTokenCount(seg),
          metadataJson: JSON.stringify({
            category,
            unit: activeUnit,
            chapter: activeChapter,
            section: activeSection,
            topic: activeTopic,
            subtopic: activeSubtopic,
            difficulty,
            sourceDocument,
            sourceIdentifier: sourceIdentifier || sourceDocument,
            contentType: contentType || 'TEXT',
            pageNumber: page.pageNumber,
            strategy,
            blockTypes: kinds,
            hasFormula: Boolean(extracted.formula) || kinds.includes('MATH'),
            hasCode: kinds.includes('CODE'),
            hasQA: kinds.includes('QA'),
            hasExample: Boolean(extracted.example),
          }),
        });
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('```')) {
        insideFence = !insideFence;
        bufferLines.push(line);
        continue;
      }

      // Never treat Markdown "# comment" inside fenced Python/Bash code as a chapter heading!
      if (insideFence || strategy === 'recursive') {
        bufferLines.push(line);
        continue;
      }

      const unitMatch = trimmed.match(/^Unit\s+[A-Za-z0-9]+[:.\-\s]+(.+)$/i);
      const h1Match = trimmed.match(/^#\s+(.+)$/);
      const chMatch = trimmed.match(/^Chapter\s+[A-Za-z0-9]+[:.\-\s]+(.+)$/i);
      const h2Match = trimmed.match(/^##\s+(.+)$/);
      const secMatch = trimmed.match(/^Section\s+\d+[:.\-\s]+(.+)$/i);
      const h3Match =
        trimmed.match(/^###\s+(.+)$/) ||
        trimmed.match(/^\d+\.\d+\s+([A-Z].{3,80})$/);

      if (unitMatch) {
        flushBuffer();
        activeUnit = unitMatch[1].replace(/\*\*/g, '').trim();
        bufferLines.push(line);
      } else if (h1Match || chMatch) {
        flushBuffer();
        const heading = (h1Match ? h1Match[1] : chMatch![1]).replace(/\*\*/g, '').trim();
        activeChapter = heading;
        activeTopic = heading;
        activeSection = undefined;
        activeSubtopic = undefined;
        bufferLines.push(line);
      } else if (h2Match) {
        flushBuffer();
        activeTopic = h2Match[1].replace(/\*\*/g, '').trim();
        activeSection = activeTopic;
        activeSubtopic = undefined;
        bufferLines.push(line);
      } else if (secMatch) {
        flushBuffer();
        activeSection = secMatch[1].replace(/\*\*/g, '').trim();
        activeSubtopic = undefined;
        bufferLines.push(line);
      } else if (h3Match) {
        if (bufferLines.join('\n').length > 450) {
          flushBuffer();
        }
        activeSubtopic = h3Match[1].replace(/\*\*/g, '').trim();
        bufferLines.push(line);
      } else {
        bufferLines.push(line);
      }
    }

    flushBuffer();
  }

  return chunks;
}

export interface ChunkingBenchmarkResult {
  strategy: ChunkingStrategy;
  maxChunkChars: number;
  chunkOverlapChars: number;
  chunkCount: number;
  avgTokensPerChunk: number;
  brokenCodeFenceChunks: number;
  brokenMathFenceChunks: number;
  splitQaBlocks: number;
}

/**
 * Evaluate multiple chunking strategies/configs over identical pages to quantify
 * size distribution and structural integrity (code/math/Q&A preservation).
 */
export function evaluateChunkingConfigurations(
  pages: ParsedPage[],
  configs: Array<Required<Pick<ChunkingConfig, 'strategy' | 'maxChunkChars' | 'chunkOverlapChars'>>>
): ChunkingBenchmarkResult[] {
  return configs.map((cfg) => {
    const out = buildSemanticChunks({
      pages,
      category: 'Benchmark',
      sourceDocument: 'benchmark.md',
      strategy: cfg.strategy,
      maxChunkChars: cfg.maxChunkChars,
      chunkOverlapChars: cfg.chunkOverlapChars,
    });

    let brokenCode = 0;
    let brokenMath = 0;
    let splitQa = 0;

    for (const c of out) {
      const codeFences = (c.content.match(/```/g) || []).length;
      if (codeFences % 2 !== 0) brokenCode += 1;

      const dollarBlocks = (c.content.match(/\$\$/g) || []).length;
      if (dollarBlocks % 2 !== 0) brokenMath += 1;

      if (/^Question\s*\d*[.:)]|^Q\d+[.:)]/im.test(c.content) && !/(Explanation|Answer|Solution|Shortcut)/i.test(c.content)) {
        splitQa += 1;
      }
    }

    const totalTokens = out.reduce((acc, c) => acc + c.tokenCount, 0);
    return {
      strategy: cfg.strategy,
      maxChunkChars: cfg.maxChunkChars,
      chunkOverlapChars: cfg.chunkOverlapChars,
      chunkCount: out.length,
      avgTokensPerChunk: out.length > 0 ? Math.round(totalTokens / out.length) : 0,
      brokenCodeFenceChunks: brokenCode,
      brokenMathFenceChunks: brokenMath,
      splitQaBlocks: splitQa,
    };
  });
}
