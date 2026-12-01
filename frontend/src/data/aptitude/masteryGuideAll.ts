import {
  GuideUnitKey,
  MasteryPracticeQuestion,
  MasteryTopic,
  QuickRevisionRow,
} from './masteryGuideTypes';
import { UNIT1_DEDUCTIVE_TOPICS } from './unit1DeductiveData';
import { UNIT1_INDUCTIVE_TOPICS } from './unit1InductiveData';
import { UNIT2_FOUNDATIONAL_TOPICS } from './unit2FoundationalData';
import { UNIT3_MODERATE_TOPICS } from './unit3ModerateData';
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

export const UNIT1_TOPICS: MasteryTopic[] = [
  ...UNIT1_DEDUCTIVE_TOPICS,
  ...UNIT1_INDUCTIVE_TOPICS,
];

export const UNIT2_TOPICS: MasteryTopic[] = UNIT2_FOUNDATIONAL_TOPICS;
export const UNIT3_TOPICS: MasteryTopic[] = UNIT3_MODERATE_TOPICS;

export const ALL_MASTERY_TOPICS: MasteryTopic[] = [
  ...UNIT1_TOPICS,
  ...UNIT2_TOPICS,
  ...UNIT3_TOPICS,
];

export const ALL_MASTERY_PRACTICE_QUESTIONS: MasteryPracticeQuestion[] = [
  ...PRACTICE_SET_A_QUESTIONS,
  ...PRACTICE_SET_B_QUESTIONS,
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
};

export function getTopicsForUnit(unitScope: GuideUnitKey | 'all'): MasteryTopic[] {
  return UNIT_TOPICS_MAP[unitScope] || ALL_MASTERY_TOPICS;
}

export function getMasteryTopicById(topicId?: string): MasteryTopic | undefined {
  if (!topicId) return undefined;
  return ALL_MASTERY_TOPICS.find((t) => t.id === topicId);
}

export function getRevisionRowsForUnit(unitScope: GuideUnitKey | 'all'): QuickRevisionRow[] {
  if (unitScope === 'unit-1') return REASONING_TOOLKIT_ROWS;
  if (unitScope === 'unit-2') return FORMULA_SHEET_ROWS.filter((r) => r.unitId === 'unit-2');
  if (unitScope === 'unit-3') return FORMULA_SHEET_ROWS.filter((r) => r.unitId === 'unit-3');
  return ALL_QUICK_REVISION_ROWS;
}

export function getPracticeForTopic(topicNumber: number): MasteryPracticeQuestion[] {
  return ALL_MASTERY_PRACTICE_QUESTIONS.filter((q) => q.topicNumber === topicNumber);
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
