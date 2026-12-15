import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Clock,
  PlayCircle,
  FileCheck2,
  ArrowLeft,
  Layers,
} from 'lucide-react';
import { AptitudeMockExam } from '../../../components/aptitude/AptitudeMockExam';
import {
  getGrandAssessmentQuestions,
  getUnitMockQuestions,
  PRACTICE_BANK_300,
  BankQuestion,
} from '../../../data/aptitude';

type UnitFilter = 'all' | 'unit-1' | 'unit-2' | 'unit-3';

export const FullAssessment: React.FC = () => {
  const [unitFilter, setUnitFilter] = useState<UnitFilter>('all');
  const [activeTest, setActiveTest] = useState<{
    title: string;
    categoryKey: string;
    questions: BankQuestion[];
    durationMinutes: number;
    positiveMarks: number;
    negativeMarks: number;
  } | null>(null);

  const topicBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { topic: string; unitId: 'unit-1' | 'unit-2' | 'unit-3'; unitNumber: 1 | 2 | 3; count: number }
    >();
    PRACTICE_BANK_300.forEach((item) => {
      const key = `${item.unitId}::${item.topic}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          topic: item.topic,
          unitId: item.unitId,
          unitNumber: item.unitNumber,
          count: 1,
        });
      }
    });
    return Array.from(map.values()).filter(
      (entry) => unitFilter === 'all' || entry.unitId === unitFilter
    );
  }, [unitFilter]);

  const testSuites = [
    {
      id: 'unit-1-bank-100',
      categoryKey: 'logical',
      title: 'Unit 1 Mock Test: Logical Reasoning (Practice Bank)',
      description:
        'Complete 100-question Unit 1 mock exam covering Coding–Decoding, Directional Sense, Blood Relations, Series, Analogy, Word Sequence, Ranking & Selection Tables, Syllogisms, Puzzles, Data Sufficiency & Inductive Reasoning.',
      durationMinutes: 90,
      totalQuestions: 100,
      totalMarks: 100,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Unit 1 · 100 Qs',
      fetchQuestions: () => getUnitMockQuestions('unit-1'),
    },
    {
      id: 'unit-2-bank-100',
      categoryKey: 'quantitative',
      title: 'Unit 2 Mock Test: Quantitative Foundational (Practice Bank)',
      description:
        'Complete 100-question Unit 2 foundational mock covering Divisibility, HCF & LCM, Numbers, Decimal Fractions & Power, Profit & Loss, Simple Interest, and Compound Interest.',
      durationMinutes: 90,
      totalQuestions: 100,
      totalMarks: 100,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Unit 2 · 100 Qs',
      fetchQuestions: () => getUnitMockQuestions('unit-2'),
    },
    {
      id: 'unit-3-bank-100',
      categoryKey: 'data-interpretation',
      title: 'Unit 3 Mock Test: Quantitative Moderate (Practice Bank)',
      description:
        'Complete 100-question Unit 3 moderate mock covering Logarithms, Permutation & Combination, Probability, Number System, Ages, Speed, Time & Distance, and Percentage.',
      durationMinutes: 90,
      totalQuestions: 100,
      totalMarks: 100,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Unit 3 · 100 Qs',
      fetchQuestions: () => getUnitMockQuestions('unit-3'),
    },
    {
      id: 'unit-4-ages-mock',
      categoryKey: 'unit-4-quant',
      title: 'Unit 4 Mock Test: Advanced Problems I (Ages, STD, AP & Ratio)',
      description:
        'Timed Unit 4 Advanced Problems I placement mock covering Problems on Ages, Speed, Time & Distance, Arithmetic Progression (AP), and Ratio & Proportion.',
      durationMinutes: 90,
      totalQuestions: 88,
      totalMarks: 88,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Unit 4 · 88 Qs',
      fetchQuestions: () => getUnitMockQuestions('unit-4'),
    },
    {
      id: 'unit-5-surds-mock',
      categoryKey: 'unit-5-quant',
      title: 'Unit 5 Mock Test: Advanced Problems II (Surds, Boats & Pipes)',
      description:
        'Timed Unit 5 Advanced Problems II placement mock covering Surds & Indices, Boats & Streams, and Pipes & Cisterns (LCM capacity, leaks & alternating cycles).',
      durationMinutes: 60,
      totalQuestions: 48,
      totalMarks: 48,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Unit 5 · 48 Qs',
      fetchQuestions: () => getUnitMockQuestions('unit-5'),
    },
    {
      id: 'full-300-bank',
      categoryKey: 'all',
      title: 'Complete 300-Question Aptitude Bank Mock Exam',
      description:
        'Full 300-question Practice Bank marathon across Unit 1 Logical Reasoning, Unit 2 Foundational Quant, and Unit 3 Moderate Quant — complete answers & explanations shown on completion.',
      durationMinutes: 180,
      totalQuestions: 300,
      totalMarks: 300,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'All 300 Qs',
      fetchQuestions: () => getUnitMockQuestions('all'),
    },
    {
      id: 'grand-placement-100',
      categoryKey: 'all',
      title: 'Mixed Placement Mock Exam (100 Balanced Questions)',
      description:
        'Shuffled 100-question placement test sampling proportionally across Unit 1 Logical Reasoning (34 Qs), Unit 2 Foundational (33 Qs), and Unit 3 Moderate (33 Qs).',
      durationMinutes: 100,
      totalQuestions: 100,
      totalMarks: 100,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Mixed Mock',
      fetchQuestions: () => getGrandAssessmentQuestions(),
    },
    {
      id: 'quick-20-sprints',
      categoryKey: 'all',
      title: 'Quick 20-Question Mixed Aptitude Sprint',
      description:
        'Fast 20-question randomized mock drawn from the 300-question Practice Bank for rapid timed practice, instant scoring, and step-by-step solution review.',
      durationMinutes: 25,
      totalQuestions: 20,
      totalMarks: 20,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: '20-Q Sprint',
      fetchQuestions: () => getUnitMockQuestions('all', 20, true),
    },
  ];

  if (activeTest) {
    return (
      <AptitudeMockExam
        testTitle={activeTest.title}
        categoryKey={activeTest.categoryKey}
        questions={activeTest.questions}
        durationMinutes={activeTest.durationMinutes}
        positiveMarks={activeTest.positiveMarks}
        negativeMarks={activeTest.negativeMarks}
        onExit={() => setActiveTest(null)}
      />
    );
  }

  return (
    <div className="space-y-8 p-4 sm:p-6 md:p-8 max-w-7xl w-full min-w-0 mx-auto text-slate-900">
      <div className="space-y-3">
        <Link
          to="/student/aptitude"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Aptitude Academy
        </Link>

        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold uppercase tracking-wider mb-2">
            <Award className="w-3.5 h-3.5" />
            <span>300-Question Practice Bank · Units 1, 2 &amp; 3</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900">
            Aptitude Mock Examinations
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-[1.8] [word-spacing:0.03em] mt-1.5">
            Practise Unit 1, Unit 2, Unit 3, or topic-specific mock tests under timed exam conditions (+1 / −0.25 marking). After completing and submitting all questions, review every correct answer alongside its step-by-step explanation.
          </p>
        </div>
      </div>

      {/* TEST CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testSuites.map((ts) => (
          <div
            key={ts.id}
            className="p-6 rounded-3xl bg-white border border-sky-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between space-y-5 shadow-xs min-w-0"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-100 text-sky-900 border border-sky-200">
                  {ts.badge}
                </span>
                <span className="text-xs font-mono font-bold text-blue-700">
                  {ts.totalMarks} Marks
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900 leading-snug">{ts.title}</h2>
              <p className="text-sm text-slate-600 leading-[1.75] [word-spacing:0.03em]">{ts.description}</p>

              <div className="pt-2 flex items-center space-x-4 text-xs text-slate-700 font-medium">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>{ts.durationMinutes} mins</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{ts.totalQuestions} Questions</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                const qs = ts.fetchQuestions();
                setActiveTest({
                  title: ts.title,
                  categoryKey: ts.categoryKey,
                  questions: qs,
                  durationMinutes: ts.durationMinutes,
                  positiveMarks: ts.positiveMarks,
                  negativeMarks: ts.negativeMarks,
                });
              }}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center space-x-2"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Start Mock Test</span>
            </button>
          </div>
        ))}
      </div>

      {/* TOPIC-WISE MOCK DRILLS FROM THE 300-QUESTION BANK */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-sky-200 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sky-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
              <Layers className="w-4 h-4" />
              <span>Topic-Wise Mock Drills (Practice Question Bank)</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Launch a focused mock test for any individual topic and review full answers &amp; explanations as soon as you finish all questions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-sky-50 p-1 rounded-xl border border-sky-200">
            {(
              [
                { id: 'all', label: 'All Units (25)' },
                { id: 'unit-1', label: 'Unit 1 · Logical' },
                { id: 'unit-2', label: 'Unit 2 · Foundational' },
                { id: 'unit-3', label: 'Unit 3 · Moderate' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setUnitFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  unitFilter === tab.id
                    ? 'bg-blue-600 text-white shadow-xs keep-white'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {topicBreakdown.map((item) => (
            <button
              key={`${item.unitId}-${item.topic}`}
              onClick={() => {
                const qs = getUnitMockQuestions(item.unitId, undefined, false, item.topic);
                setActiveTest({
                  title: `Unit ${item.unitNumber} · ${item.topic} Mock Test`,
                  categoryKey: item.unitId === 'unit-1' ? 'logical' : 'quantitative',
                  questions: qs,
                  durationMinutes: Math.max(10, Math.ceil(item.count * 1.5)),
                  positiveMarks: 1.0,
                  negativeMarks: 0.25,
                });
              }}
              className="group p-4 rounded-2xl bg-sky-50/60 hover:bg-sky-100/70 border border-sky-200 hover:border-blue-400 text-left transition flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-blue-700 mb-1">
                  Unit {item.unitNumber}
                </span>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 truncate">
                  {item.topic}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {item.count} Questions · {Math.max(10, Math.ceil(item.count * 1.5))} mins
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-blue-600 group-hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 flex-shrink-0 keep-white">
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Start</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
