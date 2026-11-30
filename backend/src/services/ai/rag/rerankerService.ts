import { ProcessedQuery, tokenizeAcademicText } from './bm25Scorer.js';

export interface FusionCandidate {
  id: string;
  documentId: string;
  title: string;
  category: string;
  chapter?: string | null;
  topic?: string | null;
  subtopic?: string | null;
  formula?: string | null;
  example?: string | null;
  content: string;
  semanticScore: number;
  bm25Score: number;
  coreCoverage: number;
}

export interface RankedFusionResult {
  id: string;
  rrfScore: number;
  rerankScore: number;
  finalScore: number;
  denseRank: number;
  bm25Rank: number;
  phraseMatchBoost: number;
  proximityScore: number;
}

const RRF_K = 60;

/**
 * Compute minimum token span window holding at least 2 distinct core query terms inside text.
 */
function computeTermProximityScore(coreTerms: string[], textTokens: string[]): number {
  if (coreTerms.length < 2 || textTokens.length < 2) {
    return coreTerms.length === 1 && textTokens.includes(coreTerms[0]) ? 0.5 : 0;
  }

  const targetSet = new Set(coreTerms);
  const hits: Array<{ pos: number; term: string }> = [];
  for (let i = 0; i < textTokens.length; i++) {
    if (targetSet.has(textTokens[i])) {
      hits.push({ pos: i, term: textTokens[i] });
    }
  }
  if (hits.length < 2) return hits.length === 1 ? 0.15 : 0;

  let bestWindowSpan = Infinity;
  let maxDistinct = 0;
  const countMap = new Map<string, number>();
  let left = 0;

  for (let right = 0; right < hits.length; right++) {
    const tR = hits[right].term;
    countMap.set(tR, (countMap.get(tR) || 0) + 1);

    while (left < right && countMap.get(hits[left].term)! > 1) {
      countMap.set(hits[left].term, countMap.get(hits[left].term)! - 1);
      left += 1;
    }

    const distinctCount = Array.from(countMap.values()).filter((v) => v > 0).length;
    const span = hits[right].pos - hits[left].pos + 1;
    if (distinctCount > maxDistinct || (distinctCount === maxDistinct && span < bestWindowSpan)) {
      maxDistinct = distinctCount;
      bestWindowSpan = span;
    }
  }

  const coverageRatio = maxDistinct / coreTerms.length;
  const compactness = bestWindowSpan <= coreTerms.length * 2 ? 1.0 : Math.min(1, 8 / Math.max(1, bestWindowSpan));
  return Math.min(1, coverageRatio * 0.65 + compactness * 0.35);
}

/**
 * Two-stage Reciprocal Rank Fusion + Compact Pairwise Interaction Reranker
 * modeling cross-encoder query-passage signals without external downloads.
 */
