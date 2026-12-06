import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { aiApi } from '../../services/aiApi';
import {
  Badge,
  ProgressBar,
} from '../../components/ui';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  Target,
  Brain,
  Code2,
  Clock,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Calendar,
  BookOpen,
  Play,
  CheckCircle2,
  XCircle,
  Loader2,
  Zap,
} from 'lucide-react';

export const StudentPerformance: React.FC = () => {
  const [codingData, setCodingData] = useState<any | null>(null);
  const [aptitudeStats, setAptitudeStats] = useState<any | null>(null);
  const [intelligence, setIntelligence] = useState<any | null>(null);
  const [practiceSession, setPracticeSession] = useState<any | null>(null);
  const [loadingPractice, setLoadingPractice] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, { isCorrect: boolean; explanation: string; shortcutMethod?: string }>>({});
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    try {
      const [codingRes, aptRes, intelRes] = await Promise.all([
        api.get('/analytics/student'),
        api.get('/aptitude/stats').catch(() => ({ data: { success: false } })),
        aiApi.getLearningIntelligence().catch(() => ({ success: false, data: null })),
      ]);

      if (codingRes.data.success) setCodingData(codingRes.data.data);
      if (aptRes.data?.success) setAptitudeStats(aptRes.data.data);
      if (intelRes?.success) setIntelligence(intelRes.data);
    } catch (err) {
      console.error('Failed to load learning intelligence data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAnalytics();
  }, []);

  const handleLaunchAdaptivePractice = async (focusTopicId?: string) => {
    setLoadingPractice(true);
    setSelectedAnswers({});
    setCheckedAnswers({});
    try {
      const res = await aiApi.generateAdaptivePracticeSession({
        count: 6,
        ...(focusTopicId ? { focusTopicId } : {}),
      });
      if (res?.success) {
        setPracticeSession(res.data);
      }
    } catch (err) {
      console.error('Failed to launch adaptive practice:', err);
    } finally {
      setLoadingPractice(false);
    }
  };

  const handleCheckAdaptiveOption = async (q: any, chosenOpt: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [q.id]: chosenOpt }));
    // Persist real DB question attempt to recalculate mastery live
    if (q.source === 'VERIFIED_BANK' && !String(q.id).startsWith('gen-')) {
      try {
        const res = await aiApi.evaluatePractice(q.id, chosenOpt);
        if (res?.success) {
          setCheckedAnswers((prev) => ({
            ...prev,
            [q.id]: {
              isCorrect: res.data.isCorrect,
              explanation: res.data.explanation || q.explanation,
              shortcutMethod: res.data.shortcutMethod || q.shortcutMethod,
            },
          }));
          void loadAnalytics();
          return;
        }
      } catch (_) {}
    }

    const isCorrect = q.correctOption === chosenOpt;
    setCheckedAnswers((prev) => ({
      ...prev,
      [q.id]: {
        isCorrect,
        explanation: q.explanation,
        shortcutMethod: q.shortcutMethod,
      },
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  const summary = codingData?.summary || {};
  const overallMastery: number = intelligence?.overallMastery ?? 0;
  const readinessLevel: string = intelligence?.readinessLevel || 'Foundational';
  const subjectPerf: any[] = intelligence?.subjectPerformance || [];
  const topicMastery: any[] = intelligence?.topicMastery || [];
  const weakDiagnostics: any[] = intelligence?.weakTopicDiagnostics || [];
  const accuracyTrends: any[] = intelligence?.accuracyTrends || [];
  const timeTrends: any[] = intelligence?.timeManagementTrends || [];
  const nextLesson: any = intelligence?.recommendedNextLesson;
  const studyPlan: any = intelligence?.studyPlan;

  const activeOrAttemptedTopics = topicMastery.filter((t) => t.status !== 'UNATTEMPTED');
  const displayTopics = (activeOrAttemptedTopics.length > 0 ? activeOrAttemptedTopics : topicMastery).slice(0, 8);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 border border-sky-200 rounded-3xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-blue-700 text-xs font-bold uppercase tracking-wider mb-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Learning Intelligence Engine</span>
              <span>•</span>
              <span>{readinessLevel}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Concept Mastery, Weak-Topic Diagnostics & Study Plan
            </h1>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl">
              Live multi-factor mastery computed from practice accuracy, assessment results, question difficulty, solving speed, and retention recency.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={loadingPractice}
              onClick={() => void handleLaunchAdaptivePractice()}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs transition shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loadingPractice ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              <span>Start Personalized Practice</span>
            </button>
            <Link
              to="/student/ai-tutor"
              className="px-4 py-2.5 rounded-2xl bg-white border border-sky-200 hover:border-blue-400 text-blue-700 font-bold text-xs transition flex items-center gap-1.5"
            >
              <Brain className="w-4 h-4" />
              <span>Ask AI Tutor</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Top Intelligence KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>Overall Concept Mastery</span>
            <Target className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-black text-blue-600">{overallMastery}%</div>
          <div className="text-[11px] font-semibold text-slate-500 mt-1">{readinessLevel}</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>Aptitude Accuracy</span>
            <Brain className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-600">{aptitudeStats?.overallAccuracy || 0}%</div>
          <div className="text-[11px] font-semibold text-slate-500 mt-1">
            {aptitudeStats?.totalCorrect || 0} of {aptitudeStats?.totalAttempted || 0} solved
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>Assessments Average</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-3xl font-black text-indigo-600">{summary.avgScore || 0}%</div>
          <div className="text-[11px] font-semibold text-slate-500 mt-1">Peak score: {summary.highestScore || 0}%</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>Coding Solved</span>
            <Code2 className="w-4 h-4 text-violet-600" />
          </div>
          <div className="text-3xl font-black text-violet-600">
            {summary.totalQuestionsSolved || 0}/{summary.totalQuestionsAttempted || 0}
          </div>
          <div className="text-[11px] font-semibold text-slate-500 mt-1">
            {summary.passedTestCases || 0} test cases passed
          </div>
        </div>
      </div>

      {/* 3. Recommended Next Lesson + Interactive Adaptive Practice Panel */}
      {nextLesson && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50/70 border border-amber-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
              <BookOpen className="w-4 h-4" />
              <span>Recommended Next Lesson • {nextLesson.suggestedDifficulty}</span>
            </div>
            <h2 className="text-base font-black text-slate-900">{nextLesson.title}</h2>
            <p className="text-xs text-slate-700 leading-relaxed max-w-3xl">{nextLesson.reason}</p>
          </div>

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => void handleLaunchAdaptivePractice(nextLesson.topicId)}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer transition"
            >
              Drill This Topic
            </button>
            <Link
              to={nextLesson.routeLink || '/student/aptitude'}
              className="px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold flex items-center gap-1 hover:bg-amber-50 transition"
            >
              <span>Study Lesson</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {practiceSession && (
        <div className="p-6 rounded-3xl bg-white border-2 border-blue-200 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-blue-600" />
                <span>Personalized Adaptive Practice Session ({practiceSession.totalQuestions} Questions)</span>
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Target duration: ~{Math.ceil((practiceSession.totalTimeLimitSeconds || 300) / 60)} mins
                {practiceSession.poorTimeManagementDetected ? ' • Adjusted with timed-speed buffer' : ''}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(practiceSession.allocations || []).map((a: any) => (
                <span
                  key={a.topicId}
                  className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-sky-100 text-blue-800 border border-sky-200"
                >
                  {a.title}: {a.allocatedQuestions} Q ({a.targetDifficulty} · {a.recommendedSecondsPerQuestion}s/Q)
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {(practiceSession.questions || []).map((q: any, idx: number) => {
              const chosen = selectedAnswers[q.id];
              const checked = checkedAnswers[q.id];
              return (
                <div key={q.id} className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-blue-800">
                      Q{idx + 1} · {q.subCategory} · {q.difficulty} ({q.recommendedSeconds}s target)
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      {q.source === 'VERIFIED_BANK' ? 'Verified Bank' : 'Validated Math Problem'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{q.question}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options || []).map((opt: any) => {
                      const isSel = chosen === opt.id;
                      const isCorrectOpt = checked && q.correctOption === opt.id;
                      let cls = 'bg-white border-sky-200 text-slate-800 hover:border-blue-400';
                      if (checked) {
                        if (isCorrectOpt) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                        else if (isSel) cls = 'bg-rose-50 border-rose-300 text-rose-800';
                      }
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(checked)}
                          onClick={() => void handleCheckAdaptiveOption(q, opt.id)}
                          className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left cursor-pointer transition ${cls}`}
                        >
                          <span className="w-5 h-5 rounded bg-sky-100 text-blue-800 font-bold flex items-center justify-center text-[10px]">
                            {opt.id}
                          </span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                  {checked && (
                    <div className="p-3 rounded-xl bg-white border border-sky-200 text-xs space-y-1">
                      <div className={`font-bold flex items-center gap-1.5 ${checked.isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {checked.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        <span>{checked.isCorrect ? 'Correct!' : `Correct Answer: ${q.correctOption}`}</span>
                      </div>
                      <p className="text-slate-700">{checked.explanation}</p>
                      {checked.shortcutMethod && (
                        <p className="text-amber-800 font-medium">Shortcut: {checked.shortcutMethod}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Weak-Topic Root-Cause Diagnostics & Topic-Wise Mastery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Weak-Topic Analysis & Explanations</span>
            </h3>
            <Badge variant="indigo" size="xs">
              {weakDiagnostics.length} Flagged
            </Badge>
          </div>

          {weakDiagnostics.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              No weak topics flagged yet — solve practice sets or complete an assessment to unlock root-cause diagnostics.
            </p>
          ) : (
            <div className="space-y-3">
              {weakDiagnostics.slice(0, 5).map((w) => (
                <div key={w.topicId} className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-slate-900">{w.topic}</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      Mastery {w.masteryScore}%
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(w.weakSignals || []).map((sig: string) => (
                      <span key={sig} className="text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-sky-200 text-blue-700">
                        {sig.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed">{w.explanation}</p>
                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <span className="font-semibold text-blue-700">{w.recommendedAction}</span>
                    <button
                      type="button"
                      onClick={() => void handleLaunchAdaptivePractice(w.topicId)}
                      className="text-blue-600 font-bold hover:underline cursor-pointer flex-shrink-0 ml-2"
                    >
                      Practice →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Topic-Wise Concept Mastery
            </h3>
            <span className="text-[11px] text-slate-500">Confidence-adjusted scores</span>
          </div>

          <div className="space-y-3">
            {displayTopics.map((t) => (
              <div key={t.topicId} className="p-3 rounded-xl bg-sky-50/50 border border-sky-100 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                  <span>{t.title}</span>
                  <span className="text-blue-700 font-mono">
                    {t.masteryScore}% · {t.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <ProgressBar value={t.masteryScore} color="gradient" size="sm" showPercentage={false} />
                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{t.attemptsCount} attempt(s) · Accuracy {t.rawAccuracy}%</span>
                  <span>
                    {t.avgSecondsPerQuestion > 0
                      ? `Speed: ${t.avgSecondsPerQuestion}s/Q (target ${t.targetSecondsPerQuestion}s)`
                      : `Target speed: ${t.targetSecondsPerQuestion}s/Q`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Charts: Subject-Wise Performance, Accuracy Trends & Time Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-4">
            Subject-Wise Mastery (%)
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" />
                <XAxis dataKey="subject" stroke="#475569" fontSize={10} />
                <YAxis domain={[0, 100]} stroke="#475569" fontSize={11} />
                <Tooltip />
                <Bar dataKey="avgMastery" name="Mastery %" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-4">
            Accuracy Trends (%)
          </h3>
          <div className="h-60 w-full">
            {accuracyTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={accuracyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" />
                  <XAxis dataKey="label" stroke="#475569" fontSize={10} />
                  <YAxis domain={[0, 100]} stroke="#475569" fontSize={11} />
                  <Tooltip />
                  <Line type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center">
                Complete practice questions or assessments to record live accuracy progression.
              </div>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>Time Management (Sec / Q)</span>
          </h3>
          <div className="h-60 w-full">
            {timeTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0f2fe" />
                  <XAxis dataKey="label" stroke="#475569" fontSize={10} />
                  <YAxis stroke="#475569" fontSize={11} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="avgSecondsPerQuestion" name="Actual (s/Q)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="targetSecondsPerQuestion" name="Target (s/Q)" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 text-center">
                Attempt timed problems or exams to track per-question speed vs benchmark.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6. Personalized Daily Study Schedule */}
      {studyPlan && (
        <div className="p-5 rounded-2xl bg-white border border-sky-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>Today&apos;s Personalized Study Schedule ({studyPlan.dailyStudyMinutes} mins)</span>
            </h3>
            <Link to="/student/placement-training" className="text-xs font-bold text-blue-600 hover:underline">
              Placement Training →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(studyPlan.dailyPlan || []).map((blk: any) => (
              <div key={blk.blockOrder} className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-blue-700">
                  <span>{blk.activityType.replace(/_/g, ' ')}</span>
                  <span>{blk.durationMinutes} min · {blk.targetDifficulty}</span>
                </div>
                <div className="text-sm font-black text-slate-900">{blk.topic}</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{blk.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
