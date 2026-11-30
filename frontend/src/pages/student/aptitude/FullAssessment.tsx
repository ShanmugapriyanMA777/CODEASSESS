import React, { useState } from 'react';
import {
  Award,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PlayCircle,
  FileCheck2,
  Sparkles,
  Zap,
  Target,
} from 'lucide-react';
import { AptitudeMockExam } from '../../../components/aptitude/AptitudeMockExam';
import { getGrandAssessmentQuestions, getMockQuestions, BankQuestion } from '../../../data/aptitude';

export const FullAssessment: React.FC = () => {
  const [activeTest, setActiveTest] = useState<{
    title: string;
    questions: BankQuestion[];
    durationMinutes: number;
    positiveMarks: number;
    negativeMarks: number;
  } | null>(null);

  const testSuites = [
    {
      id: 'grand-placement',
      title: 'Grand Placement Aptitude Assessment (Comprehensive)',
      description: 'Official 100-question grand assessment covering Quantitative (30), Logical Reasoning (25), Verbal Ability (20), Data Interpretation (15), and Puzzles (10). Modeled after top tier-1 placements.',
      durationMinutes: 120,
      totalQuestions: 100,
      totalMarks: 300,
      positiveMarks: 3.0,
      negativeMarks: 0.75,
      badge: 'Placement Benchmark',
      color: 'from-emerald-600 via-teal-600 to-cyan-600',
      fetchQuestions: () => getGrandAssessmentQuestions(),
    },
    {
      id: 'tcs-nqt-mock',
      title: 'TCS NQT Full Aptitude Simulation',
      description: 'Standard Tata Consultancy Services National Qualifier Test pattern. Focuses heavily on speed arithmetic, series deduction, reading comprehension, and numerical reasoning.',
      durationMinutes: 80,
      totalQuestions: 60,
      totalMarks: 120,
      positiveMarks: 2.0,
      negativeMarks: 0.5,
      badge: 'Company Pattern',
      color: 'from-indigo-600 via-blue-600 to-sky-600',
      fetchQuestions: () => [
        ...getMockQuestions('quantitative', undefined, 24),
        ...getMockQuestions('logical', undefined, 20),
        ...getMockQuestions('verbal', undefined, 16),
      ],
    },
    {
      id: 'infosys-sp-mock',
      title: 'Infosys Specialist Programmer Aptitude Mock',
      description: 'Challenging aptitude assessment matching Infosys recruitment rounds. Heavy emphasis on logical puzzles, syllogisms, and commercial profit-loss scenarios.',
      durationMinutes: 65,
      totalQuestions: 50,
      totalMarks: 150,
      positiveMarks: 3.0,
      negativeMarks: 0.75,
      badge: 'High Difficulty',
      color: 'from-purple-600 via-violet-600 to-indigo-600',
      fetchQuestions: () => [
        ...getMockQuestions('logical', undefined, 20),
        ...getMockQuestions('quantitative', undefined, 18),
        ...getMockQuestions('puzzles', undefined, 12),
      ],
    },
    {
      id: 'quant-master-mock',
      title: 'Quantitative Aptitude Master Exam',
      description: 'Intensive 40-question arithmetic sprint covering percentages, profit & loss, time & work, interest, speed & distance, and probability.',
      durationMinutes: 50,
      totalQuestions: 40,
      totalMarks: 100,
      positiveMarks: 2.5,
      negativeMarks: 0.625,
      badge: 'Category Mastery',
      color: 'from-amber-600 via-orange-600 to-yellow-600',
      fetchQuestions: () => getMockQuestions('quantitative', undefined, 40),
    },
    {
      id: 'logical-sprint-mock',
      title: 'Logical Reasoning Sprint Assessment',
      description: 'Targeted analytical challenge covering series completion, blood relations, direction tests, seating arrangements, and deduction puzzles.',
      durationMinutes: 40,
      totalQuestions: 35,
      totalMarks: 70,
      positiveMarks: 2.0,
      negativeMarks: 0.5,
      badge: 'Speed & Logic',
      color: 'from-cyan-600 via-teal-600 to-emerald-600',
      fetchQuestions: () => getMockQuestions('logical', undefined, 35),
    },
    {
      id: 'verbal-speed-mock',
      title: 'Verbal Ability & Grammar Sprint',
      description: 'Fast-paced English proficiency test covering subject-verb agreement, error spotting, vocabulary antonyms, idioms, and para-jumbles.',
      durationMinutes: 30,
      totalQuestions: 30,
      totalMarks: 60,
      positiveMarks: 2.0,
      negativeMarks: 0.5,
      badge: 'Grammar & Vocab',
      color: 'from-pink-600 via-rose-600 to-amber-600',
      fetchQuestions: () => getMockQuestions('verbal', undefined, 30),
    },
  ];

  if (activeTest) {
    return (
      <AptitudeMockExam
        testTitle={activeTest.title}
        categoryKey="all"
        questions={activeTest.questions}
        durationMinutes={activeTest.durationMinutes}
        positiveMarks={activeTest.positiveMarks}
        negativeMarks={activeTest.negativeMarks}
        onExit={() => setActiveTest(null)}
      />
    );
  }

  return (
    <div className="space-y-8 p-6 md:p-8 max-w-7xl mx-auto text-slate-100">
      <div className="space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5" />
          <span>Full Aptitude Assessments Arena</span>
        </div>
        <h1 className="text-3xl font-black text-white">Placement-Grade Aptitude Examinations</h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          Select an assessment to evaluate your readiness. Every test features a real-time countdown timer, synchronized question palette, negative marking, auto-submission, and deep diagnostic analytics.
        </p>
      </div>

      {/* TEST CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testSuites.map((ts) => (
          <div
            key={ts.id}
            className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/40 transition-all duration-200 flex flex-col justify-between space-y-5 shadow-lg"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {ts.badge}
                </span>
                <span className="text-xs font-mono font-bold text-amber-400">
                  {ts.totalMarks} Marks
                </span>
              </div>

              <h2 className="text-lg font-bold text-white leading-snug">{ts.title}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{ts.description}</p>

              <div className="pt-2 flex items-center space-x-4 text-xs text-slate-300">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{ts.durationMinutes} mins</span>
                </div>
                <div className="flex items-center space-x-1">
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{ts.totalQuestions} Questions</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                const qs = ts.fetchQuestions();
                setActiveTest({
                  title: ts.title,
                  questions: qs,
                  durationMinutes: ts.durationMinutes,
                  positiveMarks: ts.positiveMarks,
                  negativeMarks: ts.negativeMarks,
                });
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition flex items-center justify-center space-x-2"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Launch Assessment</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
