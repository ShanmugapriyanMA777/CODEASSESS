import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Badge, StatCard, ProgressBar, EmptyState } from '../../components/ui';
import {
  placementApi,
  PlacementLearningMaterial,
  PlacementQuestionItem,
} from '../../services/placementApi';
import { PlacementMathText } from '../../components/placement/PlacementMathText';
import { PlacementPracticeRunner } from '../../components/placement/PlacementPracticeRunner';
import { PlacementAssessmentRunner } from '../../components/placement/PlacementAssessmentRunner';
import { PlacementStudyGuideBody } from '../../components/placement/PlacementStudyGuideBody';
import {
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Filter,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Loader2,
  Search,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';

type ActiveView = 'DASHBOARD' | 'TOPIC' | 'SEARCH' | 'TESTS';

const QUESTION_TYPES = [
  { value: 'ALL', label: 'All Formats' },
  { value: 'MCQ', label: 'MCQ' },
  { value: 'NUMERICAL', label: 'Numerical' },
  { value: 'FILL_IN_BLANK', label: 'Fill in the Blank' },
  { value: 'TRUE_FALSE', label: 'True / False' },
  { value: 'SHORT_ANSWER', label: 'Short Answer' },
  { value: 'DESCRIPTIVE', label: 'Descriptive' },
  { value: 'LOGICAL_REASONING', label: 'Logical Reasoning' },
  { value: 'VERBAL_ABILITY', label: 'Verbal Ability' },
  { value: 'CODING', label: 'Coding' },
];

export const PlacementTraining: React.FC = () => {
  const [view, setView] = useState<ActiveView>('DASHBOARD');
  const [loadingDash, setLoadingDash] = useState(true);
  const [dashError, setDashError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<any>(null);

  // Selected subject & topic for Learning / Practice workspace
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [topicTab, setTopicTab] = useState<'MATERIAL' | 'PRACTICE'>('PRACTICE');
  const [practiceMode, setPracticeMode] = useState<'learning' | 'practice'>('practice');

  const [topicLoading, setTopicLoading] = useState(false);
  const [topicDetail, setTopicDetail] = useState<any>(null);
  const [topicCompanyFilter, setTopicCompanyFilter] = useState('ALL');
  const [topicTypeFilter, setTopicTypeFilter] = useState('ALL');
  const [topicSearch, setTopicSearch] = useState('');
  const [topicPage, setTopicPage] = useState(1);
  const [markingComplete, setMarkingComplete] = useState(false);

  // Global Question Bank Search state
  const [searchSubjectId, setSearchSubjectId] = useState('ALL');
  const [searchCompany, setSearchCompany] = useState('ALL');
  const [searchType, setSearchType] = useState('ALL');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchMode, setSearchMode] = useState<'learning' | 'practice'>('practice');
  const [searchPage, setSearchPage] = useState(1);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<PlacementQuestionItem[]>([]);
  const [searchPagination, setSearchPagination] = useState<{
    total: number;
    page: number;
    totalPages: number;
    limit: number;
    startNumber?: number;
  }>({ total: 0, page: 1, totalPages: 1, limit: 30, startNumber: 1 });

  const loadDashboard = async () => {
    setLoadingDash(true);
    setDashError(null);
    try {
      const res = await placementApi.getDashboard();
      if (res.success) {
        setDashboard(res.data);
        if (!selectedSubjectId && res.data.subjects?.length > 0) {
          setSelectedSubjectId(res.data.subjects[0].id);
        }
      } else {
        setDashError(res.message || 'Could not load Placement Training dashboard.');
      }
    } catch (err: any) {
      setDashError(err.response?.data?.message || 'Failed to load Placement Training data.');
    } finally {
      setLoadingDash(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadTopicWorkspace = async (
    topicId: string,
    opts?: {
      mode?: 'learning' | 'practice';
      company?: string;
      questionType?: string;
      search?: string;
      page?: number;
    }
  ) => {
    if (!topicId) return;
    setTopicLoading(true);
    try {
      const res = await placementApi.getTopicDetail(topicId, {
        mode: opts?.mode ?? practiceMode,
        company: (opts?.company ?? topicCompanyFilter) !== 'ALL' ? (opts?.company ?? topicCompanyFilter) : undefined,
        questionType:
          (opts?.questionType ?? topicTypeFilter) !== 'ALL' ? (opts?.questionType ?? topicTypeFilter) : undefined,
        search: opts?.search ?? (topicSearch.trim() || undefined),
        page: opts?.page ?? topicPage,
        limit: 40,
      });
      if (res.success) {
        setTopicDetail(res.data);
        if (
          res.data.learningMaterials?.length > 0 &&
          res.data.questions?.length === 0
        ) {
          setTopicTab('MATERIAL');
        }
      }
    } catch (err) {
      console.error('Load topic detail error:', err);
    } finally {
      setTopicLoading(false);
    }
  };

  const openTopic = (subjectId: string, topicId: string, defaultTab: 'MATERIAL' | 'PRACTICE' = 'PRACTICE') => {
    setSelectedSubjectId(subjectId);
    setSelectedTopicId(topicId);
    setTopicTab(defaultTab);
    setTopicCompanyFilter('ALL');
    setTopicTypeFilter('ALL');
    setTopicSearch('');
    setTopicPage(1);
    setView('TOPIC');
    loadTopicWorkspace(topicId, { mode: practiceMode, company: 'ALL', questionType: 'ALL', search: '', page: 1 });
  };

  const runGlobalSearch = async (override?: {
    subjectId?: string;
    company?: string;
    questionType?: string;
    search?: string;
    mode?: 'learning' | 'practice';
    page?: number;
  }) => {
    setSearchLoading(true);
    try {
      const sSub = override?.subjectId ?? searchSubjectId;
      const sComp = override?.company ?? searchCompany;
      const sType = override?.questionType ?? searchType;
      const sKey = override?.search ?? searchKeyword;
      const sMode = override?.mode ?? searchMode;
      const sPage = override?.page ?? searchPage;

      const res = await placementApi.searchQuestions({
        mode: sMode,
        subjectId: sSub !== 'ALL' ? sSub : undefined,
        company: sComp !== 'ALL' ? sComp : undefined,
        questionType: sType !== 'ALL' ? sType : undefined,
        search: sKey.trim() || undefined,
        page: sPage,
        limit: 30,
      });
      if (res.success) {
        setSearchResults(res.data.questions || []);
        setSearchPagination(res.data.pagination || { total: 0, page: 1, totalPages: 1, limit: 30 });
      }
    } catch (err) {
      console.error('Search placement questions failed:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  const openCompanyBank = (companyName: string) => {
    setSearchSubjectId('ALL');
    setSearchCompany(companyName);
    setSearchType('ALL');
    setSearchKeyword('');
    setSearchPage(1);
    setView('SEARCH');
    runGlobalSearch({ subjectId: 'ALL', company: companyName, questionType: 'ALL', search: '', page: 1 });
  };

  const handleMarkLearningComplete = async () => {
    if (!selectedTopicId || markingComplete) return;
    setMarkingComplete(true);
    try {
      await placementApi.markLearningComplete(selectedTopicId);
      await loadDashboard();
    } catch (err) {
      console.error('Mark learning complete error:', err);
    } finally {
      setMarkingComplete(false);
    }
  };

  const subjects: any[] = dashboard?.subjects || [];
  const companies: Array<{ name: string; count: number }> = dashboard?.companies || [];
  const summary = dashboard?.summary || {
    totalSubjects: 0,
    totalTopics: 0,
    totalQuestions: 0,
    totalLearningMaterials: 0,
    attemptedQuestions: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    unattemptedQuestions: 0,
    overallCompletionPercentage: 0,
    accuracyPercentage: 0,
    totalPdfSources: 0,
  };

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === selectedSubjectId) || subjects[0],
    [subjects, selectedSubjectId]
  );

  if (loadingDash && !dashboard) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-sm font-medium">Loading Placement Training repository...</p>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white p-6 shadow-lg border border-blue-400/20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold tracking-wide">
              <Briefcase className="w-3.5 h-3.5" />
              PLACEMENT TRAINING HUB
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Placement Training Hub
            </h1>
            <p className="text-sm text-blue-100 max-w-2xl">
              Topic-wise study guides, formulas, solved papers, company interview banks, and coding practice.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setView('DASHBOARD')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                view === 'DASHBOARD'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selectedTopicId && activeSubject?.topics?.[0]) {
                  openTopic(activeSubject.id, activeSubject.topics[0].id);
                } else {
                  setView('TOPIC');
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                view === 'TOPIC'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Study & Practice
            </button>
            <button
              type="button"
              onClick={() => {
                setView('SEARCH');
                if (searchResults.length === 0) runGlobalSearch();
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                view === 'SEARCH'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Search className="w-4 h-4" />
              Question Bank
            </button>
            <button
              type="button"
              onClick={() => setView('TESTS')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                view === 'TESTS'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Trophy className="w-4 h-4" />
              Topic &amp; Full Tests
            </button>
            <Link
              to="/student/coding-prep"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-400 text-slate-950 hover:bg-emerald-300 shadow-sm transition"
            >
              <Layers className="w-4 h-4" />
              18-Topic Coding Sheet (359 Qs)
            </Link>
          </div>
        </div>
      </div>

      {dashError && (
        <Card className="p-4 border-rose-200 bg-rose-50 text-rose-700 text-sm flex items-center justify-between">
          <span>{dashError}</span>
          <Button size="sm" variant="secondary" onClick={loadDashboard}>
            Retry
          </Button>
        </Card>
      )}

      {/* ==================================================================== */}
      {/* VIEW 1: STUDENT PLACEMENT TRAINING DASHBOARD                          */}
      {/* ==================================================================== */}
      {view === 'DASHBOARD' && (
        <div className="space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Subjects & Topics"
              value={`${summary.totalSubjects} / ${summary.totalTopics}`}
              subtitle={`${summary.totalLearningMaterials} verified study guides & notes`}
              icon={<Layers className="w-5 h-5" />}
              accentColor="indigo"
            />
            <StatCard
              title="Total Digitized Questions"
              value={summary.totalQuestions.toLocaleString()}
              subtitle={`${summary.unattemptedQuestions.toLocaleString()} unattempted remaining`}
              icon={<Brain className="w-5 h-5" />}
              accentColor="blue"
            />
            <StatCard
              title="Attempted / Accuracy"
              value={`${summary.attemptedQuestions} (${summary.accuracyPercentage}%)`}
              subtitle={`${summary.correctAnswers} correct · ${summary.incorrectAnswers} incorrect`}
              icon={<Target className="w-5 h-5" />}
              accentColor="emerald"
            />
            <StatCard
              title="Overall Completion"
              value={`${summary.overallCompletionPercentage}%`}
              subtitle={`${dashboard?.recentResults?.length || 0} completed mock assessments`}
              icon={<GraduationCap className="w-5 h-5" />}
              accentColor="violet"
            />
          </div>

          {/* Overall Progress Bar + Quick Company Banks */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card className="p-5 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  Overall Placement Preparation Progress
                </h2>
                <Badge variant="indigo">
                  {summary.attemptedQuestions} / {summary.totalQuestions} Solved
                </Badge>
              </div>
              <ProgressBar
                value={summary.attemptedQuestions}
                max={Math.max(1, summary.totalQuestions)}
                color="gradient"
                size="lg"
                label="Published Repository Completion"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div className="rounded-xl bg-sky-50/80 dark:bg-slate-800/70 p-3 border border-sky-100 dark:border-slate-700">
                  <p className="text-[11px] font-semibold text-slate-500">Attempted</p>
                  <p className="text-lg font-bold text-slate-900 dark:text-white">{summary.attemptedQuestions}</p>
                </div>
                <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 p-3 border border-emerald-200/70 dark:border-emerald-900">
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">Correct</p>
                  <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{summary.correctAnswers}</p>
                </div>
                <div className="rounded-xl bg-rose-50/80 dark:bg-rose-950/30 p-3 border border-rose-200/70 dark:border-rose-900">
                  <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-400">Incorrect</p>
                  <p className="text-lg font-bold text-rose-700 dark:text-rose-300">{summary.incorrectAnswers}</p>
                </div>
                <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 p-3 border border-amber-200/70 dark:border-amber-900">
                  <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">Unattempted</p>
                  <p className="text-lg font-bold text-amber-700 dark:text-amber-300">{summary.unattemptedQuestions}</p>
                </div>
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-600" />
                  Company Archives
                </h2>
                <span className="text-xs text-slate-500">{companies.length} companies</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Jump directly into real previous placement papers by company:
              </p>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                {companies.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => openCompanyBank(c.name)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-sky-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition cursor-pointer"
                  >
                    <span>{c.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white dark:bg-slate-900 text-blue-700 dark:text-sky-300 font-bold">
                      {c.count}
                    </span>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Subject Selector + Topic Breakdown */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Subjects & Topic-Wise Modules
              </h2>
              <div className="flex flex-wrap gap-2">
                {subjects.map((sub, sIdx) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSubjectId(sub.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      activeSubject?.id === sub.id
                        ? 'bg-blue-600 text-white keep-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-sky-200 dark:border-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    {sIdx + 1}. {sub.name} ({sub.totalQuestions})
                  </button>
                ))}
              </div>
            </div>

            {activeSubject ? (
              <Card className="w-full min-w-0 max-w-full overflow-hidden p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-sky-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {activeSubject.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {activeSubject.topics?.length || 0} topics · {activeSubject.totalQuestions} questions · {activeSubject.totalMaterials} study modules
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSearchSubjectId(activeSubject.id);
                        setSearchCompany('ALL');
                        setSearchType('ALL');
                        setSearchKeyword('');
                        setSearchPage(1);
                        setView('SEARCH');
                        runGlobalSearch({ subjectId: activeSubject.id, company: 'ALL', questionType: 'ALL', search: '', page: 1 });
                      }}
                    >
                      Search Subject Bank
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setView('TESTS')}
                    >
                      Take Subject Test
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {(activeSubject.topics || []).map((topic: any, tIdx: number) => (
                    <div
                      key={topic.id}
                      className="min-w-0 rounded-xl border border-sky-200/80 dark:border-slate-800 bg-sky-50/40 dark:bg-slate-900/70 p-4 flex flex-col justify-between gap-3 hover:border-blue-400 transition"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                            <span className="text-blue-600 dark:text-sky-400 mr-1.5 font-extrabold">
                              {String(tIdx + 1).padStart(2, '0')}.
                            </span>
                            {topic.name}
                          </h4>
                          {topic.completedLearning && (
                            <Badge variant="success">Studied</Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          <Badge variant="primary">{topic.totalQuestions} Questions</Badge>
                          {topic.totalMaterials > 0 && (
                            <Badge variant="indigo">{topic.totalMaterials} Guides</Badge>
                          )}
                        </div>
                        <ProgressBar
                          value={topic.attemptedCount || 0}
                          max={Math.max(1, topic.totalQuestions || 1)}
                          size="sm"
                          color="blue"
                          label={`${topic.attemptedCount || 0}/${topic.totalQuestions} attempted`}
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {topic.totalMaterials > 0 && (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="flex-1"
                            onClick={() => openTopic(activeSubject.id, topic.id, 'MATERIAL')}
                          >
                            Learn
                          </Button>
                        )}
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => openTopic(activeSubject.id, topic.id, 'PRACTICE')}
                        >
                          Practice
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ) : (
              <EmptyState
                title="No Published Subjects Yet"
                description="Ask your Placement Admin to publish verified content."
              />
            )}
          </div>

          {/* Recent Practice Activity & Recent Mock Test Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                Recent Practice Activity
              </h3>
              {dashboard?.recentActivity?.length > 0 ? (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {dashboard.recentActivity.map((act: any) => (
                    <div
                      key={act.id}
                      className="rounded-xl border border-sky-100 dark:border-slate-800 p-3 flex items-start justify-between gap-3 bg-white dark:bg-slate-900"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="indigo">{act.uniqueCode}</Badge>
                          <Badge variant="default">{act.companyTag}</Badge>
                          <span className="text-[11px] font-semibold text-slate-500 truncate">
                            {act.topicName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 truncate">
                          {act.questionPreview}
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        {act.isCorrect === true && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        )}
                        {act.isCorrect === false && (
                          <XCircle className="w-5 h-5 text-rose-500" />
                        )}
                        {act.isCorrect === null && (
                          <Badge variant="default">Self-Review</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No practice attempts yet. Select any topic above to start practicing!
                </p>
              )}
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                Recent Topic & Full Assessments
              </h3>
              {dashboard?.recentResults?.length > 0 ? (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {dashboard.recentResults.map((r: any) => (
                    <div
                      key={r.id}
                      className="rounded-xl border border-sky-100 dark:border-slate-800 p-3 flex items-center justify-between gap-3 bg-white dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {r.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {r.correctAnswers}/{r.totalQuestions} correct · {Math.round((r.timeTakenSeconds || 0) / 60)}m {(r.timeTakenSeconds || 0) % 60}s
                        </p>
                      </div>
                      <Badge variant={r.scorePercentage >= 60 ? 'success' : 'warning'}>
                        {r.scorePercentage}%
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No timed assessments completed yet. Switch to "Topic & Full Tests" to attempt one.
                </p>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: TOPIC LEARNING MATERIAL & QUESTION-ANSWER WORKSPACE           */}
      {/* ==================================================================== */}
      {view === 'TOPIC' && (
        <div className="space-y-4">
          {/* Topic Selector & Breadcrumb Bar */}
          <Card className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedSubjectId}
                onChange={(e) => {
                  const s = subjects.find((item) => item.id === e.target.value);
                  setSelectedSubjectId(e.target.value);
                  if (s?.topics?.[0]) {
                    openTopic(s.id, s.topics[0].id);
                  }
                }}
                className="px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                {subjects.map((s, sIdx) => (
                  <option key={s.id} value={s.id}>
                    {sIdx + 1}. {s.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedTopicId}
                onChange={(e) => openTopic(selectedSubjectId, e.target.value, topicTab)}
                className="px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold max-w-xs"
              >
                {(activeSubject?.topics || []).map((t: any, tIdx: number) => (
                  <option key={t.id} value={t.id}>
                    {String(tIdx + 1).padStart(2, '0')}. {t.name} ({t.totalQuestions} Qs)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTopicTab('MATERIAL')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  topicTab === 'MATERIAL'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-sky-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Learning Material ({topicDetail?.learningMaterials?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setTopicTab('PRACTICE')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  topicTab === 'PRACTICE'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-sky-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Questions ({topicDetail?.pagination?.total || 0})
              </button>
              <Button size="sm" variant="secondary" onClick={handleMarkLearningComplete} loading={markingComplete}>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Mark Topic Studied
              </Button>
            </div>
          </Card>

          {topicLoading ? (
            <Card className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              Loading topic content...
            </Card>
          ) : (
            <>
              {topicTab === 'MATERIAL' && (
                <div className="space-y-4">
                  {topicDetail?.learningMaterials?.length > 0 ? (
                    topicDetail.learningMaterials.map((mat: PlacementLearningMaterial, mIdx: number) => (
                      <Card key={mat.id} className="w-full min-w-0 max-w-full overflow-hidden p-5 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-100 dark:border-slate-800">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <Badge variant="primary">Guide {String(mIdx + 1).padStart(2, '0')}</Badge>
                              <Badge variant="indigo">{mat.materialType}</Badge>
                            </div>
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">
                              {mat.title}
                            </h3>
                          </div>
                        </div>

                        {mat.formulas && mat.formulas.length > 0 && (
                          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-4 space-y-2">
                            <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                              Key Formulas & Shortcuts
                            </p>
                            <div className="space-y-1.5">
                              {mat.formulas.map((f, idx) => (
                                <PlacementMathText key={idx} content={f} className="font-mono text-xs" />
                              ))}
                            </div>
                          </div>
                        )}

                        <PlacementStudyGuideBody contentMarkdown={mat.contentMarkdown} />

                        {mat.examples && mat.examples.length > 0 && (
                          <div className="rounded-xl bg-sky-50/80 dark:bg-slate-800/70 border border-sky-200 dark:border-slate-700 p-4 space-y-2">
                            <p className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-sky-300">
                              Solved Examples
                            </p>
                            {mat.examples.map((ex, idx) => (
                              <PlacementMathText key={idx} content={ex} />
                            ))}
                          </div>
                        )}

                        {mat.media && mat.media.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {mat.media.map((med, idx) => (
                              <div key={idx} className="rounded-xl border border-sky-200 p-2 bg-white">
                                <img src={med.url} alt="Topic diagram" className="max-h-72 mx-auto rounded" loading="lazy" />
                              </div>
                            ))}
                          </div>
                        )}
                      </Card>
                    ))
                  ) : (
                    <EmptyState
                      title="No Standalone Theory Notes in This Topic"
                      description="This topic contains direct placement problems and solutions. Switch to the Questions tab to practice!"
                    />
                  )}
                </div>
              )}

              {topicTab === 'PRACTICE' && (
                <div className="space-y-4">
                  {/* Filters within Topic */}
                  <Card className="p-3.5 flex flex-wrap items-center gap-2.5">
                    <Filter className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <select
                      value={topicCompanyFilter}
                      onChange={(e) => {
                        setTopicCompanyFilter(e.target.value);
                        setTopicPage(1);
                        loadTopicWorkspace(selectedTopicId, { company: e.target.value, page: 1 });
                      }}
                      className="px-3 py-1.5 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                    >
                      <option value="ALL">All Companies</option>
                      {companies.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={topicTypeFilter}
                      onChange={(e) => {
                        setTopicTypeFilter(e.target.value);
                        setTopicPage(1);
                        loadTopicWorkspace(selectedTopicId, { questionType: e.target.value, page: 1 });
                      }}
                      className="px-3 py-1.5 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                    >
                      {QUESTION_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex-1 min-w-[200px] flex items-center gap-2">
                      <input
                        type="text"
                        value={topicSearch}
                        onChange={(e) => setTopicSearch(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            setTopicPage(1);
                            loadTopicWorkspace(selectedTopicId, { search: topicSearch, page: 1 });
                          }
                        }}
                        placeholder="Search within topic..."
                        className="w-full px-3 py-1.5 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                      <Button
                        size="sm"
                        onClick={() => {
                          setTopicPage(1);
                          loadTopicWorkspace(selectedTopicId, { search: topicSearch, page: 1 });
                        }}
                      >
                        Filter
                      </Button>
                    </div>
                  </Card>

                  <PlacementPracticeRunner
                    questions={topicDetail?.questions || []}
                    mode={practiceMode}
                    startNumber={topicDetail?.pagination?.startNumber || (topicPage - 1) * 40 + 1}
                    totalCount={topicDetail?.pagination?.total || 0}
                    onModeChange={(nextMode) => {
                      setPracticeMode(nextMode);
                      loadTopicWorkspace(selectedTopicId, { mode: nextMode, page: topicPage });
                    }}
                    onAnswered={loadDashboard}
                  />

                  {topicDetail?.pagination?.totalPages > 1 && (
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs text-slate-500">
                        Page {topicDetail.pagination.page} of {topicDetail.pagination.totalPages} ({topicDetail.pagination.total} total questions)
                      </span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={topicPage <= 1}
                          onClick={() => {
                            const nextP = topicPage - 1;
                            setTopicPage(nextP);
                            loadTopicWorkspace(selectedTopicId, { page: nextP });
                          }}
                        >
                          Previous Batch
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={topicPage >= topicDetail.pagination.totalPages}
                          onClick={() => {
                            const nextP = topicPage + 1;
                            setTopicPage(nextP);
                            loadTopicWorkspace(selectedTopicId, { page: nextP });
                          }}
                        >
                          Next Batch
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 3: GLOBAL DIGITIZED QUESTION BANK SEARCH                         */}
      {/* ==================================================================== */}
      {view === 'SEARCH' && (
        <div className="space-y-4">
          <Card className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Subject</label>
              <select
                value={searchSubjectId}
                onChange={(e) => setSearchSubjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                <option value="ALL">All Subjects</option>
                {subjects.map((s, sIdx) => (
                  <option key={s.id} value={s.id}>
                    {sIdx + 1}. {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Company</label>
              <select
                value={searchCompany}
                onChange={(e) => setSearchCompany(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                <option value="ALL">All Companies</option>
                {companies.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.count})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Question Type</label>
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                {QUESTION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2 flex gap-2">
              <div className="flex-1">
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Keyword / Company</label>
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setSearchPage(1);
                      runGlobalSearch({ page: 1 });
                    }
                  }}
                  placeholder="Search question text or company..."
                  className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
              <Button
                className="self-end"
                loading={searchLoading}
                onClick={() => {
                  setSearchPage(1);
                  runGlobalSearch({ page: 1 });
                }}
              >
                Search
              </Button>
            </div>
          </Card>

          <PlacementPracticeRunner
            questions={searchResults}
            mode={searchMode}
            startNumber={searchPagination?.startNumber || (searchPage - 1) * 30 + 1}
            totalCount={searchPagination?.total || 0}
            onModeChange={(nextMode) => {
              setSearchMode(nextMode);
              runGlobalSearch({ mode: nextMode, page: searchPage });
            }}
            onAnswered={loadDashboard}
          />

          {searchPagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                Page {searchPagination.page} of {searchPagination.totalPages} ({searchPagination.total} matches)
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={searchPage <= 1}
                  onClick={() => {
                    const p = searchPage - 1;
                    setSearchPage(p);
                    runGlobalSearch({ page: p });
                  }}
                >
                  Previous Batch
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={searchPage >= searchPagination.totalPages}
                  onClick={() => {
                    const p = searchPage + 1;
                    setSearchPage(p);
                    runGlobalSearch({ page: p });
                  }}
                >
                  Next Batch
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* VIEW 4: TOPIC-WISE TESTS & FULL APTITUDE ASSESSMENT                    */}
      {/* ==================================================================== */}
      {view === 'TESTS' && (
        <PlacementAssessmentRunner
          subjects={subjects}
          companies={companies}
          onTestSubmitted={loadDashboard}
        />
      )}
    </div>
  );
};
