import type { ChatIntentClassification, PageContextPayload } from '../aiTutorAgentService.js';

export type OrchestratorIntent =
  | 'quantitative_aptitude'
  | 'logical_reasoning'
  | 'verbal_ability'
  | 'data_interpretation'
  | 'puzzles'
  | 'mathematics'
  | 'programming'
  | 'data_structures_algorithms'
  | 'dbms'
  | 'operating_systems'
  | 'computer_networks'
  | 'object_oriented_programming'
  | 'software_engineering'
  | 'artificial_intelligence'
  | 'machine_learning'
  | 'interview_preparation'
  | 'assessment_assistance'
  | 'study_planning'
  | 'concept_explanation'
  | 'document_based_questions'
  | 'video_explanation';

export type SpecialistAgentName =
  | 'RouterAgent'
  | 'RagAgent'
  | 'AptitudeAgent'
  | 'CodingAgent'
  | 'TutorAgent'
  | 'AssessmentAgent'
  | 'PersonalizationAgent'
  | 'WhiteboardAgent';

export type TaskActionType =
  | 'EXPLAIN'
  | 'SOLVE_MATH'
  | 'PRACTICE'
  | 'DEBUG_CODE'
  | 'ANALYZE_ASSESSMENT'
  | 'STUDY_PLAN'
  | 'SEARCH_DOCS'
  | 'VIDEO_EXPLAIN'
  | 'INTERVIEW';

export interface IntentMetadata {
  id: OrchestratorIntent;
  label: string;
  domain: string;
  primaryAgent: SpecialistAgentName;
  defaultRagCategory?: string;
  needsRag: boolean;
}

export interface ClassifiedSubTask {
  taskId: string;
  subQuery: string;
  intent: OrchestratorIntent;
  intentLabel: string;
  secondaryIntents: OrchestratorIntent[];
  taskAction: TaskActionType;
  primaryAgent: SpecialistAgentName;
  supportingAgents: SpecialistAgentName[];
  ragCategory?: string;
  requestedCount?: number;
  topicHint?: string;
  needsRag: boolean;
  needsMathTool: boolean;
  needsProgressTool: boolean;
  needsDocumentRag: boolean;
  needsCompanyRag: boolean;
  confidence: number;
}

export interface IntentClassificationResult {
  primaryIntent: OrchestratorIntent;
  primaryLabel: string;
  detectedIntents: OrchestratorIntent[];
  isMultiIntent: boolean;
  subTasks: ClassifiedSubTask[];
  legacyIntent: ChatIntentClassification;
}

