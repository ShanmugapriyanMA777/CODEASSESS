import { APTITUDE_CATEGORIES } from './categories';
import { QUANTITATIVE_CHAPTERS } from './chapters/quantitative';
import { LOGICAL_CHAPTERS } from './chapters/logical';
import { VERBAL_CHAPTERS } from './chapters/verbal';
import { DATA_INTERPRETATION_CHAPTERS } from './chapters/dataInterpretation';
import { PUZZLES_CHAPTERS } from './chapters/puzzles';
import { APTITUDE_QUESTION_BANK, BankQuestion } from './questionBank';
import { AptitudeChapter, AptitudeLesson, AptitudeCategoryKey } from './types';

export * from './types';
export * from './categories';
export * from './questionBank';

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

export function getChapterById(categoryId: AptitudeCategoryKey, chapterId: string): AptitudeChapter | undefined {
  const chapters = getCategoryChapters(categoryId);
  return chapters.find((ch) => ch.id === chapterId);
}

/**
 * Generate a 20-question mock test pool for a topic or category.
 * If the bank has fewer than requested, it repeats or pads logically to guarantee 20 questions.
 */
export function getMockQuestions(
  categoryKey?: AptitudeCategoryKey | 'all',
  topicId?: string,
  targetCount: number = 20
): BankQuestion[] {
  let filtered = APTITUDE_QUESTION_BANK;

  if (categoryKey && categoryKey !== 'all' && categoryKey !== 'full-assessment') {
    filtered = filtered.filter((q) => q.categoryId === categoryKey);
  }

  if (topicId) {
    const topicFiltered = filtered.filter((q) => q.topicId === topicId || q.chapterId === topicId);
    if (topicFiltered.length > 0) {
      filtered = topicFiltered;
    }
  }

  if (filtered.length === 0) {
    filtered = APTITUDE_QUESTION_BANK;
  }

  // Shuffle and expand to target count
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
 * Generate 100 questions for the Grand Full Assessment
 * Config: 30 Quant, 25 Logical, 20 Verbal, 15 DI, 10 Puzzles = 100 questions
 */
export function getGrandAssessmentQuestions(): BankQuestion[] {
  const quant = getMockQuestions('quantitative', undefined, 30);
  const logical = getMockQuestions('logical', undefined, 25);
  const verbal = getMockQuestions('verbal', undefined, 20);
  const di = getMockQuestions('data-interpretation', undefined, 15);
  const puzzles = getMockQuestions('puzzles', undefined, 10);

  return [...quant, ...logical, ...verbal, ...di, ...puzzles];
}
