const BM25_STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'in', 'a', 'an', 'and', 'or', 'of', 'to', 'for', 'with',
  'by', 'from', 'as', 'that', 'this', 'it', 'be', 'are', 'was', 'were', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could',
  'what', 'how', 'why', 'when', 'where', 'who', 'whom', 'explain', 'tell', 'me', 'give', 'please',
  'about', 'using', 'between', 'into', 'example', 'examples', 'questions', 'question', 'problems',
]);

const QUERY_EXPANSION_MAP: Record<string, string[]> = {
  percent: ['percentage', 'percentages', 'discount', 'fraction'],
  percentage: ['percent', 'percentages', 'discount', 'successive'],
  profit: ['gain', 'selling', 'cost', 'marked', 'discount'],
  loss: ['cost', 'selling', 'percentage'],
  dishonest: ['false', 'weight', 'dealer', 'profit'],
  train: ['speed', 'distance', 'platform', 'relative', 'crossing'],
  work: ['efficiency', 'pipes', 'cisterns', 'days'],
  pipe: ['cisterns', 'work', 'fill', 'empty'],
  pipes: ['cisterns', 'work', 'tank'],
  blood: ['relation', 'relations', 'family', 'genealogy'],
  syllogism: ['venn', 'statement', 'conclusion', 'deductive'],
  seating: ['arrangement', 'circular', 'linear', 'puzzle'],
  dbms: ['normalization', 'acid', '1nf', '2nf', '3nf', 'bcnf', 'sql'],
  normalization: ['1nf', '2nf', '3nf', 'bcnf', 'functional', 'dependency'],
  acid: ['atomicity', 'consistency', 'isolation', 'durability', 'transaction'],
  deadlock: ['coffman', 'mutual', 'exclusion', 'circular', 'banker'],
  os: ['operating', 'system', 'process', 'thread', 'deadlock', 'paging'],
  tcp: ['udp', 'handshake', 'syn', 'ack', 'reliable', 'transport'],
  udp: ['tcp', 'datagram', 'connectionless'],
  oop: ['polymorphism', 'inheritance', 'encapsulation', 'abstraction', 'solid'],
  solid: ['oop', 'single', 'open', 'liskov', 'interface', 'dependency'],
  dp: ['dynamic', 'programming', 'memoization', 'tabulation', 'knapsack'],
  hashmap: ['hash', 'map', 'two', 'sum', 'lookup'],
  bayes: ['conditional', 'probability', 'posterior', 'prior', 'likelihood'],
  sva: ['subject', 'verb', 'agreement', 'neither', 'nor', 'proximity'],
  grammar: ['subject', 'verb', 'agreement', 'error', 'spotting', 'tense', 'voice', 'preposition', 'clause'],
  tense: ['tenses', 'present', 'past', 'future', 'perfect', 'continuous', 'indefinite'],
  voice: ['active', 'passive', 'participle', 'object'],
  narration: ['direct', 'indirect', 'speech', 'reported'],
  idiom: ['idioms', 'phrases', 'phrasal', 'meaning'],
  phrasal: ['verb', 'preposition', 'idiom'],
  preposition: ['prepositions', 'fixed', 'usage', 'phrasal'],
  synonym: ['synonyms', 'antonym', 'vocabulary', 'meaning'],
  antonym: ['antonyms', 'opposite', 'synonym', 'vocabulary'],
  homonym: ['paronym', 'homonyms', 'paronyms', 'confused'],
  substitution: ['one', 'word', 'substitutions', 'vocabulary'],
  boat: ['boats', 'stream', 'streams', 'downstream', 'upstream', 'still'],
  mixture: ['alligation', 'ratio', 'cheaper', 'dearer', 'mean'],
  alligation: ['mixture', 'ratio', 'mean', 'solution'],
  log: ['logarithm', 'logarithms', 'base', 'power', 'characteristic'],
  logarithm: ['logarithms', 'log', 'exponent', 'base'],
  surds: ['indices', 'roots', 'rationalization', 'power'],
  clock: ['clocks', 'angle', 'hands', '30h'],
  calendar: ['odd', 'days', 'leap', 'century', 'weekday'],
  permutation: ['permutations', 'combination', 'arrangement', 'factorial'],
  combination: ['combinations', 'selection', 'choose', 'ncr'],
  analogy: ['correspondence', 'relationship', 'pair'],
  sufficiency: ['data', 'statement', 'sufficient', 'unique'],
  assumption: ['statement', 'implicit', 'inference', 'logic'],
  tcs: ['nqt', 'ninja', 'digital', 'prime', 'foundation'],
  infosys: ['sp', 'dse', 'specialist', 'algorithmic'],
  rag: ['retrieval', 'augmented', 'chunking', 'embedding', 'transformer'],
  bias: ['variance', 'overfitting', 'underfitting'],
};

export interface ProcessedQuery {
  rawQuery: string;
  normalizedQuery: string;
  coreTerms: string[];
  expandedTerms: string[];
  bigrams: string[];
}

export function tokenizeAcademicText(text: string): string[] {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9_+\-#*\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[-*]+|[-*]+$/g, ''))
    .filter((t) => t.length >= 2 && !BM25_STOP_WORDS.has(t));
}

