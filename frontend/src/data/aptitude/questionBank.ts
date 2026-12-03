import { ALL_MASTERY_PRACTICE_QUESTIONS, ALL_MASTERY_TOPICS } from './masteryGuideAll';

export interface BankQuestion {
  id: string;
  categoryId: 'quantitative' | 'logical' | 'verbal' | 'data-interpretation' | 'puzzles';
  chapterId: string;
  topicId: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  questionType: 'MCQ' | 'NUMERICAL' | 'ASSERTION_REASON' | 'DATA_INTERPRETATION' | 'PUZZLE';
  statement: string;
  options: { id: string; text: string }[];
  correctAnswer: string; // 'A', 'B', 'C', 'D'
  explanation: string;
  shortcut: string;
  marks: number;
  negativeMarks: number;
  estimatedSeconds: number;
  verifiedSource: string;
  companyTags: string[];
}

const OPTION_IDS = ['A', 'B', 'C', 'D'];

export const APTITUDE_QUESTION_BANK: BankQuestion[] = ALL_MASTERY_PRACTICE_QUESTIONS.map((q) => {
  const topicMeta = ALL_MASTERY_TOPICS.find((t) =>
    q.topicId ? t.id === q.topicId : t.unitId === q.unitId && t.number === q.topicNumber
  );
  const categoryId: BankQuestion['categoryId'] =
    q.topicNumber === 6
      ? 'puzzles'
      : q.unitId === 'unit-1'
      ? 'logical'
      : 'quantitative';

  const difficulty: BankQuestion['difficulty'] =
    q.unitId === 'unit-3' ? 'Intermediate' : 'Beginner';

  return {
    id: `mastery-q-${q.id}`,
    categoryId,
    chapterId: topicMeta?.id || `topic-${q.topicNumber}`,
    topicId: topicMeta?.id || `topic-${q.topicNumber}`,
    difficulty,
    questionType: q.topicNumber === 6 ? 'PUZZLE' : 'MCQ',
    statement: q.question,
    options: q.options.map((opt, idx) => ({
      id: OPTION_IDS[idx] || String.fromCharCode(65 + idx),
      text: opt,
    })),
    correctAnswer: OPTION_IDS[q.correctAnswer] || 'A',
    explanation: q.explanation,
    shortcut: `Refer to Chapter ${q.topicNumber} (${topicMeta?.shortTitle || q.topicTag}) tricks & tips.`,
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 60,
    verifiedSource: `Aptitude Mastery Guide (${q.topicTag})`,
    companyTags: ['TCS NQT', 'Infosys', 'GATE', 'Placement Core'],
  };
});
