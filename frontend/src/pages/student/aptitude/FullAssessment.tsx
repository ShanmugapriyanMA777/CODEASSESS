import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Clock,
  PlayCircle,
  FileCheck2,
  ArrowLeft,
} from 'lucide-react';
import { AptitudeMockExam } from '../../../components/aptitude/AptitudeMockExam';
import {
  getGrandAssessmentQuestions,
  getMockQuestions,
  BankQuestion,
} from '../../../data/aptitude';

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
      title: 'Complete Mastery Mock Exam (Units 1, 2 & 3)',
      description:
        'Full 100-question assessment sampling equally from Practice Set A (Unit 1: 24SD311 Logical Reasoning, Topics 1–9) and Practice Set B (Units 2 & 3: Quantitative Aptitude & Engineering Maths, Topics 10–21).',
      durationMinutes: 100,
      totalQuestions: 100,
      totalMarks: 100,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Full Syllabus',
      fetchQuestions: () => getGrandAssessmentQuestions(),
    },
    {
      id: 'unit-1-logical-mock',
      title: 'Practice Set A: Unit 1 Logical Reasoning Mock (24SD311)',
      description:
        'Covers all 9 Unit 1 Topics — Deductive Reasoning, Blood Relations, Directional Sense, Puzzles, Selection Tables, Coding, Inductive Reasoning, Logical Word Sequence & Data Sufficiency.',
      durationMinutes: 60,
      totalQuestions: 79,
      totalMarks: 79,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Practice Set A',
      fetchQuestions: () => getMockQuestions('logical', undefined, 79),
    },
    {
      id: 'unit-2-3-quant-mock',
      title: 'Practice Set B: Units 2 & 3 Quantitative Aptitude Mock',
      description:
        'Covers all 14 Quantitative Topics — Unit 2 Foundation (Topics 1–6: Divisibility, HCF, LCM, Number System, Decimal Fractions, Powers) and Unit 3 Applied & Engg Maths (Profit & Loss, SI, CI, Logarithms, P&C, Probability, Modular Math, Percentage).',
      durationMinutes: 60,
      totalQuestions: 64,
      totalMarks: 64,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Practice Set B',
      fetchQuestions: () => getMockQuestions('quantitative', undefined, 64),
    },
    {
      id: 'unit-3-engg-mock',
      title: 'Unit 3 Moderate & Engineering Mathematics Sprint',
      description:
        'Targeted 25-question drill across Logarithms, Permutations & Combinations, Probability & Bayes Theorem, Modular Arithmetic (Fermat/Wilson), and Percentage problems.',
      durationMinutes: 30,
      totalQuestions: 25,
      totalMarks: 25,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Engineering Maths',
      fetchQuestions: () => getMockQuestions('data-interpretation', undefined, 25),
    },
    {
      id: 'puzzles-deduction-sprint',
      title: 'Deductive & Puzzles Speed Sprint',
      description:
        'Timed reasoning sprint focused on Syllogisms, Seating Arrangements, Truth-Teller/Liar Puzzles, Blood Relations, and Selection Tables.',
      durationMinutes: 25,
      totalQuestions: 20,
      totalMarks: 20,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
      badge: 'Speed & Logic',
      fetchQuestions: () => getMockQuestions('puzzles', undefined, 20),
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
            <span>Timed Practice Sets A & B</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900">
            Aptitude Mastery Guide Mock Examinations
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-[1.8] [word-spacing:0.03em] mt-1.5">
            Aim for under 90 seconds per question with negative marking (1/4th penalty), live question palette, and full step-by-step explanations after submission.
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
                  questions: qs,
                  durationMinutes: ts.durationMinutes,
                  positiveMarks: ts.positiveMarks,
                  negativeMarks: ts.negativeMarks,
                });
              }}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition flex items-center justify-center space-x-2"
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
