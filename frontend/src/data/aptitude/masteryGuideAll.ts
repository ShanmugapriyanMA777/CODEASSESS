import {
  GuideUnitKey,
  MasteryPracticeQuestion,
  MasteryTopic,
  QuickRevisionRow,
  TopicVideoLesson,
  TopicVisualSpec,
} from './masteryGuideTypes';
import { UNIT1_DEDUCTIVE_TOPICS } from './unit1DeductiveData';
import { UNIT1_INDUCTIVE_TOPICS } from './unit1InductiveData';
import { UNIT2_FOUNDATIONAL_TOPICS } from './unit2FoundationalData';
import { UNIT3_MODERATE_TOPICS } from './unit3ModerateData';
import { UNIT4_ADVANCED_TOPICS, UNIT4_PRACTICE_QUESTIONS } from './unit4AdvancedData';
import { UNIT5_ADVANCED_TOPICS, UNIT5_PRACTICE_QUESTIONS } from './unit5AdvancedData';
import { TOPIC_VISUAL_SPECS } from './topicVisualSpecs';
import {
  MASTERY_UNITS,
  GUIDE_OVERVIEW_STEPS,
  SUGGESTED_STUDY_PLAN,
  GOLDEN_RULES,
  FORMULA_SHEET_ROWS,
  REASONING_TOOLKIT_ROWS,
  TEN_WEEK_MASTERY_PLAN,
  EXAM_HALL_TIPS,
} from './masteryRevisionData';
import { PRACTICE_SET_A_QUESTIONS } from './practiceSetAData';
import { PRACTICE_SET_B_QUESTIONS } from './practiceSetBData';

export * from './masteryGuideTypes';
export * from './masteryRevisionData';
export * from './practiceSetAData';
export * from './practiceSetBData';
export { TOPIC_VISUAL_SPECS };

const TOPIC_YOUTUBE_VIDEOS: Record<string, string> = {
  // Unit 1: Logical Reasoning
  'deductive-reasoning': '8gluZVA9L_Q', // Objective Reasoning in Logical Reasoning
  'blood-relations': 'JnxibbLc5AA',
  'directional-sense': 'urQ0P58v0uI',
  puzzles: '_86C0VJY0yk',
  'selection-tables': 'XBDqcdiQ9qs',
  coding: '4al8Y-d6kn8',
  'logical-word-sequence': 'YOsCogz5CU4',
  'data-sufficiency': '7sCWJdT2kVU',
  // Unit 2: Foundational Quantitative Aptitude
  divisibility: 'ZuT5-oItbZA',
  hcf: 'qhr-Ty8Bi9o',
  lcm: 'Cna1vWqkFYs',
  'numbers-basics': 'QSyTXNoiRY8',
  'decimal-fractions': 'kmfIuxsjwHY',
  'powers-exponents': '85NCtdt4CuA',
  // Unit 3: Engineering / Moderate Quantitative Aptitude
  'profit-and-loss': 'skMlUkY4zeo',
  'simple-interest': 'eS-AFyiBgmI',
  'compound-interest': 'keLRToJKFVI',
  logarithms: 'uUngYI7ZjkE',
  'permutations-and-combinations': 'ayzF4-W9xoA',
  probability: 'QrbiRyHfTd0',
  'number-system-advanced': 'qaIRdY0hWwo',
  percentage: 'iC-2edlB8b4',
  // Unit 5: Quantitative Aptitude – Advanced Problems II
  'surds-and-indices': 'ggm4bnSmWYk',
  'boats-and-streams': 'Xtdxt9lpE9Y',
  'pipes-and-cisterns': '_vcjbxxXUUI',
  'allegation-and-mixtures': 'HvnmMiqYwe4',
};

