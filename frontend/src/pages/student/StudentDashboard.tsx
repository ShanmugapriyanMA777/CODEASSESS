import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { aiApi } from '../../services/aiApi';
import { Assessment, Submission } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import {
  Button,
  Card,
  Badge,
  StatCard,
  ProgressBar,
} from '../../components/ui';
import {
  Brain,
  Code2,
  FileCheck2,
  Award,
  Flame,
  ArrowRight,
  TrendingUp,
  Target,
  Clock,
  Play,
  Layers,
  AlertCircle,
  Sparkles,
  BookOpenCheck,
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [codingAnalytics, setCodingAnalytics] = useState<any>(null);
  const [aptitudeStats, setAptitudeStats] = useState<any>(null);
  const [learningIntel, setLearningIntel] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [assessRes, subsRes, statsRes, aptRes, intelRes] = await Promise.all([
          api.get('/assessments'),
          api.get('/submissions?limit=5'),
          api.get('/analytics/student'),
          api.get('/aptitude/stats').catch(() => ({ data: { success: false } })),
          aiApi.getLearningIntelligence().catch(() => ({ success: false, data: null })),
        ]);

        if (assessRes.data.success) setAssessments(assessRes.data.data);
        if (subsRes.data.success) setSubmissions(subsRes.data.data.submissions);
        if (statsRes.data.success) setCodingAnalytics(statsRes.data.data);
        if (aptRes.data?.success) setAptitudeStats(aptRes.data.data);
        if (intelRes?.success) setLearningIntel(intelRes.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );
  }

  const activeAssessments = assessments.filter((a) => {
    const attempt = a.attempts?.[0];
    return attempt?.status !== 'COMPLETED';
  });

  const dailyGoalTarget = 10;
  const dailyGoalCurrent = Math.min(
    dailyGoalTarget,
    (aptitudeStats?.totalAttempted || 0) + (submissions.length || 0)
  );

  return (
    <div className="space-y-6">
      {/* 1. Personalized Welcome & Learning Streak Banner */}
      <div className="bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-100 dark:from-[#06261c] dark:via-[#0b1815] dark:to-[#2e0c21] border border-sky-200 dark:border-emerald-500/35 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-sm">
        {/* Subtle decorative glow shapes in background */}
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-sky-200/50 dark:bg-emerald-500/20 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-blue-200/50 dark:bg-pink-500/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center space-x-2 text-sky-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
              <span>Candidate Portal</span>
              <span>•</span>
              <span>{user?.studentProfile?.department || 'Computer Science & Engineering'}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-emerald-50 tracking-tight flex items-center gap-2.5">
              <span>Welcome back, {user?.name?.split(' ')[0]}</span>
              <span className="text-2xl">👋</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-600 dark:text-emerald-100/80 mt-1.5 max-w-xl leading-relaxed">
              Roll No: <span className="text-sky-800 dark:text-pink-300 font-mono font-bold">{user?.studentProfile?.rollNumber || '22CS001'}</span> • Enhance your quantitative reasoning and coding skills with targeted practice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Learning Streak Pill */}
            <div className="flex items-center space-x-2 px-3.5 py-2.5 rounded-2xl bg-amber-500/15 dark:bg-pink-950/50 border border-amber-500/30 dark:border-pink-500/40 text-amber-800 dark:text-pink-200 text-xs font-bold shadow-sm">
              <Flame className="w-4 h-4 text-amber-500 dark:text-pink-400 fill-current animate-pulse" />
              <span>{aptitudeStats?.learningStreakDays || 3} Day Streak!</span>
            </div>

            <Link
              to="/student/aptitude"
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-emerald-500 dark:to-teal-500 dark:hover:from-emerald-400 dark:hover:to-teal-400 text-white keep-white font-bold text-xs transition shadow-md shadow-blue-500/25 dark:shadow-emerald-500/25"
            >
              <Brain className="w-4 h-4" />
              <span>Aptitude Academy</span>
            </Link>

            <Link
              to="/student/practice"
              className="flex items-center space-x-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-pink-950/50 hover:bg-sky-50 dark:hover:bg-pink-900/60 text-slate-800 dark:text-pink-100 border border-sky-200 dark:border-pink-500/40 text-xs font-bold transition shadow-sm"
            >
              <Code2 className="w-4 h-4 text-blue-600 dark:text-pink-400" />
              <span>Coding Arena</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Dual Competency & Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Aptitude Accuracy */}
        <StatCard
          title="Aptitude Accuracy"
          value={`${aptitudeStats?.overallAccuracy || 0}%`}
          subtitle={`${aptitudeStats?.totalCorrect || 0} of ${aptitudeStats?.totalAttempted || 0} solved`}
          icon={<Brain className="w-5 h-5" />}
          accentColor="indigo"
          trend={{ value: '+4%', label: 'this week' }}
        />

        {/* Coding Problems Solved */}
        <StatCard
          title="Coding Problems Solved"
          value={codingAnalytics?.summary?.totalQuestionsSolved || 0}
          subtitle={`of ${codingAnalytics?.summary?.totalQuestionsAttempted || 0} attempted`}
          icon={<Code2 className="w-5 h-5" />}
          accentColor="violet"
          trend={{ value: `${codingAnalytics?.summary?.accuracy || 0}%`, label: 'case pass rate' }}
        />

        {/* Average Assessment Score */}
        <StatCard
          title="Avg Assessment Score"
          value={`${codingAnalytics?.summary?.avgScore || 0}%`}
          subtitle={`Highest: ${codingAnalytics?.summary?.highestScore || 0}%`}
          icon={<Award className="w-5 h-5" />}
          accentColor="emerald"
        />

        {/* Active Assignments */}
        <StatCard
          title="Assigned Assessments"
          value={assessments.length}
          subtitle={`${activeAssessments.length} pending completion`}
          icon={<FileCheck2 className="w-5 h-5" />}
          accentColor="amber"
        />
      </div>

      {/* 3. Daily Goals, Adaptive Intelligence & Shortcuts */}
      {learningIntel && (
        <div className="p-5 rounded-3xl bg-white border border-sky-200 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-700">
              <Sparkles className="w-4 h-4" />
              <span>Overall Concept Mastery: {learningIntel.overallMastery}%</span>
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-blue-800 text-[10px]">
                {learningIntel.readinessLevel}
              </span>
            </div>
            {learningIntel.recommendedNextLesson && (
              <p className="text-xs text-slate-700 leading-relaxed max-w-3xl">
                <strong className="text-slate-900">Next Recommended Focus ({learningIntel.recommendedNextLesson.title}):</strong>{' '}
                {learningIntel.recommendedNextLesson.reason}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <Link
              to="/student/performance"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <span>Learning Intelligence</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Practice Goal Widget (1 Col) */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-400" />
                <span>Daily Practice Goal</span>
              </h3>
              <Badge variant="indigo" size="xs">
                {dailyGoalCurrent}/{dailyGoalTarget} Goals
              </Badge>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Solve at least 8 Aptitude MCQs and 2 coding problems every day to maintain placement readiness.
            </p>
            <ProgressBar
              value={dailyGoalCurrent}
              max={dailyGoalTarget}
              label="Today's Completion"
              color="gradient"
              size="md"
            />
          </div>

          <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              {dailyGoalCurrent >= dailyGoalTarget ? '🎉 Goal achieved for today!' : 'Keep going! Complete 2 more questions.'}
            </span>
            <Link
              to="/student/aptitude"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>Practice</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Card>

        {/* Quick Launchpad Shortcuts (2 Cols) */}
        <Card className="lg:col-span-2">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
            <span>Continue Learning & Practice</span>
            <Sparkles className="w-4 h-4 text-indigo-400" />
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Shortcut 1: Aptitude Academy */}
            <Link
              to="/student/aptitude"
              className="group p-4 rounded-xl bg-sky-50/60 dark:bg-[#071410] border border-sky-100 dark:border-emerald-500/25 hover:border-blue-300 dark:hover:border-pink-400/55 hover:bg-sky-100/60 dark:hover:bg-[#0b1f19] transition flex flex-col justify-between"
            >
              <div>
                <div className="p-2.5 rounded-xl bg-blue-500/10 dark:bg-emerald-500/15 text-blue-600 dark:text-emerald-400 w-fit mb-3 group-hover:scale-105 transition">
                  <Brain className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-emerald-50 group-hover:text-blue-600 dark:group-hover:text-emerald-300 transition">
                  Aptitude Academy
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Quantitative, Logical, Verbal & DI practice with shortcut tricks.
                </p>
              </div>
              <span className="text-[11px] text-blue-600 dark:text-emerald-400 font-semibold mt-3 flex items-center gap-1">
                <span>Start Practice</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>

            {/* Shortcut 2: Coding Arena */}
            <Link
              to="/student/practice"
              className="group p-4 rounded-xl bg-sky-50/60 dark:bg-[#071410] border border-sky-100 dark:border-pink-500/25 hover:border-blue-300 dark:hover:border-pink-400/60 hover:bg-sky-100/60 dark:hover:bg-[#190b14] transition flex flex-col justify-between"
            >
              <div>
                <div className="p-2.5 rounded-xl bg-indigo-500/10 dark:bg-pink-500/15 text-indigo-600 dark:text-pink-400 w-fit mb-3 group-hover:scale-105 transition">
                  <Code2 className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-emerald-50 group-hover:text-indigo-600 dark:group-hover:text-pink-300 transition">
                  Coding Arena
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  Python, Java, C, C++ editor with hidden test case evaluation.
                </p>
              </div>
              <span className="text-[11px] text-indigo-600 dark:text-pink-400 font-semibold mt-3 flex items-center gap-1">
                <span>Solve Problems</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>

            {/* Shortcut 3: DSA & Coding Prep */}
            <Link
              to="/student/coding-prep"
              className="group p-4 rounded-xl bg-sky-50/60 dark:bg-[#071410] border border-sky-100 dark:border-emerald-500/25 hover:border-blue-300 dark:hover:border-emerald-400/60 hover:bg-sky-100/60 dark:hover:bg-[#0b1f19] transition flex flex-col justify-between"
            >
              <div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 dark:bg-gradient-to-br dark:from-emerald-500/20 dark:to-pink-500/20 text-amber-600 dark:text-pink-300 w-fit mb-3 group-hover:scale-105 transition">
                  <Layers className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-emerald-50 group-hover:text-amber-600 dark:group-hover:text-emerald-300 transition">
                  DSA & Coding Prep
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  18-topic DSA curriculum with Python, Java, C++ & C solutions.
                </p>
              </div>
              <span className="text-[11px] text-amber-600 dark:text-pink-300 font-semibold mt-3 flex items-center gap-1">
                <span>Explore 359 Problems</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>
          </div>
        </Card>
      </div>

      {/* 4. Assigned Assessments Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-base font-bold text-white">Assigned Assessments</h2>
            <Badge variant="indigo" size="xs">
              {assessments.length} total
            </Badge>
          </div>
          <Link
            to="/student/assessments"
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center space-x-1"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {assessments.length === 0 ? (
          <div className="bg-white dark:bg-slate-900/50 border border-sky-100 dark:border-slate-800 rounded-2xl p-8 text-center shadow-xs">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-xs text-slate-600 dark:text-slate-400">No assessments assigned to your cohort currently.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assessments.map((assessment) => {
              const attempt = assessment.attempts?.[0];
              const result = assessment.results?.[0];
              const isCompleted = attempt?.status === 'COMPLETED';

              return (
                <div
                  key={assessment.id}
                  className="bg-white dark:bg-slate-900/90 border border-sky-100 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between transition shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <Badge
                        variant={isCompleted ? 'success' : 'indigo'}
                        size="xs"
                        dot
                      >
                        {isCompleted ? 'Completed' : 'Assigned / Ready'}
                      </Badge>
                      <div className="flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{assessment.duration} mins</span>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">
                      {assessment.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
                      {assessment.description || 'Full assessment in proctored environment.'}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-[11px] py-2 border-y border-sky-100 dark:border-slate-800/60 mb-4 text-slate-700 dark:text-slate-300">
                      <div>
                        <span className="text-slate-500">Type:</span>{' '}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{assessment.type || 'CODING'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Total Marks:</span>{' '}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{assessment.totalMarks}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {isCompleted ? (
                      <div className="flex items-center justify-between">
                        <div className="text-xs">
                          <span className="text-slate-500 dark:text-slate-400">Scored: </span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                            {result?.obtainedMarks || 0} / {assessment.totalMarks}
                          </span>
                        </div>
                        <Link
                          to={`/student/assessment/${assessment.id}/result`}
                          className="px-3.5 py-1.5 rounded-xl bg-sky-50 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-slate-700 text-xs text-blue-700 dark:text-slate-200 font-bold border border-sky-200 dark:border-slate-700 transition"
                        >
                          View Result
                        </Link>
                      </div>
                    ) : (
                      <Link
                        to={`/student/assessment/${assessment.id}`}
                        className="w-full flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-emerald-500 dark:to-pink-500 dark:hover:from-emerald-400 dark:hover:to-pink-400 text-white keep-white font-bold text-xs transition shadow-md shadow-blue-500/20 dark:shadow-emerald-500/20"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{attempt ? 'Resume Assessment' : 'Start Assessment'}</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Recent Submissions Feed */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent Problem Submissions</h2>
          <Link
            to="/student/submissions"
            className="text-xs text-blue-600 dark:text-indigo-400 hover:text-blue-700 font-semibold flex items-center space-x-1"
          >
            <span>All submissions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900/90 border border-sky-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sky-50/70 dark:bg-slate-950/80 border-b border-sky-100 dark:border-slate-800 text-sky-900 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Problem</th>
                  <th className="px-4 py-3.5">Language</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Score</th>
                  <th className="px-4 py-3.5">Test Cases Passed</th>
                  <th className="px-5 py-3.5 text-right">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100 dark:divide-slate-800/60">
                {submissions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      No code submissions logged yet. Start coding practice or an assigned assessment!
                    </td>
                  </tr>
                ) : (
                  submissions.map((sub) => (
                    <tr key={sub.id} className="hover:bg-sky-50/50 dark:hover:bg-slate-800/30 transition">
                      <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">{sub.question.title}</td>
                      <td className="px-4 py-3.5 font-mono uppercase text-slate-700 dark:text-slate-300 font-bold">
                        {sub.language}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={
                            sub.status === 'ACCEPTED'
                              ? 'success'
                              : sub.status === 'PARTIAL'
                              ? 'warning'
                              : 'danger'
                          }
                          size="xs"
                        >
                          {sub.status.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 font-bold font-mono text-slate-200">
                        {sub.marks} / {sub.question.marks}
                      </td>
                      <td className="px-4 py-3.5 text-slate-300 font-mono">
                        {sub.testCasesPassed} / {sub.totalTestCases}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-400 font-mono">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