export function fuseAndRerankCandidates(params: {
  processedQuery: ProcessedQuery;
  candidates: FusionCandidate[];
  denseWeight?: number;
  bm25Weight?: number;
  enableRerank?: boolean;
  candidatePoolSize?: number;
}): Map<string, RankedFusionResult> {
  const {
    processedQuery,
    candidates,
    denseWeight = 0.9,
    bm25Weight = 1.15,
    enableRerank = true,
    candidatePoolSize = 40,
  } = params;

  const result = new Map<string, RankedFusionResult>();
  if (candidates.length === 0) return result;

  // Assign dense rank and BM25 rank ONLY when candidate exceeds noise floor
  const byDense = [...candidates]
    .filter((c) => c.semanticScore >= 0.26)
    .sort((a, b) => b.semanticScore - a.semanticScore);
  const byBm25 = [...candidates]
    .filter((c) => c.bm25Score >= 0.16)
    .sort((a, b) => b.bm25Score - a.bm25Score);

  const denseRankMap = new Map<string, number>();
  byDense.forEach((c, idx) => denseRankMap.set(c.id, idx + 1));

  const bm25RankMap = new Map<string, number>();
  byBm25.forEach((c, idx) => bm25RankMap.set(c.id, idx + 1));

  const maxPossibleRrf = denseWeight / (RRF_K + 1) + bm25Weight / (RRF_K + 1);

  const stage1Scored = candidates
    .map((c) => {
      const dRank = denseRankMap.get(c.id);
      const bRank = bm25RankMap.get(c.id);
      if (!dRank && !bRank) {
        return { candidate: c, rrfNorm: 0, dRank: 999, bRank: 999 };
      }
      const dTerm = dRank ? denseWeight / (RRF_K + dRank) : 0;
      const bTerm = bRank ? bm25Weight / (RRF_K + bRank) : 0;
      const rrfNorm = Math.min(1, (dTerm + bTerm) / maxPossibleRrf);
      return {
        candidate: c,
        rrfNorm,
        dRank: dRank || candidates.length + 50,
        bRank: bRank || candidates.length + 50,
      };
    })
    .filter((item) => item.rrfNorm > 0)
    .sort((a, b) => b.rrfNorm - a.rrfNorm)
    .slice(0, candidatePoolSize);

  const qLower = processedQuery.normalizedQuery;
  const wantsFormulaOrShortcut = /\b(formula|equation|shortcut|trick|derive|proof|identity)\b/i.test(qLower);
  const wantsCodeOrExample = /\b(code|python|java|c\+\+|algorithm|complexity|example|solved|implement)\b/i.test(qLower);

  for (const item of stage1Scored) {
    const c = item.candidate;
    const lowerContent = c.content.toLowerCase();
    const headerStr = `${c.title} ${c.chapter || ''} ${c.topic || ''} ${c.subtopic || ''}`.toLowerCase();

    // Cross-attention style interaction signals
    let bigramHits = 0;
    for (const bg of processedQuery.bigrams) {
      if (headerStr.includes(bg)) bigramHits += 1.5;
      else if (lowerContent.includes(bg)) bigramHits += 1.0;
    }
    const bigramScore =
      processedQuery.bigrams.length > 0
        ? Math.min(1, bigramHits / processedQuery.bigrams.length)
        : 0;

    const exactPhraseMatch = qLower.length >= 6 && (headerStr.includes(qLower) || lowerContent.includes(qLower)) ? 1 : 0;

    const contentTokens = tokenizeAcademicText(`${headerStr} ${c.content.slice(0, 1400)}`);
    const proximityScore = computeTermProximityScore(processedQuery.coreTerms, contentTokens);

    // Header / topic title exact coverage
    let headerCoreMatches = 0;
    for (const term of processedQuery.coreTerms) {
      if (headerStr.includes(term)) headerCoreMatches += 1;
    }
    const headerAlignment = headerCoreMatches / Math.max(1, processedQuery.coreTerms.length);

    let intentMatchBonus = 0;
    if (wantsFormulaOrShortcut && c.formula) intentMatchBonus += 0.08;
    if (wantsCodeOrExample && (c.example || c.content.includes('```'))) intentMatchBonus += 0.08;

    const pairwiseScore = Math.min(
      1,
      item.rrfNorm * 0.28 +
        c.bm25Score * 0.26 +
        c.semanticScore * 0.14 +
        proximityScore * 0.12 +
        bigramScore * 0.08 +
        headerAlignment * 0.12 +
        exactPhraseMatch * 0.08 +
        intentMatchBonus
    );

    // Relevance noise gate: reject out-of-domain chunks with weak lexical & weak semantic alignment
    let groundingMultiplier = 1.0;
    if (c.coreCoverage === 0 && c.semanticScore < 0.5) {
      groundingMultiplier = 0.25;
    } else if (c.coreCoverage < 0.24 && c.semanticScore < 0.42 && bigramScore === 0) {
      groundingMultiplier = 0.55;
    }

    const finalScore = enableRerank
      ? Math.min(1, pairwiseScore * groundingMultiplier)
      : Math.min(1, (item.rrfNorm * 0.55 + c.bm25Score * 0.30 + c.semanticScore * 0.15) * groundingMultiplier);

    result.set(c.id, {
      id: c.id,
      rrfScore: Math.round(item.rrfNorm * 1000) / 1000,
      rerankScore: Math.round(pairwiseScore * 1000) / 1000,
      finalScore: Math.round(finalScore * 1000) / 1000,
      denseRank: item.dRank,
      bm25Rank: item.bRank,
      phraseMatchBoost: Math.round((bigramScore * 0.7 + exactPhraseMatch * 0.3) * 1000) / 1000,
      proximityScore: Math.round(proximityScore * 1000) / 1000,
    });
  }

  return result;
}
