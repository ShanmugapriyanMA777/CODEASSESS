import { APTITUDE_CATEGORIES } from './categories';
import { QUANTITATIVE_CHAPTERS } from './chapters/quantitative';
import { LOGICAL_CHAPTERS } from './chapters/logical';
import { VERBAL_CHAPTERS } from './chapters/verbal';
import { DATA_INTERPRETATION_CHAPTERS } from './chapters/dataInterpretation';
import { PUZZLES_CHAPTERS } from './chapters/puzzles';
import { APTITUDE_QUESTION_BANK, PRACTICE_BANK_QUESTIONS, BankQuestion } from './questionBank';
import { resolveTopicId } from './masteryGuideAll';
import { AptitudeChapter, AptitudeLesson, AptitudeCategoryKey } from './types';

export * from './types';
export * from './categories';
export * from './questionBank';
export * from './practiceBank300Data';
export * from './masteryGuideAll';

export const ALL_CHAPTERS_MAP: Record<AptitudeCategoryKey, AptitudeChapter[]> = {
  quantitative: QUANTITATIVE_CHAPTERS,
  logical: LOGICAL_CHAPTERS,
  verbal: VERBAL_CHAPTERS,
  'data-interpretation': DATA_INTERPRETATION_CHAPTERS,
  'unit-4-quant': [],
  'unit-5-quant': [],
  puzzles: PUZZLES_CHAPTERS,
  'full-assessment': [],
};

export function getCategoryChapters(categoryKey: AptitudeCategoryKey): AptitudeChapter[] {
  return ALL_CHAPTERS_MAP[categoryKey] || [];
}

export function getAllLessons(): AptitudeLesson[] {
  const lessons: AptitudeLesson[] = [];
  Object.values(ALL_CHAPTERS_MAP).forEach((chapters) => {
    chapters.forEach((ch) => {
      ch.lessons.forEach((l) => lessons.push(l));
    });
  });
  return lessons;
}

export function getLessonById(lessonId: string): AptitudeLesson | undefined {
  return getAllLessons().find((l) => l.id === lessonId);
}

export function getChapterById(
  categoryId: AptitudeCategoryKey,
  chapterId: string
): AptitudeChapter | undefined {
  const chapters = getCategoryChapters(categoryId);
  return chapters.find((ch) => ch.id === chapterId);
}

/**
 * Generate a mock test pool for a topic, category, or unit from Practice Sets A & B.
 */
export function getMockQuestions(
  categoryKey?: AptitudeCategoryKey | 'all',
  topicId?: string,
  targetCount: number = 20
): BankQuestion[] {
  let filtered = APTITUDE_QUESTION_BANK;

  if (categoryKey && categoryKey !== 'all' && categoryKey !== 'full-assessment') {
    if (categoryKey === 'data-interpretation') {
      filtered = filtered.filter((q) => q.unitId === 'unit-3');
    } else if (categoryKey === 'unit-4-quant') {
      filtered = filtered.filter(
        (q) => q.unitId === 'unit-4' || q.topicTag === 'Ages' || q.topicTag === 'Speed, Time & Distance'
      );
    } else if (categoryKey === 'unit-5-quant') {
      filtered = filtered.filter((q) => q.unitId === 'unit-5');
    } else if (categoryKey === 'puzzles') {
      filtered = filtered.filter((q) => q.unitId === 'unit-1' || q.categoryId === 'puzzles');
    } else if (categoryKey === 'logical') {
      filtered = filtered.filter((q) => q.unitId === 'unit-1');
    } else if (categoryKey === 'quantitative') {
      filtered = filtered.filter((q) => q.unitId === 'unit-2' || q.unitId === 'unit-3');
    } else {
      filtered = filtered.filter((q) => q.categoryId === categoryKey);
    }
  }

  if (topicId) {
    const canonId = resolveTopicId(topicId) || topicId;
    const topicFiltered = filtered.filter((q) => q.topicId === canonId || q.chapterId === canonId);
    if (topicFiltered.length > 0) {
      filtered = topicFiltered;
    }
  }

  if (filtered.length === 0) {
    filtered = APTITUDE_QUESTION_BANK;
  }

  const shuffled = [...filtered].sort(() => 0.5 - Math.random());
  const result: BankQuestion[] = [];

  for (let i = 0; i < targetCount; i++) {
    const baseQ = shuffled[i % shuffled.length];
    result.push({
      ...baseQ,
      id: `${baseQ.id}-mock-${i + 1}`,
    });
  }

  return result;
}

/**
 * Retrieve structured mock questions directly from the 300-question 24SD311 Practice Question Bank.
 * Preserves sequential order when count is omitted (for full unit or full 300-Q bank tests).
 */
export function getUnitMockQuestions(
  unitScope: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5' | 'all',
  targetCount?: number,
  shuffle: boolean = false,
  topicLabel?: string
): BankQuestion[] {
  let pool: BankQuestion[] =
    unitScope === 'unit-4'
      ? APTITUDE_QUESTION_BANK.filter(
          (q) => q.unitId === 'unit-4' || q.topicTag === 'Ages' || q.topicTag === 'Speed, Time & Distance'
        )
      : unitScope === 'unit-5'
      ? APTITUDE_QUESTION_BANK.filter((q) => q.unitId === 'unit-5')
      : PRACTICE_BANK_QUESTIONS;

  if (unitScope !== 'all' && unitScope !== 'unit-4' && unitScope !== 'unit-5') {
    pool = pool.filter((q) => q.unitId === unitScope);
  }
  if (topicLabel) {
    pool = pool.filter((q) => q.topicTag === topicLabel);
  }

  const working = shuffle ? [...pool].sort(() => 0.5 - Math.random()) : [...pool];
  const limit = targetCount && targetCount > 0 ? Math.min(targetCount, working.length) : working.length;

  return working.slice(0, limit).map((q, idx) => ({
    ...q,
    id: `${q.id}-run-${idx + 1}`,
  }));
}

/**
 * Generate 100 balanced mock questions across Units 1, 2 & 3 from the 300-Q Practice Bank.
 */
export function getGrandAssessmentQuestions(): BankQuestion[] {
  const unit1 = getUnitMockQuestions('unit-1', 34, true);
  const unit2 = getUnitMockQuestions('unit-2', 33, true);
  const unit3 = getUnitMockQuestions('unit-3', 33, true);
  return [...unit1, ...unit2, ...unit3];
}

export { APTITUDE_CATEGORIES };
