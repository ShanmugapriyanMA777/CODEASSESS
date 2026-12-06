import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  APTITUDE_CATEGORIES,
  UNIT_TOPICS_MAP,
  AptitudeCategoryKey,
  APTITUDE_QUESTION_BANK,
  BankQuestion,
  SUGGESTED_STUDY_PLAN,
  GOLDEN_RULES,
  getGrandAssessmentQuestions,
  getUnitMockQuestions,
} from '../../../data/aptitude';
import {
  Brain,
  Calculator,
  BookOpenCheck,
  BarChart3,
  Award,
  Zap,
  PlayCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  BookOpen,
  Star,
  Calendar,
} from 'lucide-react';
import { AptitudeMockExam } from '../../../components/aptitude/AptitudeMockExam';

function getFeaturedTopicsForCategory(key: AptitudeCategoryKey) {
  if (key === 'logical') return UNIT_TOPICS_MAP['unit-1'];
  if (key === 'quantitative') return UNIT_TOPICS_MAP['unit-2'];
  if (key === 'data-interpretation') return UNIT_TOPICS_MAP['unit-3'];
  if (key === 'puzzles') return UNIT_TOPICS_MAP['all'];
  return [];
}

export const TopicList: React.FC = () => {
  const [completedLessonsCount, setCompletedLessonsCount] = useState(0);
  const [bookmarkedLessonsCount, setBookmarkedLessonsCount] = useState(0);

  // Daily Challenge state from Practice Sets A & B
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
    const unitScope =
      catKey === 'logical'
        ? 'unit-1'
        : catKey === 'quantitative'
        ? 'unit-2'
        : catKey === 'data-interpretation'
        ? 'unit-3'
        : 'all';
    const questions = getUnitMockQuestions(unitScope, 20, true);
    setActiveMock({
      title: `${title} — 20 Question Mock Test`,
      categoryKey: catKey,
      questions,
      durationMinutes: 30,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
    });
  };

  const handleLaunchGrandAssessment = () => {
    const questions = getGrandAssessmentQuestions();
    setActiveMock({
      title: 'Full Aptitude Mastery Assessment — Units 1, 2 & 3 (100 Questions)',
      categoryKey: 'all',
      questions,
      durationMinutes: 100,
      positiveMarks: 1.0,
      negativeMarks: 0.25,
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
    <div className="space-y-10 p-4 sm:p-6 md:p-8 max-w-7xl w-full min-w-0 mx-auto text-slate-900 dark:text-slate-100">
      {/* 1. HERO BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-100 dark:from-indigo-950 dark:via-slate-900 dark:to-slate-950 border border-sky-200 dark:border-slate-800 p-8 md:p-10 shadow-sm">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/10 border border-blue-600/20 text-blue-700 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Aptitude Mastery Guide · Units 1, 2 & 3</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
              Logical Reasoning &{' '}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                Quantitative Aptitude
              </span>
            </h1>

            <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-[1.8] [word-spacing:0.03em]">
              Complete 21-topic interactive study material covering{' '}
              <strong className="text-slate-900 dark:text-white">Unit 1 (24SD311 Logical Reasoning)</strong>,{' '}
              <strong className="text-slate-900 dark:text-white">Unit 2 (Foundational Quant)</strong>, and{' '}
              <strong className="text-slate-900 dark:text-white">Unit 3 (Engineering Maths)</strong> — with colourful Mind Maps, Solving Flowcharts, Visual Diagrams, Worked Examples, Completion Tracker, and Practice Sets A & B.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                to="/student/aptitude/guide"
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs md:text-sm shadow-xl shadow-blue-600/25 transition flex items-center space-x-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>Open 21-Topic Study Guide</span>
              </Link>

              <button
                onClick={handleLaunchGrandAssessment}
                className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs md:text-sm border border-sky-200 dark:border-slate-700 transition flex items-center space-x-2 shadow-sm"
              >
                <Award className="w-4 h-4" />
                <span>Start Full Practice Assessment</span>
              </button>
            </div>
          </div>

          {/* KPI Dashboard Box */}
          <div className="grid grid-cols-2 gap-3 w-full lg:w-auto flex-shrink-0">
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Topics Done</span>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {completedLessonsCount}/21
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Bookmarked</span>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400">
                {bookmarkedLessonsCount}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Mind Maps & Flows</span>
              <p className="text-2xl font-black text-blue-600 dark:text-indigo-400">21 Sets</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-sky-200 dark:border-slate-800 text-center space-y-1 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Mock Question Bank</span>
              <p className="text-2xl font-black text-sky-600 dark:text-cyan-400">
                {APTITUDE_QUESTION_BANK.length} Qs
              </p>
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
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Daily Aptitude Challenge
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  From Practice Question Bank &amp; Sets A/B · Aim for under 90 seconds per question
                </p>
              </div>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-indigo-500/10 dark:text-indigo-400 border border-blue-200 dark:border-indigo-500/20 self-start sm:self-auto">
              {dailyQuestion.verifiedSource}
            </span>
          </div>

          <p className="text-sm md:text-base font-bold text-slate-800 dark:text-slate-100 whitespace-pre-line leading-[1.8] [word-spacing:0.03em] break-words">
            {dailyQuestion.statement}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {dailyQuestion.options.map((opt) => {
              const isSelected = selectedDailyOption === opt.id;
              const isCorrect = opt.id === dailyQuestion.correctAnswer;

              let style =
                'bg-white dark:bg-slate-800/80 border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:bg-sky-50/70 shadow-xs';

              if (isDailyAnswered) {
                if (isCorrect) {
                  style =
                    'bg-emerald-50 border-emerald-400 text-emerald-800 font-bold dark:bg-emerald-500/20 dark:border-emerald-500 dark:text-emerald-300';
                } else if (isSelected) {
                  style =
                    'bg-rose-50 border-rose-300 text-rose-800 font-bold dark:bg-rose-500/20 dark:border-rose-500 dark:text-rose-300';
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
                  className={`p-3.5 sm:p-4 rounded-xl border text-left text-xs sm:text-sm transition flex items-start space-x-3 leading-relaxed [word-spacing:0.03em] break-words min-w-0 ${style}`}
                >
                  <span className="w-6 h-6 rounded-md bg-sky-100 text-sky-800 dark:bg-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                    {opt.id}
                  </span>
                  <span className="min-w-0">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {isDailyAnswered && (
            <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm shadow-xs">
              <div className="flex items-center space-x-2 font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {selectedDailyOption === dailyQuestion.correctAnswer
                    ? 'Correct! Great job!'
                    : `Correct Answer is Option ${dailyQuestion.correctAnswer}`}
                </span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-[1.75] [word-spacing:0.03em] break-words">
                {dailyQuestion.explanation}
              </p>
              <div className="pt-2 border-t border-sky-100 dark:border-slate-800 text-amber-800 dark:text-amber-400 flex items-center space-x-2 bg-amber-50/60 dark:bg-amber-950/20 p-2.5 rounded-lg">
                <Zap className="w-3.5 h-3.5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{dailyQuestion.shortcut}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. MASTERY MODULES GRID (All opening the unified Study Guide UI) */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <BookOpenCheck className="w-5 h-5 text-blue-600 dark:text-indigo-400" />
            <span>Aptitude Mastery Curriculum (Units 1, 2 & 3)</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Every unit opens in the unified interactive study guide with collapsible subtopics, 7 worked examples per chapter, quick revision sheets, and Practice Sets A & B.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {APTITUDE_CATEGORIES.map((cat) => {
            const unitTopics = getFeaturedTopicsForCategory(cat.key);

            return (
              <div
                key={cat.key}
                className="group p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-sky-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-indigo-500/40 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-200 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-indigo-400 group-hover:scale-110 transition">
                      {cat.key === 'logical' && <Brain className="w-6 h-6" />}
                      {cat.key === 'quantitative' && <Calculator className="w-6 h-6" />}
                      {cat.key === 'data-interpretation' && <BarChart3 className="w-6 h-6" />}
                      {cat.key === 'puzzles' && <BookOpenCheck className="w-6 h-6" />}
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
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-[1.7] [word-spacing:0.03em] mt-1.5 line-clamp-3">
                      {cat.description}
                    </p>
                  </div>

                  {unitTopics.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-sky-100 dark:border-slate-800/80">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Included Chapters ({unitTopics.length}):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {unitTopics.slice(0, 3).map((t) => (
                          <span
                            key={t.id}
                            className="px-2 py-0.5 rounded bg-sky-50 dark:bg-slate-950 border border-sky-100 dark:border-slate-800 text-[10px] text-slate-700 dark:text-slate-300"
                          >
                            {t.number}. {t.shortTitle}
                          </span>
                        ))}
                        {unitTopics.length > 3 && (
                          <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-slate-950 border border-sky-100 dark:border-slate-800 text-[10px] text-blue-600 dark:text-indigo-400 font-semibold">
                            +{unitTopics.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-sky-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <Link
                    to={cat.route}
                    className="flex-1 py-2 px-3 rounded-xl bg-sky-50 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-blue-700 dark:text-white text-xs font-bold text-center transition flex items-center justify-center space-x-1 border border-sky-200 dark:border-slate-700"
                  >
                    <span>
                      {cat.key === 'full-assessment' ? 'View Mocks' : 'Open Study Guide'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={() => handleLaunchCategoryMock(cat.key, cat.title)}
                    className="py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center space-x-1 shadow-sm"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>20-Q Test</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. SUGGESTED 10-WEEK STUDY PLAN & GOLDEN RULES FROM PDF PAGE 1 */}
      <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-slate-900/60 border border-sky-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-100 dark:border-slate-800 pb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Suggested 10-Week Study Plan & Golden Rules
              </h2>
              <p className="text-xs text-slate-500">
                Recommended sequence across Unit 2 (Foundation), Unit 3 (Engineering Math), Unit 1 (Reasoning) & Mock Tests
              </p>
            </div>
          </div>
          <Link
            to="/student/aptitude/guide"
            className="text-xs font-bold text-blue-600 hover:underline"
          >
            View full study guide & formula sheets →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-w-0">
          <div className="w-full max-w-full overflow-x-auto rounded-2xl border border-sky-200">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="bg-sky-100/90 text-sky-950 font-bold border-b border-sky-200">
                  <th className="px-4 py-3 text-left border-r border-sky-200">Phase</th>
                  <th className="px-4 py-3 text-left border-r border-sky-200">Duration</th>
                  <th className="px-4 py-3 text-left">Focus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {SUGGESTED_STUDY_PLAN.map((p, idx) => (
                  <tr key={p.phase} className={idx % 2 === 1 ? 'bg-sky-50/40' : 'bg-white'}>
                    <td className="px-4 py-3 font-bold text-slate-900 border-r border-sky-100 align-top">
                      {p.phase}
                    </td>
                    <td className="px-4 py-3 font-semibold text-blue-700 border-r border-sky-100 align-top">
                      {p.duration}
                    </td>
                    <td className="px-4 py-3 text-slate-700 leading-relaxed align-top [word-spacing:0.03em]">{p.focus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-5 rounded-2xl bg-sky-50/70 border border-sky-100 space-y-3 min-w-0">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-sky-900">
              Golden Rules for Aptitude Tests
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed [word-spacing:0.03em]">
              {GOLDEN_RULES.map((r, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <span className="min-w-0">{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
