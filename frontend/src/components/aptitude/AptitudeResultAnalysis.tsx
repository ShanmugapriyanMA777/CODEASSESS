import React, { useMemo, useState } from 'react';
import { BankQuestion } from '../../data/aptitude';
import { Link } from 'react-router-dom';
import { FormattedMath } from '../common/FormattedMath';
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Target,
  Zap,
  RotateCcw,
  BookOpen,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  BarChart2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

interface AptitudeResultAnalysisProps {
  testTitle: string;
  categoryKey: string;
  topicId?: string;
  questions: BankQuestion[];
  selectedAnswers: Record<string, string>;
  timeSpentSeconds: number;
  positiveMarks?: number;
  negativeMarks?: number;
  onRetake?: () => void;
  onExit?: () => void;
}

export const AptitudeResultAnalysis: React.FC<AptitudeResultAnalysisProps> = ({
  testTitle,
  questions,
  selectedAnswers,
  timeSpentSeconds,
  positiveMarks = 1.0,
  negativeMarks = 0.25,
  onRetake,
  onExit,
}) => {
  const [filterMode, setFilterMode] = useState<'ALL' | 'CORRECT' | 'INCORRECT' | 'UNANSWERED'>('ALL');
  const [topicFilter, setTopicFilter] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'solutions' | 'analytics'>('solutions');

  // Compute metrics while preserving original question numbers
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const topicMap: Record<
    string,
    { label: string; total: number; correct: number; chapterId: string; unitRoute: string }
  > = {};

  const indexedQuestions = useMemo(
    () => questions.map((q, index) => ({ q, number: index + 1 })),
    [questions]
  );

  questions.forEach((q) => {
    const selected = selectedAnswers[q.id];
    const isCorrect = selected === q.correctAnswer;
    const isAnswered = Boolean(selected);

    const key = q.topicTag || q.chapterId;
    const unitRoute =
      q.unitId === 'unit-1'
        ? '/student/aptitude/unit-1'
        : q.unitId === 'unit-3'
        ? '/student/aptitude/unit-3'
        : q.unitId === 'unit-4'
        ? '/student/aptitude/unit-4'
        : q.unitId === 'unit-5'
        ? '/student/aptitude/unit-5'
        : '/student/aptitude/unit-2';

    if (!topicMap[key]) {
      topicMap[key] = {
        label: key.replace(/-/g, ' '),
        total: 0,
        correct: 0,
        chapterId: q.chapterId,
        unitRoute,
      };
    }
    topicMap[key].total += 1;

    if (!isAnswered) {
      unansweredCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
      topicMap[key].correct += 1;
    } else {
      incorrectCount += 1;
    }
  });

  const totalPossibleMarks = questions.length * positiveMarks;
  const rawObtainedMarks = correctCount * positiveMarks - incorrectCount * negativeMarks;
  const obtainedMarks = Math.max(0, Math.round(rawObtainedMarks * 100) / 100);
  const attemptedCount = correctCount + incorrectCount;
  const accuracy = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const avgTimePerQuestion = questions.length > 0 ? Math.round(timeSpentSeconds / questions.length) : 0;

  const uniqueTopics = useMemo(() => Object.keys(topicMap), [questions]);

  const weakTopics = Object.entries(topicMap)
    .filter(([, data]) => data.total > 0 && data.correct / data.total < 0.6)
    .map(([, data]) => ({
      name: data.label.toUpperCase(),
      accuracy: Math.round((data.correct / data.total) * 100),
      chapterId: data.chapterId,
      unitRoute: data.unitRoute,
    }));

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    return `${mins}m ${remSecs}s`;
  };

  const outcomeData = [
    { name: 'Correct', count: correctCount, color: '#10b981' },
    { name: 'Incorrect', count: incorrectCount, color: '#f43f5e' },
    { name: 'Unanswered', count: unansweredCount, color: '#64748b' },
  ];

  const topicPerformanceData = Object.values(topicMap).map((val) => ({
    topic: val.label,
    accuracy: Math.round((val.correct / val.total) * 100),
    correct: val.correct,
    total: val.total,
  }));

  const filteredQuestions = indexedQuestions.filter(({ q }) => {
    const tKey = q.topicTag || q.chapterId;
    if (topicFilter !== 'ALL' && tKey !== topicFilter) return false;
    const selected = selectedAnswers[q.id];
    const isCorrect = selected === q.correctAnswer;
    if (filterMode === 'CORRECT') return Boolean(selected && isCorrect);
    if (filterMode === 'INCORRECT') return Boolean(selected && !isCorrect);
    if (filterMode === 'UNANSWERED') return !selected;
    return true;
  });

  return (
    <div className="space-y-6 p-4 sm:p-6 max-w-6xl w-full min-w-0 mx-auto text-slate-100">
      {/* HEADER WITH SCORE SUMMARY */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 p-6 sm:p-8 border border-slate-800 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" />
              <span>Mock Test Completed · Answers &amp; Explanations</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white">{testTitle}</h1>
            <p className="text-xs text-slate-400">
              Submitted on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
            </p>
          </div>

          {/* Big Score Stamp */}
          <div className="flex items-center space-x-6 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Score</span>
              <div className="text-3xl md:text-4xl font-black text-indigo-400">
                {obtainedMarks}
                <span className="text-xs text-slate-500 font-semibold"> / {totalPossibleMarks}</span>
              </div>
            </div>
            <div className="h-10 w-px bg-slate-800" />
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Accuracy</span>
              <div
                className={`text-3xl md:text-4xl font-black ${
                  accuracy >= 75
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : accuracy >= 50
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {accuracy}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 CORE METRIC CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Correct</span>
            <p className="text-xl font-bold text-white">
              {correctCount} <span className="text-xs text-slate-500 font-normal">/ {questions.length}</span>
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Incorrect</span>
            <p className="text-xl font-bold text-white">
              {incorrectCount} <span className="text-xs text-slate-500 font-normal">(-{incorrectCount * negativeMarks})</span>
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-slate-800 text-slate-400">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Unanswered</span>
            <p className="text-xl font-bold text-white">
              {unansweredCount} <span className="text-xs text-slate-500 font-normal">skipped</span>
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Time Taken</span>
            <p className="text-xl font-bold text-white">
              {formatTime(timeSpentSeconds)}{' '}
              <span className="text-xs text-slate-500 font-normal">({avgTimePerQuestion}s/q)</span>
            </p>
          </div>
        </div>
      </div>

      {/* SECTION TABS: ANSWERS & EXPLANATIONS FIRST BY DEFAULT */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 border border-slate-800 rounded-2xl p-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('solutions')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              activeTab === 'solutions'
                ? 'bg-blue-600 text-white shadow-sm keep-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Answers &amp; Explanations ({questions.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              activeTab === 'analytics'
                ? 'bg-blue-600 text-white shadow-sm keep-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>Performance Analytics</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onRetake && (
            <button
              onClick={onRetake}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white keep-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake Test</span>
            </button>
          )}
        </div>
      </div>

      {/* DETAILED QUESTION-BY-QUESTION ANSWERS & EXPLANATIONS */}
      {activeTab === 'solutions' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <span>Question-by-Question Answers &amp; Explanations</span>
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              {uniqueTopics.length > 1 && (
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none"
                >
                  <option value="ALL">All Topics ({uniqueTopics.length})</option>
                  {uniqueTopics.map((t) => (
                    <option key={t} value={t}>
                      {topicMap[t]?.label || t} ({topicMap[t]?.total || 0})
                    </option>
                  ))}
                </select>
              )}

              {/* Filter Pills */}
              <div className="flex flex-wrap items-center space-x-1 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                {(['ALL', 'CORRECT', 'INCORRECT', 'UNANSWERED'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setFilterMode(mode)}
                    className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition ${
                      filterMode === mode
                        ? 'bg-indigo-600 text-white keep-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode} (
                    {mode === 'ALL'
                      ? questions.length
                      : mode === 'CORRECT'
                      ? correctCount
                      : mode === 'INCORRECT'
                      ? incorrectCount
                      : unansweredCount}
                    )
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {filteredQuestions.map(({ q, number }) => {
              const selected = selectedAnswers[q.id];
              const isCorrect = selected === q.correctAnswer;
              const isSkipped = !selected;
              const correctOptObj = q.options.find((o) => o.id === q.correctAnswer);

              return (
                <div
                  key={q.id}
                  className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 hover:border-slate-700 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-white">
                        Q{number}
                      </span>
                      <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">
                        {(q.topicTag || q.chapterId).replace(/-/g, ' ')}
                      </span>
                      {q.modeTag && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                          {q.modeTag}
                        </span>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold border ${
                        isSkipped
                          ? 'bg-slate-800/80 text-slate-400 border-slate-700'
                          : isCorrect
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                          : 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {isSkipped ? (
                        <>
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Unanswered (0.0)</span>
                        </>
                      ) : isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Correct (+{positiveMarks})</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Incorrect (-{negativeMarks})</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Statement */}
                  <p className="text-[15px] sm:text-base text-slate-100 font-medium whitespace-pre-line leading-[1.85] [word-spacing:0.03em] break-words">
                    <FormattedMath text={q.statement} />
                  </p>

                  {/* Options Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt) => {
                      const isCandidateChoice = selected === opt.id;
                      const isTheCorrectChoice = q.correctAnswer === opt.id;

                      let cardStyle = 'bg-slate-950/60 border-slate-800 text-slate-300';

                      if (isTheCorrectChoice) {
                        cardStyle =
                          'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500 text-emerald-900 dark:text-emerald-300 ring-1 ring-emerald-500/30';
                      } else if (isCandidateChoice && !isCorrect) {
                        cardStyle =
                          'bg-rose-50 dark:bg-rose-500/10 border-rose-500 text-rose-900 dark:text-rose-300 ring-1 ring-rose-500/30';
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`p-3.5 sm:p-4 rounded-xl border text-xs sm:text-sm flex items-start justify-between gap-2 min-w-0 ${cardStyle}`}
                        >
                          <div className="flex items-start space-x-2.5 min-w-0">
                            <span className="font-bold flex-shrink-0">({opt.id})</span>
                            <span className="leading-[1.65] [word-spacing:0.03em] break-words min-w-0">
                              <FormattedMath text={opt.text} />
                            </span>
                          </div>
                          {isTheCorrectChoice && (
                            <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded flex-shrink-0">
                              Correct
                            </span>
                          )}
                          {isCandidateChoice && !isTheCorrectChoice && (
                            <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded flex-shrink-0">
                              Your Choice
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Direct Answer & Step-by-Step Explanation */}
                  <div className="p-4 sm:p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5 text-xs sm:text-sm min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>
                        Answer: ({q.correctAnswer}) <FormattedMath text={correctOptObj?.text || ''} />
                      </span>
                    </div>
                    <div className="flex items-start space-x-2 pt-1">
                      <Lightbulb className="w-4 h-4 text-indigo-500 dark:text-indigo-400 flex-shrink-0 mt-1" />
                      <div className="min-w-0">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">Explanation: </span>
                        <span className="text-slate-300 leading-[1.8] [word-spacing:0.03em] break-words">
                          <FormattedMath text={q.explanation} />
                        </span>
                      </div>
                    </div>

                    {q.shortcut && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 flex items-start space-x-2 text-amber-700 dark:text-amber-400 leading-[1.75] [word-spacing:0.03em]">
                        <Zap className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <div className="min-w-0 break-words">
                          <span className="font-bold">Shortcut / Mental Trick: </span>
                          <span className="text-slate-300">
                            <FormattedMath text={q.shortcut} />
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VISUAL CHARTS & WEAK TOPIC REMEDIATION TAB */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Target className="w-4 h-4 text-indigo-400" />
                <span>Response Distribution</span>
              </h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={outcomeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="count"
                    >
                      {outcomeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center space-x-6 text-xs">
                {outcomeData.map((d) => (
                  <div key={d.name} className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-slate-300 font-medium">
                      {d.name}: {d.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Topic Mastery Accuracy (%)</span>
              </h3>
              <div className="h-64 overflow-y-auto pr-1">
                <ResponsiveContainer width="100%" height={Math.max(220, topicPerformanceData.length * 32)}>
                  <BarChart
                    data={topicPerformanceData}
                    layout="vertical"
                    margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
                  >
                    <XAxis type="number" domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10 }} />
                    <YAxis dataKey="topic" type="category" stroke="#94a3b8" tick={{ fontSize: 11 }} width={120} />
                    <Tooltip
                      formatter={(value: any) => [`${value}% Accuracy`, 'Mastery']}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                    />
                    <Bar dataKey="accuracy" radius={[0, 8, 8, 0]}>
                      {topicPerformanceData.map((entry, index) => (
                        <Cell
                          key={`bar-${index}`}
                          fill={entry.accuracy >= 70 ? '#10b981' : entry.accuracy >= 40 ? '#f59e0b' : '#f43f5e'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {weakTopics.length > 0 && (
            <div className="p-6 rounded-2xl bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border border-rose-500/30 space-y-3">
              <div className="flex items-center space-x-2.5 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <h3 className="text-sm font-bold text-white">Recommended Study Review</h3>
              </div>
              <p className="text-xs text-slate-300">
                Review the concept sheets and worked examples in these areas to improve accuracy:
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                {weakTopics.map((wt) => (
                  <Link
                    key={wt.name}
                    to={wt.unitRoute}
                    className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-bold transition group"
                  >
                    <span>
                      {wt.name} ({wt.accuracy}% Accuracy)
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FOOTER ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-6 rounded-2xl bg-slate-900 border border-slate-800">
        {onExit ? (
          <button
            onClick={onExit}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center space-x-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>Back to Mock Tests</span>
          </button>
        ) : (
          <Link
            to="/student/aptitude"
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition flex items-center space-x-2"
          >
            <BookOpen className="w-4 h-4" />
            <span>Back to Aptitude Hub</span>
          </Link>
        )}

        {onRetake && (
          <button
            onClick={onRetake}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white keep-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Practice Test</span>
          </button>
        )}
      </div>
    </div>
  );
};
