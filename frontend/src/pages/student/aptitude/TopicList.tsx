import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  APTITUDE_CATEGORIES,
  ALL_CHAPTERS_MAP,
  AptitudeCategoryKey,
  APTITUDE_QUESTION_BANK,
  BankQuestion,
} from '../../../data/aptitude';
import {
  Brain,
  Calculator,
  Compass,
  BookOpenCheck,
  BarChart3,
  Award,
  Zap,
  PlayCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Target,
  BookOpen,
  HelpCircle,
  RotateCcw,
  Star,
  Check,
} from 'lucide-react';
import { AptitudeMockExam } from '../../../components/aptitude/AptitudeMockExam';
import { getGrandAssessmentQuestions, getMockQuestions } from '../../../data/aptitude';

export const TopicList: React.FC = () => {
  const navigate = useNavigate();

  // Metrics from local storage or defaults
  const [completedLessonsCount, setCompletedLessonsCount] = useState(0);
  const [bookmarkedLessonsCount, setBookmarkedLessonsCount] = useState(0);

  // Daily Challenge state
  const [dailyQuestion] = useState<BankQuestion>(APTITUDE_QUESTION_BANK[0]);
  const [selectedDailyOption, setSelectedDailyOption] = useState<string | null>(null);
  const [isDailyAnswered, setIsDailyAnswered] = useState(false);

  // Active mock test if launched directly from hub
  const [activeMock, setActiveMock] = useState<{
    title: string;
    categoryKey: string;
    topicId?: string;
    questions: BankQuestion[];
    durationMinutes: number;
    positiveMarks: number;
    negativeMarks: number;
  } | null>(null);

  useEffect(() => {
    let completed = 0;
    let bookmarked = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i) || '';
      if (key.startsWith('aptitude_completed_')) completed++;
      if (key.startsWith('aptitude_bookmark_')) bookmarked++;
    }

    setCompletedLessonsCount(completed);
    setBookmarkedLessonsCount(bookmarked);
  }, []);

  const handleLaunchCategoryMock = (catKey: AptitudeCategoryKey, title: string) => {
    const questions = getMockQuestions(catKey, undefined, 20);
    setActiveMock({
      title: `${title} — 20 Question Mock Test`,
      categoryKey: catKey,
      questions,
      durationMinutes: 25,
      positiveMarks: 5.0,
      negativeMarks: 1.25,
    });
  };

  const handleLaunchGrandAssessment = () => {
    const questions = getGrandAssessmentQuestions();
    setActiveMock({
      title: 'Grand Placement Assessment — 100 Questions (TCS, Infosys, Amazon Pattern)',
      categoryKey: 'all',
      questions,
      durationMinutes: 120,
      positiveMarks: 3.0,
      negativeMarks: 0.75,
    });
  };

  if (activeMock) {
    return (
      <AptitudeMockExam
        testTitle={activeMock.title}
        categoryKey={activeMock.categoryKey}
        topicId={activeMock.topicId}
        questions={activeMock.questions}
        durationMinutes={activeMock.durationMinutes}
        positiveMarks={activeMock.positiveMarks}
        negativeMarks={activeMock.negativeMarks}
        onExit={() => setActiveMock(null)}
      />
    );
  }

  return (
    <div className="space-y-10 p-4 md:p-8 max-w-7xl mx-auto text-slate-900 dark:text-slate-100">
      {/* 1. HERO BANNER - LIGHT BLUE PALETTE */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-100 dark:from-indigo-950 dark:via-slate-900 dark:to-slate-950 border border-sky-200 dark:border-slate-800 p-8 md:p-10 shadow-sm">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/10 border border-blue-600/20 text-blue-700 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Standard Placement Curriculum</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Master Aptitude for <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">Top Placement Drives</span>
            </h1>

            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Curriculum derived from <strong className="text-slate-900 dark:text-white">R.S. Aggarwal</strong> and <strong className="text-slate-900 dark:text-white">S.P. Bakshi</strong>. Every topic includes conceptual foundations, formulas, 5 step-by-step solved problems, 3 Vedic mental shortcuts, 20-question mock tests, and placement assessments.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <button
                onClick={handleLaunchGrandAssessment}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs md:text-sm shadow-xl shadow-blue-600/25 transition flex items-center space-x-2"
              >
                <Award className="w-4 h-4" />
                <span>Start Grand 100-Q Placement Exam</span>
              </button>

              <Link
                to="/student/aptitude/learn/quantitative"
                className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs md:text-sm border border-sky-200 dark:border-slate-700 transition flex items-center space-x-2 shadow-sm"
              >
                <BookOpen className="w-4 h-4" />
                <span>Browse Structured Lessons</span>
              </Link>
            </div>
          </div>

          {/* KPI Dashboard Box */}
          <div className="grid grid-cols-2 gap-3 w-full lg:w-auto flex-shrink-0">
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Lessons Completed</span>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{completedLessonsCount}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Bookmarked</span>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400">{bookmarkedLessonsCount}</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Question Pool</span>
              <p className="text-2xl font-black text-blue-600 dark:text-indigo-400">1,000+</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Categories</span>
              <p className="text-2xl font-black text-sky-600 dark:text-cyan-400">6 Core</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DAILY APTITUDE CHALLENGE WIDGET */}
      {dailyQuestion && (
        <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-sky-50 via-blue-50/60 to-indigo-50 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-200/80 dark:border-slate-800 pb-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 flex items-center justify-center">
                <Star className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Daily Aptitude Challenge</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Solve daily to build consistency and placement readiness</p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-indigo-500/10 dark:text-indigo-400 border border-blue-200 dark:border-indigo-500/20 self-start sm:self-auto">
              +{dailyQuestion.marks} Marks • {dailyQuestion.difficulty}
            </span>
          </div>

          <p className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100 whitespace-pre-line leading-relaxed">
            {dailyQuestion.statement}
          </p>

          {/* Interactive Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dailyQuestion.options.map((opt) => {
              const isSelected = selectedDailyOption === opt.id;
              const isCorrect = opt.id === dailyQuestion.correctAnswer;

              let style = 'bg-white dark:bg-slate-800/80 border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:bg-sky-50/70 shadow-xs';

              if (isDailyAnswered) {
                if (isCorrect) {
                  style = 'bg-emerald-50 border-emerald-400 text-emerald-800 font-bold dark:bg-emerald-500/20 dark:border-emerald-500 dark:text-emerald-300';
                } else if (isSelected) {
                  style = 'bg-rose-50 border-rose-300 text-rose-800 font-bold dark:bg-rose-500/20 dark:border-rose-500 dark:text-rose-300';
                }
              }

              return (
                <button
                  key={opt.id}
                  disabled={isDailyAnswered}
                  onClick={() => {
                    setSelectedDailyOption(opt.id);
                    setIsDailyAnswered(true);
                  }}
                  className={`p-3.5 rounded-xl border text-left text-xs transition flex items-center space-x-3 ${style}`}
                >
                  <span className="w-6 h-6 rounded-md bg-sky-100 text-sky-800 dark:bg-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {opt.id}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback & Shortcut Banner */}
          {isDailyAnswered && (
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 space-y-2 text-xs shadow-xs">
              <div className="flex items-center space-x-2 font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {selectedDailyOption === dailyQuestion.correctAnswer
                    ? 'Correct! Great job!'
                    : `Correct Answer is Option ${dailyQuestion.correctAnswer}`}
                </span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{dailyQuestion.explanation}</p>
              <div className="pt-2 border-t border-sky-100 dark:border-slate-800 text-amber-800 dark:text-amber-400 flex items-center space-x-2 bg-amber-50/60 dark:bg-amber-950/20 p-2.5 rounded-lg">
                <Zap className="w-3.5 h-3.5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Shortcut: </strong> {dailyQuestion.shortcut}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. SIX PRIMARY CATEGORIES GRID */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <BookOpenCheck className="w-5 h-5 text-blue-600 dark:text-indigo-400" />
            <span>Aptitude Syllabus Modules</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Select a category to explore complete theoretical lessons, step-by-step solved examples, and topic mock tests.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {APTITUDE_CATEGORIES.map((cat) => {
            const catChapters = ALL_CHAPTERS_MAP[cat.key] || [];

            return (
              <div
                key={cat.key}
                className="group p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-sky-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-indigo-500/40 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Category Header */}
                  <div className="flex items-start justify-between">
                    <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-indigo-400 group-hover:scale-110 transition">
                      {cat.key === 'quantitative' && <Calculator className="w-6 h-6" />}
                      {cat.key === 'logical' && <Brain className="w-6 h-6" />}
                      {cat.key === 'verbal' && <BookOpenCheck className="w-6 h-6" />}
                      {cat.key === 'data-interpretation' && <BarChart3 className="w-6 h-6" />}
                      {cat.key === 'puzzles' && <Compass className="w-6 h-6" />}
                      {cat.key === 'full-assessment' && <Award className="w-6 h-6" />}
                    </div>

                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 text-sky-800 dark:text-slate-300">
                      {cat.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-1 line-clamp-3">
                      {cat.description}
                    </p>
                  </div>

                  {/* Chapters List Preview */}
                  {catChapters.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-sky-100 dark:border-slate-800/80">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Featured Chapters:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {catChapters.slice(0, 3).map((ch) => (
                          <span key={ch.id} className="px-2 py-0.5 rounded bg-sky-50 dark:bg-slate-950 border border-sky-100 dark:border-slate-800 text-[10px] text-slate-700 dark:text-slate-300">
                            {ch.title}
                          </span>
                        ))}
                        {catChapters.length > 3 && (
                          <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-slate-950 border border-sky-100 dark:border-slate-800 text-[10px] text-blue-600 dark:text-indigo-400 font-semibold">
                            +{catChapters.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Action Buttons */}
                <div className="pt-4 border-t border-sky-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <Link
                    to={
                      cat.key === 'full-assessment'
                        ? '/student/aptitude/full-assessment'
                        : cat.key === 'logical'
                        ? '/student/aptitude/logical-reasoning'
                        : `/student/aptitude/learn/${cat.key}`
                    }
                    className="flex-1 py-2 px-3 rounded-xl bg-sky-50 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-blue-700 dark:text-white text-xs font-bold text-center transition flex items-center justify-center space-x-1 border border-sky-200 dark:border-slate-700"
                  >
                    <span>{cat.key === 'full-assessment' ? 'View Mocks' : 'Learn Topics'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={() => handleLaunchCategoryMock(cat.key, cat.title)}
                    className="py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center space-x-1 shadow-sm"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>20-Q Mock</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