export function preprocessAndExpandQuery(rawQuery: string): ProcessedQuery {
  const cleaned = (rawQuery || '').trim();
  const coreTerms = Array.from(new Set(tokenizeAcademicText(cleaned)));
  const expandedSet = new Set<string>();

  for (const term of coreTerms) {
    const syns = QUERY_EXPANSION_MAP[term];
    if (syns) {
      for (const s of syns) {
        if (!coreTerms.includes(s)) expandedSet.add(s);
      }
    }
    // Morphological stem helper (plural/ing/ed light normalization without losing exact token)
    if (term.endsWith('s') && term.length >= 5) {
      const singular = term.slice(0, -1);
      if (!coreTerms.includes(singular)) expandedSet.add(singular);
    }
  }

  const bigrams: string[] = [];
  for (let i = 0; i + 1 < coreTerms.length; i++) {
    bigrams.push(`${coreTerms[i]} ${coreTerms[i + 1]}`);
  }

  return {
    rawQuery: cleaned,
    normalizedQuery: cleaned.toLowerCase(),
    coreTerms,
    expandedTerms: Array.from(expandedSet).slice(0, 12),
    bigrams,
  };
}

export interface Bm25DocumentInput {
  id: string;
  title: string;
  topic?: string | null;
  subtopic?: string | null;
  chapter?: string | null;
  keywords?: string | null;
  content: string;
}

export interface Bm25ScoreResult {
  id: string;
  rawBm25: number;
  normalizedBm25: number;
  exactCoreMatches: number;
  coreCoverage: number;
}

/**
 * Compute Okapi BM25 scores (k1=1.5, b=0.75) across candidate corpus chunks
 * with weighted field matching (title/topic/subtopic/keywords/content) and query expansion.
 */
export function scoreCorpusWithBm25(
  processed: ProcessedQuery,
  docs: Bm25DocumentInput[],
  k1 = 1.5,
  b = 0.75
): Map<string, Bm25ScoreResult> {
  const results = new Map<string, Bm25ScoreResult>();
  if (docs.length === 0 || processed.coreTerms.length === 0) return results;

  const docData = docs.map((d) => {
    const contentTokens = tokenizeAcademicText(d.content);
    const titleTopicTokens = tokenizeAcademicText(
      `${d.title} ${d.chapter || ''} ${d.topic || ''} ${d.subtopic || ''}`
    );
    const keywordTokens = tokenizeAcademicText(d.keywords || '');

    const tf = new Map<string, number>();
    for (const t of contentTokens) tf.set(t, (tf.get(t) || 0) + 1.0);
    for (const t of titleTopicTokens) tf.set(t, (tf.get(t) || 0) + 1.9);
    for (const t of keywordTokens) tf.set(t, (tf.get(t) || 0) + 1.35);

    // Weighted length reflects effective indexed tokens
    const docLen = Math.max(1, contentTokens.length + titleTopicTokens.length * 1.5);
    return { id: d.id, tf, docLen };
  });

  const avgDocLen =
    docData.reduce((acc, d) => acc + d.docLen, 0) / Math.max(1, docData.length);
  const N = docData.length;

  const queryTermsWithWeights: Array<{ term: string; weight: number; isCore: boolean }> = [
    ...processed.coreTerms.map((term) => ({ term, weight: 1.0, isCore: true })),
    ...processed.expandedTerms.map((term) => ({ term, weight: 0.4, isCore: false })),
  ];

  // Compute Document Frequency (DF) for every unique term across query + expansion
  const dfMap = new Map<string, number>();
  for (const qt of queryTermsWithWeights) {
    if (dfMap.has(qt.term)) continue;
    let df = 0;
    for (const d of docData) {
      if (d.tf.has(qt.term)) df += 1;
    }
    dfMap.set(qt.term, df);
  }

  let maxRaw = 0;
  const rawScores: Array<{
    id: string;
    raw: number;
    exactCoreMatches: number;
    coreCoverage: number;
  }> = [];

  for (const d of docData) {
    let score = 0;
    let exactCoreMatches = 0;

    for (const qt of queryTermsWithWeights) {
      const freq = d.tf.get(qt.term) || 0;
      if (freq <= 0) continue;
      if (qt.isCore) exactCoreMatches += 1;

      const df = dfMap.get(qt.term) || 0;
      const idf = Math.log((N - df + 0.5) / (df + 0.5) + 1);
      const tfNorm =
        (freq * (k1 + 1)) /
        (freq + k1 * (1 - b + b * (d.docLen / Math.max(1, avgDocLen))));

      score += qt.weight * idf * tfNorm;
    }

    if (score > maxRaw) maxRaw = score;
    const coreCoverage = exactCoreMatches / Math.max(1, processed.coreTerms.length);
    rawScores.push({ id: d.id, raw: score, exactCoreMatches, coreCoverage });
  }

  // Principled absolute BM25 saturation + coverage blend (avoids inflating accidental 1-word hits)
  for (const row of rawScores) {
    const saturated = row.raw <= 0 ? 0 : row.raw / (row.raw + 2.6);
    const relative = maxRaw > 0 ? row.raw / maxRaw : 0;
    const normalized =
      row.raw <= 0
        ? 0
        : row.exactCoreMatches === 0
        ? Math.min(0.2, saturated * 0.25)
        : Math.min(1, saturated * 0.5 + row.coreCoverage * 0.35 + relative * 0.15);
    results.set(row.id, {
      id: row.id,
      rawBm25: Math.round(row.raw * 1000) / 1000,
      normalizedBm25: Math.round(normalized * 1000) / 1000,
      exactCoreMatches: row.exactCoreMatches,
      coreCoverage: Math.round(row.coreCoverage * 1000) / 1000,
    });
  }

  return results;
}