export const ORCHESTRATOR_INTENT_CATALOG: Record<OrchestratorIntent, IntentMetadata> = {
  quantitative_aptitude: {
    id: 'quantitative_aptitude',
    label: 'Quantitative aptitude',
    domain: 'Aptitude & Quantitative Reasoning',
    primaryAgent: 'AptitudeAgent',
    defaultRagCategory: 'Quantitative Aptitude',
    needsRag: true,
  },
  logical_reasoning: {
    id: 'logical_reasoning',
    label: 'Logical reasoning',
    domain: 'Logical Reasoning',
    primaryAgent: 'AptitudeAgent',
    defaultRagCategory: 'Logical Reasoning',
    needsRag: true,
  },
  verbal_ability: {
    id: 'verbal_ability',
    label: 'Verbal ability',
    domain: 'Verbal Ability & Grammar',
    primaryAgent: 'TutorAgent',
    defaultRagCategory: 'Verbal Ability',
    needsRag: true,
  },
  data_interpretation: {
    id: 'data_interpretation',
    label: 'Data interpretation',
    domain: 'Data Interpretation',
    primaryAgent: 'AptitudeAgent',
    defaultRagCategory: 'Data Interpretation',
    needsRag: true,
  },
  puzzles: {
    id: 'puzzles',
    label: 'Puzzles',
    domain: 'Puzzles & Brainteasers',
    primaryAgent: 'AptitudeAgent',
    defaultRagCategory: 'Puzzles',
    needsRag: true,
  },
  mathematics: {
    id: 'mathematics',
    label: 'Mathematics',
    domain: 'Mathematics',
    primaryAgent: 'AptitudeAgent',
    defaultRagCategory: 'Mathematics',
    needsRag: true,
  },
  programming: {
    id: 'programming',
    label: 'Programming',
    domain: 'Programming & Code Diagnostics',
    primaryAgent: 'CodingAgent',
    defaultRagCategory: 'Programming & DSA',
    needsRag: true,
  },
  data_structures_algorithms: {
    id: 'data_structures_algorithms',
    label: 'Data structures and algorithms',
    domain: 'Programming, DSA & Complexity',
    primaryAgent: 'CodingAgent',
    defaultRagCategory: 'Programming & DSA',
    needsRag: true,
  },
  dbms: {
    id: 'dbms',
    label: 'DBMS',
    domain: 'Database Management Systems',
    primaryAgent: 'RagAgent',
    defaultRagCategory: 'Core Computer Science',
    needsRag: true,
  },
  operating_systems: {
    id: 'operating_systems',
    label: 'Operating systems',
    domain: 'Operating Systems',
    primaryAgent: 'RagAgent',
    defaultRagCategory: 'Core Computer Science',
    needsRag: true,
  },
  computer_networks: {
    id: 'computer_networks',
    label: 'Computer networks',
    domain: 'Computer Networks',
    primaryAgent: 'RagAgent',
    defaultRagCategory: 'Core Computer Science',
    needsRag: true,
  },
  object_oriented_programming: {
    id: 'object_oriented_programming',
    label: 'Object-oriented programming',
    domain: 'Object-Oriented Programming',
    primaryAgent: 'CodingAgent',
    defaultRagCategory: 'Core Computer Science',
    needsRag: true,
  },
  software_engineering: {
    id: 'software_engineering',
    label: 'Software engineering',
    domain: 'Software Engineering & Testing',
    primaryAgent: 'CodingAgent',
    defaultRagCategory: 'Core Computer Science',
    needsRag: true,
  },
  artificial_intelligence: {
    id: 'artificial_intelligence',
    label: 'Artificial intelligence',
    domain: 'Artificial Intelligence',
    primaryAgent: 'RagAgent',
    defaultRagCategory: 'AI & Machine Learning',
    needsRag: true,
  },
  machine_learning: {
    id: 'machine_learning',
    label: 'Machine learning',
    domain: 'Machine Learning',
    primaryAgent: 'RagAgent',
    defaultRagCategory: 'AI & Machine Learning',
    needsRag: true,
  },
  interview_preparation: {
    id: 'interview_preparation',
    label: 'Interview preparation',
    domain: 'Placement & Interview Preparation',
    primaryAgent: 'TutorAgent',
    defaultRagCategory: 'Company Preparation',
    needsRag: true,
  },
  assessment_assistance: {
    id: 'assessment_assistance',
    label: 'Assessment assistance',
    domain: 'Student Analytics & Assessments',
    primaryAgent: 'AssessmentAgent',
    needsRag: false,
  },
  study_planning: {
    id: 'study_planning',
    label: 'Study planning',
    domain: 'Personalized Study Planning',
    primaryAgent: 'PersonalizationAgent',
    needsRag: false,
  },
  concept_explanation: {
    id: 'concept_explanation',
    label: 'Concept explanation',
    domain: 'Concept Explanation',
    primaryAgent: 'TutorAgent',
    needsRag: true,
  },
  document_based_questions: {
    id: 'document_based_questions',
    label: 'Document-based questions',
    domain: 'Uploaded Study Material',
    primaryAgent: 'RagAgent',
    needsRag: false,
  },
  video_explanation: {
    id: 'video_explanation',
    label: 'Video explanation',
    domain: 'Animated Whiteboard Video Generation',
    primaryAgent: 'WhiteboardAgent',
    needsRag: true,
  },
};

