export type GuideUnitKey = 'unit-1' | 'unit-2' | 'unit-3';

export interface MasterySubTopic {
  id: string;
  title: string;
}

export interface MasteryTopic {
  id: string;
  unitId: GuideUnitKey;
  partLabel: string;
  number: number;
  title: string;
  shortTitle: string;
  difficulty: 'Foundational' | 'Moderate' | 'Placement Core';
  subtopics: MasterySubTopic[];
  markdown: string;
}

export interface MasteryUnitMeta {
  id: GuideUnitKey;
  unitNumber: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  description: string;
  chapterRange: string;
  route: string;
}

export interface QuickRevisionRow {
  no: number;
  unitId: GuideUnitKey;
  topic: string;
  mainSkill: string;
  trick: string;
}

export interface MasteryPracticeQuestion {
  id: number;
  unitId: GuideUnitKey;
  topicNumber: number;
  topicTag: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface SuggestedPlanPhase {
  phase: string;
  duration: string;
  focus: string;
}

export interface TenWeekPlanItem {
  weeks: string;
  scope: string;
  details: string;
}

export function slugifyHeading(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function makeSubTopic(title: string): MasterySubTopic {
  return { id: slugifyHeading(title), title };
}
