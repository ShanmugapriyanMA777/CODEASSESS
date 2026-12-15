import { ALL_MASTERY_PRACTICE_QUESTIONS, ALL_MASTERY_TOPICS } from './masteryGuideAll';
import { PRACTICE_BANK_300 } from './practiceBank300Data';

export interface BankQuestion {
  id: string;
  categoryId: 'quantitative' | 'logical' | 'verbal' | 'data-interpretation' | 'puzzles';
  chapterId: string;
  topicId: string;
  unitId?: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';
  topicTag?: string;
  modeTag?: 'Basic' | 'Scenario';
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

export const PRACTICE_BANK_QUESTIONS: BankQuestion[] = PRACTICE_BANK_300.map((q) => {
  const categoryId: BankQuestion['categoryId'] =
    q.unitId === 'unit-1'
      ? q.topicId === 'puzzles'
        ? 'puzzles'
        : 'logical'
      : 'quantitative';

  const difficulty: BankQuestion['difficulty'] =
    q.unitId === 'unit-3' || q.modeTag === 'Scenario' ? 'Intermediate' : 'Beginner';

  return {
    id: q.id,
    categoryId,
    chapterId: q.topicId,
    topicId: q.topicId,
    unitId: q.unitId,
    topicTag: q.topic,
    modeTag: q.modeTag,
    difficulty,
    questionType: q.topicId === 'puzzles' ? 'PUZZLE' : 'MCQ',
    statement: q.statement,
    options: q.options.map((opt, idx) => ({
      id: OPTION_IDS[idx] || String.fromCharCode(65 + idx),
      text: opt,
    })),
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    shortcut: '',
    marks: 1.0,
    negativeMarks: 0.25,
    estimatedSeconds: 60,
    verifiedSource: `Unit ${q.unitNumber} · ${q.topic}`,
    companyTags: [q.modeTag, `Unit ${q.unitNumber}`, 'Practice Bank'],
  };
});

const LEGACY_MASTERY_QUESTIONS: BankQuestion[] = ALL_MASTERY_PRACTICE_QUESTIONS.map((q) => {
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
    q.unitId === 'unit-3' || q.unitId === 'unit-4' || q.unitId === 'unit-5'
      ? 'Intermediate'
      : 'Beginner';

  return {
    id: `mastery-q-${q.id}`,
    categoryId,
    chapterId: topicMeta?.id || `topic-${q.topicNumber}`,
    topicId: topicMeta?.id || `topic-${q.topicNumber}`,
    unitId: q.unitId,
    topicTag: topicMeta?.shortTitle || q.topicTag,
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
    companyTags: ['TCS NQT', 'Infosys', 'Placement Core'],
  };
});

export const APTITUDE_QUESTION_BANK: BankQuestion[] = [
  ...PRACTICE_BANK_QUESTIONS,
  ...LEGACY_MASTERY_QUESTIONS,
];