const WORD_NUMBERS: Record<string, number> = {
  one: 1,
  a: 1,
  an: 1,
  two: 2,
  couple: 2,
  three: 3,
  few: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

function extractRequestedCount(clause: string): number | undefined {
  const digitMatch = clause.match(
    /\b([1-9]|10)\s+(?:practice\s+|aptitude\s+|coding\s+|sample\s+|similar\s+|related\s+)?(?:questions?|problems?|mcqs?|exercises?|examples?)\b/i
  );
  if (digitMatch) return Number(digitMatch[1]);

  const wordMatch = clause.match(
    /\b(one|two|couple\s+of|three|few|four|five|six|seven|eight|nine|ten)\s+(?:practice\s+|aptitude\s+|coding\s+|sample\s+|similar\s+|related\s+)?(?:questions?|problems?|mcqs?|exercises?|examples?)\b/i
  );
  if (wordMatch) {
    const key = wordMatch[1].toLowerCase().replace(/\s+of$/, '');
    return WORD_NUMBERS[key];
  }
  return undefined;
}

function extractTopicHint(clause: string): string | undefined {
  const patterns = [
    /\b(?:related to|about|on|for|regarding|explaining|explain|teach me|solve)\s+([a-zA-Z0-9\s\-+*/^().]+?)(?:$|[,.;?!]| and | in python| in java| in c\+\+)/i,
    /\b(?:give me|generate|create|share)\s+(?:[a-z0-9]+\s+){0,3}?(?:questions?|problems?|mcqs?)\s+(?:on|for|about|related to)\s+([a-zA-Z0-9\s\-+*/]+?)(?:$|[,.;?!])/i,
  ];
  for (const re of patterns) {
    const m = clause.match(re);
    if (m && m[1]) {
      const cleaned = m[1].trim().replace(/^(the|a|an)\s+/i, '');
      if (cleaned.length >= 2 && cleaned.length <= 80) return cleaned;
    }
  }
  return undefined;
}

function detectTaskAction(clause: string, intent: OrchestratorIntent): TaskActionType {
  const c = clause.toLowerCase();
  if (intent === 'video_explanation' || /\b(whiteboard|video lesson|explain visually|generate.*video|create.*video)\b/i.test(c)) {
    return 'VIDEO_EXPLAIN';
  }
  if (intent === 'document_based_questions') return 'SEARCH_DOCS';
  if (intent === 'study_planning') return 'STUDY_PLAN';
  if (intent === 'assessment_assistance') return 'ANALYZE_ASSESSMENT';
  if (
    /\b(give me|generate|create|suggest|quiz me|test me|practice)\b.*\b(questions?|problems?|mcqs?|quiz|exercises?|drill)\b/i.test(c) ||
    /\b(practice\s+(?:questions?|problems?|mcqs?)|mcq\s+on)\b/i.test(c)
  ) {
    return 'PRACTICE';
  }
  if (/```/.test(clause) || /\b(debug|fix this code|bug|syntax error|runtime error|compile error|find the error)\b/i.test(c)) {
    return 'DEBUG_CODE';
  }
  if (
    /\b(solve|calculate|compute|evaluate|find\s+(?:the\s+)?value|d\/dx|derivative|integral)\b/i.test(c) ||
    /\d+\s*[\+\-\*\/\^%]\s*\d+/.test(c)
  ) {
    return 'SOLVE_MATH';
  }
  if (intent === 'interview_preparation') return 'INTERVIEW';
  return 'EXPLAIN';
}

function classifySingleClause(
  clause: string,
  pageContext?: PageContextPayload,
  hasAttachments?: boolean
): {
  intent: OrchestratorIntent;
  secondaryIntents: OrchestratorIntent[];
  confidence: number;
} {
  const c = clause.toLowerCase();
  const secondaryIntents: OrchestratorIntent[] = [];
  const wantsVideo = /\b(whiteboard|animate|animated|video explanation|explain visually|generate\s+(?:a\s+)?video|create\s+(?:a\s+)?video|video lesson)\b/i.test(c);
  const wantsExplain = /\b(explain|what is|how does|how do|define|concept of|intuition|understand|walk me through)\b/i.test(c);

  if (wantsExplain) {
    secondaryIntents.push('concept_explanation');
  }

  let primary: OrchestratorIntent = 'concept_explanation';
  let confidence = 0.72;

  if (
    hasAttachments ||
    /\b(attached|attachment|uploaded\s+(?:file|pdf|doc|document|notes?|image)|from\s+(?:my|the)\s+(?:pdf|docx|document|file)|based\s+on\s+this\s+document)\b/i.test(c)
  ) {
    primary = 'document_based_questions';
    confidence = 0.94;
  } else if (
    /\b(whiteboard|animate|animated|video explanation|generate\s+(?:a\s+)?video|create\s+(?:a\s+)?video|video lesson)\b/i.test(c) &&
    !/\b(explain\s+and\s+give|give me \d+|solve \d+x)\b/i.test(c)
  ) {
    primary = 'video_explanation';
    confidence = 0.95;
  } else if (
    /\b(study\s+plan|timetable|schedule|roadmap\s+for\s+\d+\s+days?|\d+\s*-?\s*day\s+plan|what\s+should\s+i\s+study|learning\s+plan)\b/i.test(c)
  ) {
    primary = 'study_planning';
    confidence = 0.93;
  } else if (
    /\b(my\s+(?:assessment|assessments|scores?|results?|accuracy|analytics|weaknesses|progress|performance|attempts?)|weak\s+topics?|weak\s+areas?|how\s+am\s+i\s+doing|assessment\s+(?:performance|review|analysis|assistance|score)|section\s+scores?)\b/i.test(c)
  ) {
    primary = 'assessment_assistance';
    confidence = 0.92;
  } else if (
    /\b(tcs|nqt|infosys|wipro|accenture|amazon|company\s+pattern|placement\s+round|interview\s+prep|mock\s+interview|interview\s+questions?|technical\s+interview|hr\s+round)\b/i.test(c)
  ) {
    primary = 'interview_preparation';
    confidence = 0.91;
  } else if (
    /\b(dbms|database|sql|acid\s+properties|normalization|1nf|2nf|3nf|bcnf|b-?tree|relational\s+algebra|foreign\s+key|primary\s+key|inner\s+join|left\s+join|transactions?)\b/i.test(c)
  ) {
    primary = 'dbms';
    confidence = 0.93;
  } else if (
    /\b(operating\s+systems?|deadlock|semaphore|mutex|paging|virtual\s+memory|cpu\s+scheduling|round\s+robin|process\s+vs\s+thread|banker'?s\s+algorithm|thrashing|context\s+switch)\b/i.test(c)
  ) {
    primary = 'operating_systems';
    confidence = 0.93;
  } else if (
    /\b(computer\s+networks?|tcp\s*\/?\s*udp|tcp\s+vs\s+udp|osi\s+model|http\s+vs\s+https|dns|ip\s+address|subnetting|routing\s+protocol|three[- ]way\s+handshake|arp|dhcp)\b/i.test(c)
  ) {
    primary = 'computer_networks';
    confidence = 0.93;
  } else if (
    /\b(oop|object[- ]oriented|polymorphism|inheritance|encapsulation|abstraction|solid\s+principles?|virtual\s+function|abstract\s+class|method\s+overloading|method\s+overriding)\b/i.test(c)
  ) {
    primary = 'object_oriented_programming';
    confidence = 0.92;
  } else if (
    /\b(software\s+engineering|sdlc|agile|scrum|waterfall|kanban|unit\s+testing|integration\s+testing|ci\/cd|design\s+patterns?|rest\s+api|testing\s+pyramid|microservices)\b/i.test(c)
  ) {
    primary = 'software_engineering';
    confidence = 0.9;
  } else if (
    /\b(machine\s+learning|supervised\s+learning|unsupervised\s+learning|linear\s+regression|logistic\s+regression|gradient\s+descent|overfitting|underfitting|bias[- ]variance|random\s+forest|decision\s+tree|svm|k-?means|pca|precision\s+and\s+recall|f1\s+score|confusion\s+matrix)\b/i.test(c)
  ) {
    primary = 'machine_learning';
    confidence = 0.92;
  } else if (
    /\b(artificial\s+intelligence|neural\s+networks?|transformers?|self[- ]attention|backpropagation|retrieval[- ]augmented|\brag\b|large\s+language\s+models?|\bllm\b|heuristic\s+search|a\*\s+search|minimax|alpha[- ]beta)\b/i.test(c)
  ) {
    primary = 'artificial_intelligence';
    confidence = 0.91;
  } else if (
    /\b(binary\s+search|linear\s+search|two\s+sum|sliding\s+window|two\s+pointers|dynamic\s+programming|knapsack|lcs|memoization|tabulation|linked\s+list|doubly\s+linked|stacks?\s+and\s+queues?|priority\s+queue|min[- ]?heap|max[- ]?heap|hash\s+map|hash\s+table|binary\s+tree|\bbst\b|trie|graph|dijkstra|bfs|dfs|topological\s+sort|merge\s+sort|quick\s+sort|heap\s+sort|time\s+complexity|space\s+complexity|big\s*o|\bdsa\b|data\s+structures?|algorithms?|recursion)\b/i.test(c)
  ) {
    primary = 'data_structures_algorithms';
    confidence = 0.94;
  } else if (
    /```/.test(clause) ||
    /\b(python|java|c\+\+|cpp|javascript|typescript|react|syntax\s+error|runtime\s+error|compile\s+error|typeerror|debug|bug|array|string|loop|function|pointer|write\s+a?\s*program|snippet|code)\b/i.test(c)
  ) {
    primary = 'programming';
    confidence = 0.89;
  } else if (
    /\b(puzzles?|riddles?|monty\s+hall|25\s+horses|hourglass|torch\s+and\s+bridge|brainteaser|hat\s+puzzle|truth\s+and\s+lie)\b/i.test(c)
  ) {
    primary = 'puzzles';
    confidence = 0.91;
  } else if (
    /\b(data\s+interpretation|bar\s+chart|pie\s+chart|line\s+graph|tabular\s+data|caselet|\bdi\s+questions?\b|percentage\s+growth\s+table)\b/i.test(c)
  ) {
    primary = 'data_interpretation';
    confidence = 0.91;
  } else if (
    /\b(logical\s+reasoning|syllogism|blood\s+relations?|coding[- ]decoding|direction\s+sense|seating\s+arrangement|venn\s+diagram|number\s+series|letter\s+series|statement\s+and\s+(?:conclusion|assumption|argument)|courses?\s+of\s+action|cause\s+and\s+effect|assertion\s+and\s+reason|odd\s+one\s+out|analogy|analogies|classification|mirror\s+image|water\s+image|paper\s+folding|dice|cube|cuboid|deductive\s+logic|data\s+sufficiency|arithmetical\s+reasoning|alphabet\s+test|ranking\s+test)\b/i.test(c)
  ) {
    primary = 'logical_reasoning';
    confidence = 0.92;
  } else if (
    /\b(verbal\s+ability|grammar|subject[- ]verb|tenses?|prepositions?|synonyms?|antonyms?|para\s*jumbles?|error\s+spotting|spotting\s+errors?|grammatical\s+error|neither.*nor|either.*or|idioms?|phrases?|reading\s+comprehension|vocabulary|active\s+(?:and\s+passive\s+)?voice|passive\s+voice|voice\s+change|narration|direct\s+(?:and\s+indirect\s+)?speech|indirect\s+speech|modals?|auxiliar(?:y|ies)|gerund|infinitive|participle|conjunctions?|articles?|pronouns?|adjectives?|adverbs?|phrasal\s+verbs?|one[- ]word\s+substitution|paronyms?|homonyms?|sentence\s+improvement|cloze\s+test|conditionals?|determiners?|clauses?|bakshi)\b/i.test(c)
  ) {
    primary = 'verbal_ability';
    confidence = 0.91;
  } else if (
    /\b(aptitude|quantitative|logarithms?|log_?\d+|percents?|percentages?|discount|profit|loss|simple\s+interest|compound\s+interest|speed\s+and\s+distance|trains?|boats?\s+and\s+streams?|time\s+and\s+work|pipes?\s+and\s+cisterns?|ratio\s+and\s+proportion|partnership|mixture|alligation|permutations?|combinations?|averages?|hcf|lcm|surds?|indices|simplification|problems?\s+on\s+ages?|chain\s+rule|compound\s+proportion|races?|stocks?\s+and\s+shares?|true\s+discount|banker.?s\s+discount|mensuration|area|volume|surface\s+area|number\s+system|divisibility|remainder|calendar|clocks?|aggarwal)\b/i.test(c)
  ) {
    primary = 'quantitative_aptitude';
    confidence = 0.93;
  } else if (
    /\b(math|mathematics|algebra|calculus|derivative|differentiate|d\/dx|integral|integrate|matrix|determinant|trigonometry|sin|cos|tan|quadratic|polynomial|equations?|probability|bayes|factorial|sqrt|calculate|solve|evaluate)\b/i.test(c) ||
    /\d+\s*[\+\-\*\/\^%]\s*\d+/.test(c)
  ) {
    primary = 'mathematics';
    confidence = 0.89;
  } else if (pageContext?.category) {
    const pc = pageContext.category.toLowerCase();
    if (pc.includes('logical')) primary = 'logical_reasoning';
    else if (pc.includes('verbal')) primary = 'verbal_ability';
    else if (pc.includes('data interpretation')) primary = 'data_interpretation';
    else if (pc.includes('puzzle')) primary = 'puzzles';
    else if (pc.includes('quant') || pc.includes('aptitude')) primary = 'quantitative_aptitude';
    else if (pc.includes('dsa') || pc.includes('coding') || pc.includes('programming')) primary = 'data_structures_algorithms';
    else if (pc.includes('dbms')) primary = 'dbms';
    else if (pc.includes('operating')) primary = 'operating_systems';
    else if (pc.includes('network')) primary = 'computer_networks';
    else if (pc.includes('math')) primary = 'mathematics';
    else primary = 'concept_explanation';
    confidence = 0.78;
  }

  if (wantsVideo && primary !== 'video_explanation') {
    secondaryIntents.push('video_explanation');
  }

  return {
    intent: primary,
    secondaryIntents: Array.from(new Set(secondaryIntents.filter((i) => i !== primary))),
    confidence,
  };
}

/**
 * Split multi-intent user messages into independent domain/task clauses while
 * keeping idiomatic compound topics ("Time and Work", "Stacks and Queues") intact.
 */
export function splitMultiIntentClauses(message: string): string[] {
  const normalized = (message || '').trim();
  if (!normalized || normalized.includes('```')) {
    return normalized ? [normalized] : [];
  }

  // Mask well-known compound phrases containing "and"/"or" before conjunction splitting
  const protectedPhrases: Array<[RegExp, string]> = [
    [/\btime\s+and\s+work\b/gi, 'time_AND_work'],
    [/\bspeed\s+and\s+distance\b/gi, 'speed_AND_distance'],
    [/\bprofit\s+and\s+loss\b/gi, 'profit_AND_loss'],
    [/\bratio\s+and\s+proportion\b/gi, 'ratio_AND_proportion'],
    [/\bpermutations?\s+and\s+combinations?\b/gi, 'permutations_AND_combinations'],
    [/\bboats?\s+and\s+streams?\b/gi, 'boats_AND_streams'],
    [/\bpipes?\s+and\s+cisterns?\b/gi, 'pipes_AND_cisterns'],
    [/\bactive\s+and\s+passive\b/gi, 'active_AND_passive'],
    [/\bdirect\s+and\s+indirect\b/gi, 'direct_AND_indirect'],
    [/\bstocks?\s+and\s+shares?\b/gi, 'stocks_AND_shares'],
    [/\bsurds?\s+and\s+indices\b/gi, 'surds_AND_indices'],
    [/\bstatement\s+and\s+conclusion\b/gi, 'statement_AND_conclusion'],
    [/\bstatement\s+and\s+assumption\b/gi, 'statement_AND_assumption'],
    [/\bdata\s+structures?\s+and\s+algorithms?\b/gi, 'dsa_AND_combined'],
    [/\btrees?\s+and\s+graphs?\b/gi, 'trees_AND_graphs'],
    [/\barrays?\s+and\s+strings?\b/gi, 'arrays_AND_strings'],
    [/\bstacks?\s+and\s+queues?\b/gi, 'stacks_AND_queues'],
    [/\bbias\s+and\s+variance\b/gi, 'bias_AND_variance'],
    [/\bprecision\s+and\s+recall\b/gi, 'precision_AND_recall'],
  ];

  let masked = normalized;
  for (const [regex, token] of protectedPhrases) {
    masked = masked.replace(regex, token);
  }
  masked = masked.replace(/\bneither\s+[^,.;!?]+?\s+nor\s+[^,.;!?]+/gi, (m: string) =>
    m.replace(/\bnor\b/gi, '_NOR_')
  );

  const restore = (s: string) =>
    s
      .replace(/time_AND_work/g, 'time and work')
      .replace(/speed_AND_distance/g, 'speed and distance')
      .replace(/profit_AND_loss/g, 'profit and loss')
      .replace(/ratio_AND_proportion/g, 'ratio and proportion')
      .replace(/permutations_AND_combinations/g, 'permutations and combinations')
      .replace(/boats_AND_streams/g, 'boats and streams')
      .replace(/pipes_AND_cisterns/g, 'pipes and cisterns')
      .replace(/active_AND_passive/g, 'active and passive')
      .replace(/direct_AND_indirect/g, 'direct and indirect')
      .replace(/stocks_AND_shares/g, 'stocks and shares')
      .replace(/surds_AND_indices/g, 'surds and indices')
      .replace(/statement_AND_conclusion/g, 'statement and conclusion')
      .replace(/statement_AND_assumption/g, 'statement and assumption')
      .replace(/dsa_AND_combined/g, 'data structures and algorithms')
      .replace(/trees_AND_graphs/g, 'trees and graphs')
      .replace(/arrays_AND_strings/g, 'arrays and strings')
      .replace(/stacks_AND_queues/g, 'stacks and queues')
      .replace(/bias_AND_variance/g, 'bias and variance')
      .replace(/precision_AND_recall/g, 'precision and recall')
      .replace(/_NOR_/g, 'nor')
      .trim();

  // Candidate splits on sentence punctuation or task conjunctions
  const sentenceParts = masked
    .split(/(?:[?!;]+|\.(?=\s+[A-Z])|\s+(?:and\s+also|and\s+then|plus|also)\s+|\s+and\s+(?=(?:give|explain|solve|generate|create|show|compute|calculate|check|analyze|analyse|find|build|write|debug|review|help|recommend|make|teach)\b))/i)
    .map(restore)
    .filter((p) => p.length >= 4);

  if (sentenceParts.length <= 1) {
    return [normalized];
  }

  // Merge consecutive clauses only if they share the exact same intent AND non-distinct action
  const merged: string[] = [];
  for (const part of sentenceParts) {
    if (merged.length === 0) {
      merged.push(part);
      continue;
    }
    const prev = merged[merged.length - 1];
    const prevCls = classifySingleClause(prev);
    const curCls = classifySingleClause(part);
    const prevAct = detectTaskAction(prev, prevCls.intent);
    const curAct = detectTaskAction(part, curCls.intent);

    if (prevCls.intent === curCls.intent && prevAct === curAct && part.split(/\s+/).length <= 3) {
      merged[merged.length - 1] = `${prev} and ${part}`;
    } else {
      merged.push(part);
    }
  }

  return merged.length > 0 ? merged : [normalized];
}

export function mapOrchestratorToLegacyIntent(
  result: Omit<IntentClassificationResult, 'legacyIntent'>,
  rawMessage: string
): ChatIntentClassification {
  const m = rawMessage.toLowerCase();
  const primary = result.primaryIntent;
  const anyNeedsRag = result.subTasks.some((t) => t.needsRag);
  const anyNeedsMath = result.subTasks.some((t) => t.needsMathTool);
  const anyNeedsProgress = result.subTasks.some((t) => t.needsProgressTool);
  const anyNeedsDoc = result.subTasks.some((t) => t.needsDocumentRag);
  const anyNeedsCompany = result.subTasks.some((t) => t.needsCompanyRag);

  let intent: ChatIntentClassification['intent'] = 'GENERAL_ACADEMIC';
  if (primary === 'document_based_questions') intent = 'UPLOADED_DOCUMENT';
  else if (primary === 'assessment_assistance') intent = 'STUDENT_PROGRESS';
  else if (primary === 'study_planning') intent = 'STUDY_PLAN';
  else if (primary === 'interview_preparation') {
    intent = m.includes('interview') ? 'INTERVIEW_PREP' : 'COMPANY_PREP';
  } else if (primary === 'verbal_ability') intent = 'ENGLISH_GRAMMAR';
  else if (
    primary === 'programming' ||
    primary === 'data_structures_algorithms' ||
    primary === 'dbms' ||
    primary === 'operating_systems' ||
    primary === 'computer_networks' ||
    primary === 'object_oriented_programming' ||
    primary === 'software_engineering'
  ) {
    intent = 'PROGRAMMING_HELP';
  } else if (
    primary === 'quantitative_aptitude' ||
    primary === 'logical_reasoning' ||
    primary === 'data_interpretation' ||
    primary === 'puzzles'
  ) {
    intent = 'APTITUDE_CONCEPT';
  } else if (primary === 'mathematics') {
    intent = /\b(aptitude|percent|profit|loss|discount|ratio|train)\b/i.test(m)
      ? 'APTITUDE_CONCEPT'
      : 'MATH_CALCULATION';
  } else if (primary === 'artificial_intelligence' || primary === 'machine_learning') {
    intent = 'GENERAL_ACADEMIC';
  }

  return {
    intent,
    domain: ORCHESTRATOR_INTENT_CATALOG[primary].domain,
    needsRag: anyNeedsRag,
    needsMathTool: anyNeedsMath,
    needsProgressTool: anyNeedsProgress,
    needsDocumentRag: anyNeedsDoc,
    needsCompanyRag: anyNeedsCompany,
  };
}

/**
 * Full Week 2 Task 1 Intent Classifier & Multi-Intent Decomposer.
 * Supports all 21 domains/tasks and multi-part prompts while remaining
 * backward-compatible with ChatIntentClassification.
 */
export function classifyAndDecomposeIntent(
  message: string,
  pageContext?: PageContextPayload,
  hasAttachments?: boolean
): IntentClassificationResult {
  const clauses = splitMultiIntentClauses(message);
  const subTasks: ClassifiedSubTask[] = clauses.map((clause, index) => {
    const cls = classifySingleClause(clause, pageContext, hasAttachments && index === 0);
    const meta = ORCHESTRATOR_INTENT_CATALOG[cls.intent];
    const action = detectTaskAction(clause, cls.intent);
    const requestedCount = extractRequestedCount(clause);
    const topicHint = extractTopicHint(clause);

    const supportingAgents: SpecialistAgentName[] = [];
    if (meta.needsRag && meta.primaryAgent !== 'RagAgent') {
      supportingAgents.push('RagAgent');
    }
    if (cls.secondaryIntents.includes('video_explanation') && meta.primaryAgent !== 'WhiteboardAgent') {
      supportingAgents.push('WhiteboardAgent');
    }
    if (action === 'PRACTICE' && meta.primaryAgent !== 'AptitudeAgent') {
      supportingAgents.push('AptitudeAgent');
    }

    const needsMathTool =
      cls.intent === 'mathematics' ||
      cls.intent === 'quantitative_aptitude' ||
      cls.intent === 'data_interpretation' ||
      action === 'SOLVE_MATH' ||
      Boolean(action === 'PRACTICE' && /logarithm|percent|interest|profit|ratio|equation|algebra|probab/i.test(clause));

    const needsProgressTool =
      cls.intent === 'assessment_assistance' ||
      cls.intent === 'study_planning';

    const needsDocumentRag = cls.intent === 'document_based_questions' || Boolean(hasAttachments);
    const needsCompanyRag = cls.intent === 'interview_preparation';

    // Fixed Week 1 gap: Programming / DSA / Core CS / AI / ML now always enable RAG when conceptual
    const needsRag =
      meta.needsRag &&
      action !== 'DEBUG_CODE' &&
      !needsProgressTool &&
      !needsDocumentRag;

    const primaryAgent: SpecialistAgentName =
      action === 'VIDEO_EXPLAIN'
        ? 'WhiteboardAgent'
        : action === 'PRACTICE' &&
          ['quantitative_aptitude', 'logical_reasoning', 'data_interpretation', 'puzzles', 'mathematics'].includes(cls.intent)
        ? 'AptitudeAgent'
        : meta.primaryAgent;

    return {
      taskId: `task-${index + 1}`,
      subQuery: clause,
      intent: cls.intent,
      intentLabel: meta.label,
      secondaryIntents: cls.secondaryIntents,
      taskAction: action,
      primaryAgent,
      supportingAgents: Array.from(new Set(supportingAgents)),
      ragCategory: meta.defaultRagCategory || pageContext?.category,
      requestedCount,
      topicHint,
      needsRag,
      needsMathTool,
      needsProgressTool,
      needsDocumentRag,
      needsCompanyRag,
      confidence: cls.confidence,
    };
  });

  // Also synthesize a sub-task if single clause asks for video alongside domain concept explanation
  const rawResult: Omit<IntentClassificationResult, 'legacyIntent'> = {
    primaryIntent: subTasks[0]?.intent || 'concept_explanation',
    primaryLabel: subTasks[0]?.intentLabel || 'Concept explanation',
    detectedIntents: Array.from(
      new Set(
        subTasks.flatMap((t) => [t.intent, ...t.secondaryIntents])
      )
    ),
    isMultiIntent:
      subTasks.length > 1 ||
      subTasks.some((t) => t.secondaryIntents.includes('video_explanation')),
    subTasks,
  };

  return {
    ...rawResult,
    legacyIntent: mapOrchestratorToLegacyIntent(rawResult, message),
  };
}
