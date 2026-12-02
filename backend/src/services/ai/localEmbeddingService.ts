/**
 * Zero-API-Key Local Semantic Embedding Engine (local-semantic-384v1)
 *
 * Uses weighted unigrams, bigrams, character 3/4-grams, and academic synonym expansion
 * projected via signed deterministic feature hashing (FNV-1a) into a 384-dimensional
 * L2-normalized dense vector space. Works 100% locally with zero external API keys.
 */

export const LOCAL_EMBEDDING_DIMENSIONS = 384;
export const LOCAL_EMBEDDING_MODEL = 'local-semantic-384v1';

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'in', 'a', 'an', 'and', 'or', 'of', 'to', 'for', 'with',
  'by', 'from', 'as', 'that', 'this', 'it', 'be', 'are', 'was', 'were', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should', 'can', 'could',
  'what', 'how', 'why', 'when', 'where', 'who', 'whom', 'explain', 'tell', 'me', 'give', 'please',
]);

const ACADEMIC_SYNONYM_MAP: Record<string, string[]> = {
  percent: ['percentage', 'percentages', 'discount', 'profit', 'loss'],
  percentage: ['percent', 'percentages', 'discount', 'ratio', 'fraction'],
  percentages: ['percent', 'percentage', 'successive', 'discount'],
  discount: ['percentage', 'marked', 'selling', 'price', 'successive'],
  profit: ['gain', 'cost', 'selling', 'price', 'percentage'],
  loss: ['cost', 'selling', 'price', 'percentage'],
  si: ['simple', 'interest', 'principal', 'rate'],
  ci: ['compound', 'interest', 'principal', 'amount'],
  interest: ['principal', 'rate', 'simple', 'compound'],
  speed: ['distance', 'time', 'velocity', 'train', 'kmph', 'mps'],
  train: ['speed', 'distance', 'platform', 'pole', 'relative'],
  work: ['efficiency', 'days', 'pipes', 'cisterns', 'time'],
  ratio: ['proportion', 'fraction', 'share', 'mixture'],
  avg: ['average', 'mean', 'sum'],
  average: ['mean', 'sum', 'observations'],
  prob: ['probability', 'events', 'outcomes', 'bayes'],
  probability: ['bayes', 'conditional', 'sample', 'outcomes'],
  bayes: ['probability', 'conditional', 'posterior', 'prior', 'theorem'],
  blood: ['relation', 'relations', 'family', 'father', 'mother', 'sibling'],
  relation: ['relations', 'blood', 'family', 'puzzle'],
  direction: ['directional', 'north', 'south', 'east', 'west', 'pythagoras', 'shortest'],
  directional: ['direction', 'distance', 'pythagoras', 'turn'],
  syllogism: ['deductive', 'logic', 'venn', 'statement', 'conclusion', 'all', 'some'],
  puzzle: ['seating', 'arrangement', 'linear', 'circular', 'floor'],
  seating: ['arrangement', 'puzzle', 'linear', 'circular'],
  dbms: ['database', 'sql', 'normalization', '1nf', '2nf', '3nf', 'bcnf', 'acid', 'join'],
  normalization: ['1nf', '2nf', '3nf', 'bcnf', 'dbms', 'dependency'],
  sql: ['query', 'select', 'join', 'group', 'dbms', 'database'],
  os: ['operating', 'system', 'process', 'thread', 'deadlock', 'paging', 'scheduling'],
  deadlock: ['coffman', 'mutual', 'exclusion', 'hold', 'preemption', 'circular', 'banker'],
  thread: ['process', 'concurrency', 'pcb', 'stack', 'memory'],
  cn: ['network', 'networking', 'osi', 'tcp', 'udp', 'http', 'dns', 'tls'],
  tcp: ['udp', 'handshake', 'syn', 'ack', 'transport', 'reliable', 'network'],
  udp: ['tcp', 'datagram', 'transport', 'network'],
  oop: ['object', 'oriented', 'encapsulation', 'abstraction', 'inheritance', 'polymorphism', 'solid'],
  solid: ['oop', 'single', 'responsibility', 'open', 'liskov', 'dependency'],
  dsa: ['algorithm', 'algorithms', 'data', 'structure', 'array', 'tree', 'graph', 'dp'],
  complexity: ['big', 'notation', 'time', 'space', 'asymptotic'],
  hash: ['hashmap', 'dictionary', 'lookup', 'map', 'two', 'sum'],
  dp: ['dynamic', 'programming', 'memoization', 'knapsack', 'lcs'],
  ml: ['machine', 'learning', 'neural', 'regression', 'classification'],
  ai: ['artificial', 'intelligence', 'rag', 'llm', 'embedding', 'transformer'],
  tcs: ['nqt', 'ninja', 'digital', 'prime', 'placement', 'foundation'],
  infosys: ['sp', 'dse', 'specialist', 'coding', 'placement'],
  grammar: ['sentence', 'tense', 'subject', 'verb', 'agreement', 'preposition', 'error', 'voice', 'narration', 'clause'],
  verbal: ['grammar', 'synonym', 'antonym', 'comprehension', 'idiom', 'phrasal', 'paronym', 'substitution'],
  tense: ['tenses', 'present', 'past', 'future', 'perfect', 'continuous', 'grammar'],
  tenses: ['tense', 'present', 'past', 'future', 'indefinite', 'continuous', 'perfect'],
  voice: ['active', 'passive', 'subject', 'object', 'participle', 'grammar'],
  passive: ['voice', 'active', 'participle', 'grammar'],
  narration: ['direct', 'indirect', 'speech', 'reporting', 'verb'],
  idiom: ['idioms', 'phrase', 'phrases', 'proverb', 'meaning'],
  idioms: ['idiom', 'phrases', 'phrasal', 'expression', 'meaning'],
  phrasal: ['verb', 'preposition', 'idiom', 'idioms'],
  synonym: ['synonyms', 'meaning', 'antonym', 'vocabulary'],
  antonym: ['antonyms', 'opposite', 'synonym', 'vocabulary'],
  preposition: ['prepositions', 'phrasal', 'usage', 'collocation', 'grammar'],
  conditional: ['if', 'unless', 'would', 'tense', 'clause'],
  boat: ['boats', 'stream', 'streams', 'downstream', 'upstream', 'still'],
  boats: ['boat', 'stream', 'streams', 'downstream', 'upstream'],
  stream: ['boats', 'downstream', 'upstream', 'current', 'speed'],
  mixture: ['alligation', 'ratio', 'mean', 'milk', 'water'],
  alligation: ['mixture', 'cheaper', 'dearer', 'mean', 'ratio'],
  logarithm: ['logarithms', 'log', 'exponent', 'base', 'index'],
  logarithms: ['logarithm', 'log', 'base', 'power', 'mantissa'],
  surds: ['indices', 'exponent', 'root', 'rationalize'],
  permutation: ['permutations', 'combination', 'factorial', 'arrangement'],
  combination: ['combinations', 'selection', 'binomial', 'ncr'],
  clock: ['clocks', 'angle', 'hour', 'minute', 'coincide'],
  calendar: ['day', 'leap', 'odd', 'days', 'week'],
  analogy: ['correspondence', 'relationship', 'pair', 'similarity'],
  classification: ['odd', 'man', 'out', 'group', 'category'],
  series: ['sequence', 'progression', 'difference', 'missing', 'term'],
  coding: ['decoding', 'cipher', 'ejoty', 'shift', 'letter'],
  venn: ['syllogism', 'set', 'diagram', 'all', 'some', 'none'],
  assumption: ['statement', 'implicit', 'logic', 'deduction'],
  sufficiency: ['data', 'statement', 'unique', 'sufficient'],
};

