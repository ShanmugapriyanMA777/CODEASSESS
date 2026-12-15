export type AptitudeCategoryKey = 
  | 'quantitative' 
  | 'logical' 
  | 'verbal' 
  | 'data-interpretation' 
  | 'unit-4-quant'
  | 'unit-5-quant'
  | 'puzzles' 
  | 'full-assessment';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface SolvedProblem {
  id: string;
  problemStatement: string;
  givenInfo: string[];
  requiredCalculation: string;
  formulaSelection: string;
  stepByStepSolution: string[];
  shortcutMethod: string;
  finalAnswer: string;
  whyShortcutWorks: string;
}

export interface TryYourselfProblem {
  id: string;
  problemStatement: string;
  options: { id: string; text: string }[];
  correctOption: string;
  hint: string;
  solution: string;
  shortcut: string;
}

export interface ShortcutTechnique {
  title: string;
  formulaOrRule: string;
  howToApply: string;
  mentalMathExample: string;
  timeSaved: string;
}

export interface PracticeQuestion {
  id: string;
  level: DifficultyLevel;
  question: string;
  options: { id: string; text: string }[];
  correctOption: string;
  explanation: string;
  shortcut?: string;
  companyTags?: string[];
}

export interface FormulaItem {
  name: string;
  formula: string;
  explanation: string;
  whereUsed: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface AptitudeLesson {
  id: string;
  chapterId: string;
  categoryId: AptitudeCategoryKey;
  title: string;
  readTimeMinutes: number;
  difficulty: DifficultyLevel;
  marksWeightage: string;
  recommendedFor: string[];
  
  // 1. Topic Introduction & Objectives
  introduction: string;
  learningObjectives: string[];
  
  // 2. Conceptual Explanation
  conceptualExplanation: string[];
  fundamentalDefinitions: { term: string; definition: string }[];
  typesAndClassifications: { title: string; description: string; examples?: string }[];
  
  // 3. Formulas
  importantFormulas: FormulaItem[];
  formulaExplanations: string[];
  
  // 4. Solved Problems (Min 5)
  solvedExamples: SolvedProblem[];
  
  // 5. Try Yourself Interactive Problem
  tryYourself: TryYourselfProblem;
  
  // 6. Shortcut Techniques (Min 3)
  shortcutTechniques: ShortcutTechnique[];
  
  // 7. Applications & Common Traps
  realLifeApplications: string[];
  commonMistakes: { mistake: string; correction: string; tip: string }[];
  
  // 8. Practice Questions (Graded)
  practiceQuestions: PracticeQuestion[];
  
  // 9. Quick Revision & Summary
  formulaRevisionSheet: { category: string; formulas: string[] }[];
  topicSummary: string[];
  faqs: FAQItem[];
}

export interface AptitudeChapter {
  id: string;
  categoryId: AptitudeCategoryKey;
  title: string;
  description: string;
  iconName: string;
  order: number;
  totalQuestions: number;
  estimatedHours: number;
  lessons: AptitudeLesson[];
}

export interface AptitudeCategoryMeta {
  key: AptitudeCategoryKey;
  title: string;
  shortTitle: string;
  badge: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  gradient: string;
  iconName: string;
  totalChapters: number;
  totalQuestions: number;
  route: string;
  sourceReference: string;
}

export interface MockTestConfig {
  id: string;
  title: string;
  categoryKey: AptitudeCategoryKey | 'all';
  topicId?: string;
  totalQuestions: number;
  durationMinutes: number;
  totalMarks: number;
  positiveMarks: number;
  negativeMarks: number;
  passingPercentage: number;
  difficultyBreakdown: {
    beginner: number;
    intermediate: number;
    advanced: number;
    expert: number;
  };
}

export interface TestAttemptResult {
  attemptId: string;
  testTitle: string;
  categoryKey: string;
  topicId?: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  accuracy: number;
  timeTakenSeconds: number;
  avgTimePerQuestionSeconds: number;
  submittedAt: string;
  isPassed: boolean;
  topicBreakdown: {
    topicName: string;
    total: number;
    correct: number;
    score: number;
  }[];
  difficultyBreakdown: {
    level: string;
    total: number;
    correct: number;
  }[];
  weakTopics: string[];
  recommendedLessons: { title: string; link: string }[];
  answers: Record<string, string>; // questionId -> selectedOption
}