const TOPIC_YOUTUBE_VIDEO_SERIES: Record<string, TopicVideoLesson[]> = {
  // Unit 4: Quantitative Aptitude – Advanced Problems I (Basic + Advanced two-part lectures)
  'problems-on-ages': [
    {
      videoId: '0QgbkoMCB4k',
      label: 'Part 1 · Basic Concepts',
      title: 'Problems on Ages — Basic',
      level: 'basic',
    },
    {
      videoId: 'vCmxMSPTEB8',
      label: 'Part 2 · Advanced Problems',
      title: 'Problems on Ages — Advance Problems',
      level: 'advanced',
    },
  ],
  'speed-time-distance': [
    {
      videoId: 'gwIS-kGnFlQ',
      label: 'Part 1 · Basic Concepts',
      title: 'Speed, Time & Distance — Basic',
      level: 'basic',
    },
    {
      videoId: 'ZrM6yJWahe4',
      label: 'Part 2 · Advanced Problems',
      title: 'Speed, Time & Distance — Advance',
      level: 'advanced',
    },
  ],
  'arithmetic-progression': [
    {
      videoId: 'kLEAaHaMwcs',
      label: 'Part 1 · Basic Concepts',
      title: 'Arithmetic Progression — Basic',
      level: 'basic',
    },
    {
      videoId: '5JXcH0T7KFA',
      label: 'Part 2 · Advanced Problems',
      title: 'Arithmetic Progression — Advance',
      level: 'advanced',
    },
  ],
  'ratio-and-proportion': [
    {
      videoId: 'XZNgp3S56AE',
      label: 'Part 1 · Basic Concepts',
      title: 'Ratio & Proportion — Basic',
      level: 'basic',
    },
    {
      videoId: 'rVD5F4l-B7Q',
      label: 'Part 2 · Advanced Problems',
      title: 'Ratio & Proportion — Advance',
      level: 'advanced',
    },
  ],
};

function resolveTopicVideos(topic: MasteryTopic): TopicVideoLesson[] | undefined {
  const series = TOPIC_YOUTUBE_VIDEO_SERIES[topic.id];
  if (series && series.length > 0) return series;
  const single = TOPIC_YOUTUBE_VIDEOS[topic.id];
  if (!single) return undefined;
  return [
    {
      videoId: single,
      label: 'Video Lesson',
      title: `${topic.shortTitle} — Concept Walkthrough`,
    },
  ];
}

function attachVisuals(topics: MasteryTopic[]): MasteryTopic[] {
  return topics.map((t) => {
    const youtubeVideos = resolveTopicVideos(t);
    return {
      ...t,
      visual: TOPIC_VISUAL_SPECS[t.id],
      youtubeVideoId: youtubeVideos?.[0]?.videoId,
      youtubeVideos,
    };
  });
}

export const UNIT1_TOPICS: MasteryTopic[] = attachVisuals([
  ...UNIT1_DEDUCTIVE_TOPICS,
  ...UNIT1_INDUCTIVE_TOPICS,
]);

export const UNIT2_TOPICS: MasteryTopic[] = attachVisuals(UNIT2_FOUNDATIONAL_TOPICS);
export const UNIT3_TOPICS: MasteryTopic[] = attachVisuals(
  [...UNIT3_MODERATE_TOPICS].sort((a, b) => a.number - b.number)
);
export const UNIT4_TOPICS: MasteryTopic[] = attachVisuals(UNIT4_ADVANCED_TOPICS);
export const UNIT5_TOPICS: MasteryTopic[] = attachVisuals(UNIT5_ADVANCED_TOPICS);

export const ALL_MASTERY_TOPICS: MasteryTopic[] = [
  ...UNIT1_TOPICS,
  ...UNIT2_TOPICS,
  ...UNIT3_TOPICS,
  ...UNIT4_TOPICS,
  ...UNIT5_TOPICS,
];

export const ALL_MASTERY_PRACTICE_QUESTIONS: MasteryPracticeQuestion[] = [
  ...PRACTICE_SET_A_QUESTIONS,
  ...PRACTICE_SET_B_QUESTIONS,
  ...UNIT4_PRACTICE_QUESTIONS,
  ...UNIT5_PRACTICE_QUESTIONS,
];

export const ALL_QUICK_REVISION_ROWS: QuickRevisionRow[] = [
  ...REASONING_TOOLKIT_ROWS,
  ...FORMULA_SHEET_ROWS,
];

export const UNIT_TOPICS_MAP: Record<GuideUnitKey | 'all', MasteryTopic[]> = {
  all: ALL_MASTERY_TOPICS,
  'unit-1': UNIT1_TOPICS,
  'unit-2': UNIT2_TOPICS,
  'unit-3': UNIT3_TOPICS,
  'unit-4': UNIT4_TOPICS,
  'unit-5': UNIT5_TOPICS,
};