function fnv1aHash(str: string, seed = 2166136261): number {
  let hash = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0;
}

function addFeature(vec: Float64Array, feature: string, weight: number) {
  const h1 = fnv1aHash(feature, 2166136261);
  const h2 = fnv1aHash(feature, 0x811c9dc5 ^ 0x9e3779b9);
  const idx = h1 % LOCAL_EMBEDDING_DIMENSIONS;
  const sign = (h2 & 1) === 0 ? 1 : -1;
  vec[idx] += sign * weight;

  // Secondary projection bucket reduces hash collisions on short queries
  const idx2 = (h2 >>> 1) % LOCAL_EMBEDDING_DIMENSIONS;
  const sign2 = (h1 & 1) === 0 ? 1 : -1;
  vec[idx2] += sign2 * weight * 0.55;
}

export function embedTextLocal(text: string): number[] {
  const vec = new Float64Array(LOCAL_EMBEDDING_DIMENSIONS);
  const cleaned = (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9_+\-#\s]/g, ' ')
    .trim();

  if (!cleaned) {
    return Array.from(vec);
  }

  const rawTokens = cleaned.split(/\s+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
  const tokens = rawTokens.slice(0, 400); // bound compute per chunk cleanly

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    // Core term weight
    addFeature(vec, `w:${tok}`, 1.6);

    // Bigram weight preserves multi-word technical concepts ("time complexity", "blood relation")
    if (i + 1 < tokens.length) {
      addFeature(vec, `b:${tok}_${tokens[i + 1]}`, 1.4);
    }

    // Character 3-grams and 4-grams capture morphological variations ("percent" <-> "percentages")
    if (tok.length >= 4) {
      for (let j = 0; j <= tok.length - 3; j++) {
        addFeature(vec, `c3:${tok.slice(j, j + 3)}`, 0.38);
      }
      if (tok.length >= 5) {
        for (let j = 0; j <= tok.length - 4; j++) {
          addFeature(vec, `c4:${tok.slice(j, j + 4)}`, 0.42);
        }
      }
    }

    // Academic synonym bridge (lighter weight than exact token)
    const syns = ACADEMIC_SYNONYM_MAP[tok];
    if (syns) {
      for (const s of syns) {
        addFeature(vec, `s:${s}`, 0.55);
      }
    }
  }

  // L2 normalization
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq);
  if (norm > 0) {
    for (let i = 0; i < vec.length; i++) {
      vec[i] = Math.round((vec[i] / norm) * 1_000_000) / 1_000_000;
    }
  }

  return Array.from(vec);
}

export function createLocalEmbeddings(texts: string[]): {
  embeddings: number[][];
  model: string;
  totalTokens: number;
  estimatedCostUsd: number;
} {
  let totalTokens = 0;
  const embeddings = texts.map((t) => {
    totalTokens += Math.max(1, Math.ceil((t || '').length / 4));
    return embedTextLocal(t);
  });

  return {
    embeddings,
    model: LOCAL_EMBEDDING_MODEL,
    totalTokens,
    estimatedCostUsd: 0,
  };
}
