import { APTITUDE_CATEGORIES } from './categories';
import { QUANTITATIVE_CHAPTERS } from './chapters/quantitative';
import { LOGICAL_CHAPTERS } from './chapters/logical';
import { VERBAL_CHAPTERS } from './chapters/verbal';
import { DATA_INTERPRETATION_CHAPTERS } from './chapters/dataInterpretation';
import { PUZZLES_CHAPTERS } from './chapters/puzzles';
import { APTITUDE_QUESTION_BANK, BankQuestion } from './questionBank';
import { resolveTopicId } from './masteryGuideAll';
import { AptitudeChapter, AptitudeLesson, AptitudeCategoryKey } from './types';

export * from './types';
export * from './categories';
export * from './questionBank';
export * from './masteryGuideAll';

export const ALL_CHAPTERS_MAP: Record<AptitudeCategoryKey, AptitudeChapter[]> = {
  quantitative: QUANTITATIVE_CHAPTERS,
  logical: LOGICAL_CHAPTERS,
  verbal: VERBAL_CHAPTERS,
  'data-interpretation': DATA_INTERPRETATION_CHAPTERS,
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
      // Maps to Unit 3 Engineering Maths (Ch 20–24)
      filtered = filtered.filter((q) => {
        const num = Number(q.id.replace('mastery-q-', ''));
        return num >= 234;
      });
    } else if (categoryKey === 'puzzles') {
      filtered = filtered.filter((q) => q.categoryId === 'logical' || q.categoryId === 'puzzles');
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
 * Generate 100 questions across Units 1, 2 & 3 (Practice Sets A & B).
 */
export function getGrandAssessmentQuestions(): BankQuestion[] {
  const unit1 = getMockQuestions('logical', undefined, 50);
  const unit2And3 = getMockQuestions('quantitative', undefined, 50);
  return [...unit1, ...unit2And3];
}

export { APTITUDE_CATEGORIES };
