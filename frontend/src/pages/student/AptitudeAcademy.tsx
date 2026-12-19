import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { AptitudeQuestion } from '../../types';
import { FormattedMath } from '../../components/common/FormattedMath';
import {
  Button,
  Card,
  Badge,
  Tabs,
  StatCard,
  ProgressBar,
  EmptyState,
} from '../../components/ui';
import {
  Brain,
  Calculator,
  Compass,
  BookOpen,
  BarChart2,
  Bookmark,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sparkles,
  Timer,
  RotateCcw,
  Search,
  Filter,
  ArrowRight,
  Lightbulb,
  Zap,
  BookmarkCheck,
} from 'lucide-react';

export const AptitudeAcademy: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [subCategoryFilter, setSubCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState<any>(null);

  // Practice state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [evaluatedResult, setEvaluatedResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [enableTimer, setEnableTimer] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerActive, setTimerActive] = useState(false);

  // Review & Bookmarks modes
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [incorrectList, setIncorrectList] = useState<any[]>([]);

  // Load stats
  const fetchStats = async () => {
    try {
      const res = await api.get('/aptitude/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (e) {
      console.error('Failed to load aptitude stats', e);
    }
  };

  // Load questions based on active tab and filters
  const fetchQuestions = async () => {
    setLoading(true);
    setSelectedOption(null);
    setEvaluatedResult(null);

    try {
      if (activeTab === 'BOOKMARKS') {
        const res = await api.get('/aptitude/bookmarks');
        if (res.data.success) {
          setBookmarks(res.data.data);
          const mapped = res.data.data.map((b: any) => ({
            ...b.question,
            isBookmarked: true,
          }));
          setQuestions(mapped);
          setCurrentIndex(0);
        }
      } else if (activeTab === 'INCORRECT') {
        const res = await api.get('/aptitude/practice/incorrect');
        if (res.data.success) {
          setIncorrectList(res.data.data);
          const mapped = res.data.data.map((m: any) => ({
            ...m.question,
            lastAttempt: {
              selectedOption: m.selectedOption,
              isCorrect: false,
              attemptedAt: m.attemptedAt,
            },
          }));
          setQuestions(mapped);
          setCurrentIndex(0);
        }
      } else {
        const params: any = { limit: 100 };
        if (activeTab !== 'ALL') params.category = activeTab;
        if (subCategoryFilter !== 'All') params.subCategory = subCategoryFilter;
        if (difficultyFilter !== 'All') params.difficulty = difficultyFilter;
        if (searchQuery) params.search = searchQuery;

        const res = await api.get('/aptitude/questions', { params });
        if (res.data.success) {
          setQuestions(res.data.data.questions);
          setCurrentIndex(0);
        }
      }
    } catch (err) {
      console.error('Failed to load questions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [activeTab, subCategoryFilter, difficultyFilter]);

  // Practice Timer Countdown
  useEffect(() => {
    let interval: any = null;
    if (timerActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerActive) {
      setTimerActive(false);
      // Auto-submit if an option was selected
      if (selectedOption && !evaluatedResult) {
        handleSubmitAnswer();
      }
    }
    return () => clearInterval(interval);
  }, [timerActive, timerSeconds, selectedOption, evaluatedResult]);

  const currentQ = questions[currentIndex];

  const handleStartPracticeWithTimer = () => {
    setEnableTimer(true);
    setTimerSeconds(60);
    setTimerActive(true);
  };

  const handleSelectOption = (optId: string) => {
    if (evaluatedResult) return; // Prevent changing after submission
    setSelectedOption(optId);
  };

  const handleSubmitAnswer = async () => {
    if (!currentQ || !selectedOption || submitting) return;
    setSubmitting(true);
    try {
      const res = await api.post('/aptitude/practice/submit', {
        questionId: currentQ.id,
        selectedOption,
        timeSpentSeconds: enableTimer ? 60 - timerSeconds : 0,
      });

      if (res.data.success) {
        setEvaluatedResult(res.data.data);
        setTimerActive(false);
        fetchStats(); // Update accuracy and attempted count
      }
    } catch (err) {
      console.error('Failed to submit practice answer', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setEvaluatedResult(null);
      if (enableTimer) {
        setTimerSeconds(60);
        setTimerActive(true);
      }
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setSelectedOption(null);
      setEvaluatedResult(null);
      if (enableTimer) {
        setTimerSeconds(60);
        setTimerActive(true);
      }
    }
  };

  const handleToggleBookmark = async () => {
    if (!currentQ) return;
    try {
      const res = await api.post('/aptitude/bookmarks', {
        questionId: currentQ.id,
      });
      if (res.data.success) {
        setQuestions((prev) =>
          prev.map((q, idx) =>
            idx === currentIndex ? { ...q, isBookmarked: res.data.data.bookmarked } : q
          )
        );
        fetchStats();
      }
    } catch (err) {
      console.error('Failed to toggle bookmark', err);
    }
  };

  const tabsConfig = [
    { id: 'ALL', label: 'All Modules', icon: <Brain className="w-4 h-4" /> },
    { id: 'QUANTITATIVE', label: 'Quantitative', icon: <Calculator className="w-4 h-4" /> },
    { id: 'LOGICAL', label: 'Logical Reasoning', icon: <Compass className="w-4 h-4" /> },
    { id: 'VERBAL', label: 'Verbal Ability', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'DATA_INTERPRETATION', label: 'Data Interpretation', icon: <BarChart2 className="w-4 h-4" /> },
    { id: 'BOOKMARKS', label: 'Saved Bookmarks', icon: <Bookmark className="w-4 h-4" />, count: stats?.bookmarksCount },
    { id: 'INCORRECT', label: 'Review Mistakes', icon: <AlertTriangle className="w-4 h-4" /> },
  ];

  // Distinct subcategories for active category
  const availableSubCategories = Array.from(
    new Set(questions.map((q) => q.subCategory).filter(Boolean))
  );

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Brain className="w-4 h-4" />
              <span>Aptitude Academy</span>
              <span>•</span>
              <span>Practice Engine</span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Aptitude & Reasoning Mastery
            </h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Sharpen your speed, mental math, and analytical reasoning across Quantitative, Logical, Verbal, and Data Interpretation tracks.
            </p>
          </div>

          {/* Quick Metrics Header */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2 text-center">
              <span className="text-[11px] text-slate-400 block">Accuracy</span>
              <span className="text-lg font-bold text-emerald-400 font-mono">
                {stats?.overallAccuracy || 0}%
              </span>
            </div>
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2 text-center">
              <span className="text-[11px] text-slate-400 block">Questions Solved</span>
              <span className="text-lg font-bold text-white font-mono">
                {stats?.totalCorrect || 0} / {stats?.totalAttempted || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Domain Navigation Tabs */}
      <Tabs
        tabs={tabsConfig}
        activeTab={activeTab}
        onChange={(tabId) => {
          setActiveTab(tabId);
          setSubCategoryFilter('All');
        }}
        variant="pills"
      />

      {/* Filter and Search Bar */}
      {activeTab !== 'BOOKMARKS' && activeTab !== 'INCORRECT' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* SubCategory Filter */}
            {availableSubCategories.length > 0 && (
              <div className="flex items-center space-x-1.5">
                <span className="text-xs text-slate-400 font-medium">Topic:</span>
                <select
                  value={subCategoryFilter}
                  onChange={(e) => setSubCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="All">All Topics ({questions.length})</option>
                  {availableSubCategories.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Difficulty Filter */}
            <div className="flex items-center space-x-1.5">
              <span className="text-xs text-slate-400 font-medium">Difficulty:</span>
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Timed Practice Toggle */}
          <div className="flex items-center gap-2">
            {!enableTimer ? (
              <Button
                variant="outline"
                size="sm"
                icon={<Timer className="w-3.5 h-3.5 text-amber-400" />}
                onClick={handleStartPracticeWithTimer}
              >
                Timed Mode (60s)
              </Button>
            ) : (
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-lg">
                <Timer className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                <span className="text-xs font-mono font-bold text-amber-300">
                  {timerSeconds}s
                </span>
                <button
                  onClick={() => {
                    setEnableTimer(false);
                    setTimerActive(false);
                  }}
                  className="text-[10px] text-slate-400 hover:text-white underline ml-1"
                >
                  Turn off
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Practice Workspace */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          icon={<Brain className="w-8 h-8 text-indigo-400" />}
          title={
            activeTab === 'BOOKMARKS'
              ? 'No Bookmarks Saved'
              : activeTab === 'INCORRECT'
              ? 'Zero Mistakes Logged'
              : 'No Questions Found'
          }
          description={
            activeTab === 'BOOKMARKS'
              ? 'Flag questions during practice to review their shortcut methods and proofs here.'
              : activeTab === 'INCORRECT'
              ? 'Great job! As you attempt practice questions, incorrect responses will automatically appear here for review.'
              : 'Try selecting a different category or clearing your search filters.'
          }
          action={{
            label: 'Browse All Questions',
            onClick: () => {
              setActiveTab('ALL');
              setSubCategoryFilter('All');
              setDifficultyFilter('All');
            },
          }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Practice Panel (3 Cols) */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="relative overflow-hidden">
              {/* Question Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4">
                <div className="flex items-center space-x-2">
                  <Badge variant="indigo" size="sm">
                    {currentQ.category.replace('_', ' ')}
                  </Badge>
                  <span className="text-slate-600 dark:text-slate-400">•</span>
                  <span className="text-xs text-slate-300 font-semibold">{currentQ.subCategory}</span>
                  <Badge
                    variant={
                      currentQ.difficulty === 'Easy'
                        ? 'easy'
                        : currentQ.difficulty === 'Medium'
                        ? 'medium'
                        : 'hard'
                    }
                    size="xs"
                  >
                    {currentQ.difficulty}
                  </Badge>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs font-mono text-slate-400">
                    Q {currentIndex + 1} of {questions.length}
                  </span>
                  <button
                    onClick={handleToggleBookmark}
                    className={`p-1.5 rounded-lg border transition ${
                      currentQ.isBookmarked
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                    title={currentQ.isBookmarked ? 'Remove Bookmark' : 'Bookmark Question'}
                  >
                    {currentQ.isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4 fill-current" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div className="text-sm md:text-base font-medium text-slate-100 leading-relaxed whitespace-pre-line py-2">
                <FormattedMath text={currentQ.question} />
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 gap-2.5 mt-6">
                {currentQ.options.map((opt) => {
                  const isSelected = selectedOption === opt.id;
                  const isSubmitted = Boolean(evaluatedResult);
                  const isCorrect = evaluatedResult?.correctOption === opt.id;
                  const isWrong = isSelected && !evaluatedResult?.isCorrect;

                  let optClasses =
                    'border-slate-800 bg-slate-950/60 hover:bg-slate-800/60 text-slate-200';

                  if (isSelected && !isSubmitted) {
                    optClasses =
                      'border-indigo-500 bg-indigo-500/15 text-white ring-1 ring-indigo-500/50 shadow-sm';
                  } else if (isSubmitted) {
                    if (isCorrect) {
                      optClasses =
                        'border-emerald-500 bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/50';
                    } else if (isWrong) {
                      optClasses =
                        'border-rose-500 bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/50';
                    } else {
                      optClasses = 'border-slate-800/60 bg-slate-950/30 text-slate-500 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`flex items-start text-left p-3.5 rounded-xl border transition-all duration-150 ${optClasses} cursor-pointer`}
                    >
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs mr-3 flex-shrink-0 transition ${
                          isSelected && !isSubmitted
                            ? 'bg-indigo-600 text-white'
                            : isSubmitted && isCorrect
                            ? 'bg-emerald-600 text-white'
                            : isSubmitted && isWrong
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {opt.id}
                      </div>
                      <span className="text-xs sm:text-sm font-medium mt-0.5">
                        <FormattedMath text={opt.text} />
                      </span>
                      {isSubmitted && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 ml-auto flex-shrink-0" />
                      )}
                      {isSubmitted && isWrong && (
                        <XCircle className="w-5 h-5 text-rose-400 ml-auto flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-800/80">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrevQuestion}
                  disabled={currentIndex === 0}
                >
                  Previous
                </Button>

                <div className="flex items-center gap-2">
                  {!evaluatedResult ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSubmitAnswer}
                      disabled={!selectedOption || submitting}
                      loading={submitting}
                      icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                    >
                      Check Answer
                    </Button>
                  ) : (
                    <Button
                      variant="violet"
                      size="sm"
                      onClick={handleNextQuestion}
                      disabled={currentIndex === questions.length - 1}
                      icon={<ArrowRight className="w-3.5 h-3.5" />}
                      iconPosition="right"
                    >
                      Next Question
                    </Button>
                  )}
                </div>
              </div>

              {/* Step-by-Step Solution & Shortcut Callouts */}
              {(evaluatedResult || currentQ.explanation) && (
                <div className="mt-6 space-y-3 animate-in fade-in duration-300">
                  {/* Detailed Explanation */}
                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4">
                    <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold mb-2">
                      <Lightbulb className="w-4 h-4 text-indigo-400" />
                      <span>Step-by-Step Solution</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                      <FormattedMath text={evaluatedResult?.explanation || currentQ.explanation} />
                    </p>
                  </div>

                  {/* Shortcut Trick / Formula Method */}
                  {(evaluatedResult?.shortcutMethod || currentQ.shortcutMethod) && (
                    <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 rounded-xl p-4">
                      <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold mb-1.5">
                        <Zap className="w-4 h-4 text-amber-400 fill-current" />
                        <span>Mental Math / Shortcut Trick</span>
                      </div>
                      <p className="text-xs sm:text-sm text-amber-200/90 leading-relaxed">
                        <FormattedMath text={evaluatedResult?.shortcutMethod || currentQ.shortcutMethod} />
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Quick Navigator & Topic Mastery Sidebar (1 Col) */}
          <div className="space-y-4">
            {/* Question Quick Palette */}
            <Card>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Question Navigator</span>
                <span className="text-[11px] font-normal text-slate-400 font-mono">
                  {questions.length} total
                </span>
              </h4>

              <div className="grid grid-cols-5 gap-2 max-h-56 overflow-y-auto p-1">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAttempted = Boolean(q.lastAttempt);

                  return (
                    <button
                      key={q.id}
                      onClick={() => {
                        setCurrentIndex(idx);
                        setSelectedOption(null);
                        setEvaluatedResult(null);
                      }}
                      className={`h-8 rounded-lg text-xs font-bold font-mono transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white ring-2 ring-indigo-400 shadow-sm'
                          : isAttempted
                          ? q.lastAttempt?.isCorrect
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </Card>

            {/* Category Performance Card */}
            <Card>
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
                <span>Domain Accuracy</span>
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              </h4>

              <div className="space-y-3">
                <div>
                  <ProgressBar
                    value={stats?.categoryStats?.QUANTITATIVE?.accuracy || 0}
                    label="Quantitative"
                    color="indigo"
                    size="sm"
                  />
                </div>
                <div>
                  <ProgressBar
                    value={stats?.categoryStats?.LOGICAL?.accuracy || 0}
                    label="Logical Reasoning"
                    color="violet"
                    size="sm"
                  />
                </div>
                <div>
                  <ProgressBar
                    value={stats?.categoryStats?.VERBAL?.accuracy || 0}
                    label="Verbal Ability"
                    color="emerald"
                    size="sm"
                  />
                </div>
                <div>
                  <ProgressBar
                    value={stats?.categoryStats?.DATA_INTERPRETATION?.accuracy || 0}
                    label="Data Interpretation"
                    color="amber"
                    size="sm"
                  />
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