const LEGACY_TOPIC_ALIASES: Record<string, string> = {
  'coding-deductive': 'deductive-reasoning',
  'objective-reasoning': 'deductive-reasoning',
  'coding-logic': 'coding',
  'coding-patterns-series': 'inductive-reasoning',
  'pattern-recognition': 'inductive-reasoning',
  'analytical-classification': 'inductive-reasoning',
  'alphabetic-reasoning': 'inductive-reasoning',
  'hcf-and-lcm': 'hcf',
  'number-system': 'numbers-basics',
  'decimals-and-powers': 'decimal-fractions',
  'decimals': 'decimal-fractions',
  'powers': 'powers-exponents',
  'exponents': 'powers-exponents',
  ages: 'problems-on-ages',
  'problems-ages': 'problems-on-ages',
  std: 'speed-time-distance',
  'time-speed-distance': 'speed-time-distance',
  'speed-and-distance': 'speed-time-distance',
  ap: 'arithmetic-progression',
  'arithmetic-progressions': 'arithmetic-progression',
  ratio: 'ratio-and-proportion',
  proportion: 'ratio-and-proportion',
  'ratio-proportion': 'ratio-and-proportion',
  surds: 'surds-and-indices',
  indices: 'surds-and-indices',
  'surds-indices': 'surds-and-indices',
  boats: 'boats-and-streams',
  'boats-streams': 'boats-and-streams',
  pipes: 'pipes-and-cisterns',
  'pipes-cisterns': 'pipes-and-cisterns',
  allegation: 'allegation-and-mixtures',
  alligation: 'allegation-and-mixtures',
  'alligation-and-mixtures': 'allegation-and-mixtures',
  mixtures: 'allegation-and-mixtures',
};

export function resolveTopicId(rawId?: string): string | undefined {
  if (!rawId) return undefined;
  return LEGACY_TOPIC_ALIASES[rawId] || rawId;
}

export function getTopicsForUnit(unitScope: GuideUnitKey | 'all'): MasteryTopic[] {
  return UNIT_TOPICS_MAP[unitScope] || ALL_MASTERY_TOPICS;
}

export function getMasteryTopicById(topicId?: string): MasteryTopic | undefined {
  const canonical = resolveTopicId(topicId);
  if (!canonical) return undefined;
  return ALL_MASTERY_TOPICS.find((t) => t.id === canonical);
}

export function getVisualForTopic(topicId: string): TopicVisualSpec | undefined {
  const canonical = resolveTopicId(topicId) || topicId;
  return TOPIC_VISUAL_SPECS[canonical];
}

export function getRevisionRowsForUnit(unitScope: GuideUnitKey | 'all'): QuickRevisionRow[] {
  if (unitScope === 'unit-1') return REASONING_TOOLKIT_ROWS;
  if (unitScope === 'unit-2') return FORMULA_SHEET_ROWS.filter((r) => r.unitId === 'unit-2');
  if (unitScope === 'unit-3') return FORMULA_SHEET_ROWS.filter((r) => r.unitId === 'unit-3');
  if (unitScope === 'unit-4') return FORMULA_SHEET_ROWS.filter((r) => r.unitId === 'unit-4');
  if (unitScope === 'unit-5') return FORMULA_SHEET_ROWS.filter((r) => r.unitId === 'unit-5');
  return ALL_QUICK_REVISION_ROWS;
}

export function getPracticeForTopic(
  topicNumber: number,
  topicId?: string,
  unitScope?: GuideUnitKey | 'all'
): MasteryPracticeQuestion[] {
  const pool =
    unitScope && unitScope !== 'all'
      ? ALL_MASTERY_PRACTICE_QUESTIONS.filter((q) => q.unitId === unitScope)
      : ALL_MASTERY_PRACTICE_QUESTIONS;

  if (topicId) {
    const byId = pool.filter((q) => q.topicId === topicId);
    if (byId.length > 0) return byId;
  }
  return pool.filter((q) => !q.topicId && q.topicNumber === topicNumber);
}

export function getPracticeForUnit(unitScope: GuideUnitKey | 'all'): MasteryPracticeQuestion[] {
  if (unitScope === 'all') return ALL_MASTERY_PRACTICE_QUESTIONS;
  return ALL_MASTERY_PRACTICE_QUESTIONS.filter((q) => q.unitId === unitScope);
}

export function getUnitMeta(unitId: GuideUnitKey) {
  return MASTERY_UNITS.find((u) => u.id === unitId) || MASTERY_UNITS[0];
}

export {
  MASTERY_UNITS,
  GUIDE_OVERVIEW_STEPS,
  SUGGESTED_STUDY_PLAN,
  GOLDEN_RULES,
  FORMULA_SHEET_ROWS,
  REASONING_TOOLKIT_ROWS,
  TEN_WEEK_MASTERY_PLAN,
  EXAM_HALL_TIPS,
};
