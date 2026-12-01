import { UNIT1_TOPICS } from './masteryGuideAll';
import { REASONING_TOOLKIT_ROWS, TEN_WEEK_MASTERY_PLAN } from './masteryRevisionData';
import { PRACTICE_SET_A_QUESTIONS } from './practiceSetAData';

export interface SubTopic {
  id: string;
  title: string;
}

export interface LogicalTopic {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  subtopics: SubTopic[];
  markdown: string;
}

export interface RevisionRow {
  no: number;
  topic: string;
  mainSkill: string;
  trick: string;
}

export interface PracticeQuestion {
  id: number;
  topicTag: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface StudyDay {
  day: number;
  topic: string;
}

// Re-export Unit 1 (Chapters 1–12) from the Aptitude Mastery Guide PDF
export const LOGICAL_REASONING_TOPICS: LogicalTopic[] = UNIT1_TOPICS.map((t) => ({
  id: t.id,
  number: t.number,
  title: t.title,
  shortTitle: t.shortTitle,
  subtopics: t.subtopics,
  markdown: t.markdown,
}));

export const QUICK_REVISION_ROWS: RevisionRow[] = REASONING_TOOLKIT_ROWS.map((r) => ({
  no: r.no,
  topic: r.topic,
  mainSkill: r.mainSkill,
  trick: r.trick,
}));

export const PRACTICE_QUESTIONS: PracticeQuestion[] = PRACTICE_SET_A_QUESTIONS.map((q) => ({
  id: q.id,
  topicTag: q.topicTag,
  question: q.question,
  options: q.options,
  correctAnswer: q.correctAnswer,
  explanation: q.explanation,
}));

export const STUDY_SCHEDULE: StudyDay[] = TEN_WEEK_MASTERY_PLAN.map((step, idx) => ({
  day: idx + 1,
  topic: `${step.weeks}: ${step.scope} — ${step.details}`,
}));
