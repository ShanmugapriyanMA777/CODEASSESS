export type GuideUnitKey = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';

export type VisualColorKey =
  | 'sky'
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'cyan';

export interface MindMapBranch {
  title: string;
  color: VisualColorKey;
  items: string[];
}

export interface MindMapSpec {
  centerTitle: string;
  centerSubtitle: string;
  branches: MindMapBranch[];
}

export interface FlowchartStep {
  id: string;
  type: 'start' | 'process' | 'decision' | 'end';
  title: string;
  detail: string;
  color?: VisualColorKey;
  yesBranch?: { label: string; outcome: string };
  noBranch?: { label: string; outcome: string };
}

export interface FlowchartSpec {
  title: string;
  subtitle: string;
  steps: FlowchartStep[];
}

export type SpecialDiagramType =
  | 'venn_syllogism'
  | 'family_tree'
  | 'compass_rose'
  | 'puzzle_layouts'
  | 'selection_gates'
  | 'coding_cipher'
  | 'series_ladder'
  | 'sequence_chains'
  | 'ds_matrix'
  | 'quant_divisibility'
  | 'quant_hcf'
  | 'quant_lcm'
  | 'quant_number_system'
  | 'quant_decimal_fractions'
  | 'quant_powers_exponents'
  | 'hcf_lcm_tree'
  | 'numbers_cyclicity'
  | 'indices_surds'
  | 'profit_price_flow'
  | 'si_ci_growth'
  | 'log_identities'
  | 'pnc_decision_tree'
  | 'probability_paths'
  | 'modular_arithmetic'
  | 'percentage_base_flow'
  | 'ages_timeline'
  | 'std_motion_grid'
  | 'ap_progression_grid'
  | 'ratio_proportion_grid'
  | 'surds_indices_grid'
  | 'boats_streams_grid'
  | 'pipes_cisterns_grid'
  | 'allegation_mixtures_grid';

export interface TopicVisualSpec {
  topicId: string;
  mindMap: MindMapSpec;
  flowchart: FlowchartSpec;
  specialDiagram?: SpecialDiagramType;
  specialDiagramTitle?: string;
}

export interface MasterySubTopic {
  id: string;
  title: string;
}

export interface TopicVideoLesson {
  videoId: string;
  label: string;
  title: string;
  level?: 'basic' | 'advanced';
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
  visual?: TopicVisualSpec;
  youtubeVideoId?: string;
  youtubeVideos?: TopicVideoLesson[];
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
  topicId?: string;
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
