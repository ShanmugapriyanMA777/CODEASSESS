import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import rawDataset from '../../data/codingPrep/coding_dataset.json';
import {
  CodingDataset,
  CodingLanguage,
  CodingProblem,
  CodingSubmissionRecord,
  buildStarterCode,
} from '../../data/codingPrep/codingPrepTypes';
import {
  BIG_O_BENCHMARKS,
  COMPLEXITY_QUIZZES,
  COMPLEXITY_SECTIONS,
} from '../../data/codingPrep/complexityGuideData';
import { codingPrepApi, RunTestCaseResult } from '../../services/codingPrepApi';
import { MonacoCodeEditor } from '../../components/editor/MonacoCodeEditor';
import { useAiContext } from '../../contexts/AiContext';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Cpu,
  FileCode2,
  Filter,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Search,
  Send,
  Shuffle,
  Sparkles,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';

const DATASET = rawDataset as unknown as CodingDataset;

const DIFFICULTY_BADGE: Record<'Easy' | 'Medium' | 'Hard', string> = {
  Easy: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Medium: 'bg-amber-100 text-amber-900 border-amber-200',
  Hard: 'bg-rose-100 text-rose-800 border-rose-200',
};

const LANG_OPTIONS: { id: CodingLanguage; label: string; short: string }[] = [
  { id: 'python', label: 'Python 3', short: 'Python' },
  { id: 'java', label: 'Java 17', short: 'Java' },
  { id: 'cpp', label: 'C++ 17', short: 'C++' },
  { id: 'c', label: 'C 11', short: 'C' },
];

const LS_SOLVED_KEY = 'codeassess_coding_prep_solved_v1';
const LS_BOOKMARK_KEY = 'codeassess_coding_prep_bookmarks_v1';
const LS_SUBMISSIONS_KEY = 'codeassess_coding_prep_submissions_v1';

function readJsonSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export const CodingPrep: React.FC = () => {
  const { topicSlug, problemSlug } = useParams<{ topicSlug?: string; problemSlug?: string }>();
  const navigate = useNavigate();
  const { setPageContext, askAiTutor } = useAiContext();

  // Persistent tracking state
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => readJsonSet(LS_SOLVED_KEY));
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(() => readJsonSet(LS_BOOKMARK_KEY));
  const [submissionsMap, setSubmissionsMap] = useState<Record<string, CodingSubmissionRecord[]>>(() => {
    try {
      const raw = localStorage.getItem(LS_SUBMISSIONS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Explorer filters
  const [activeSection, setActiveSection] = useState<'ALL' | 'A' | 'B' | 'C' | 'D'>('ALL');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(topicSlug || 'ALL');
  const [selectedSubtopicFilter, setSelectedSubtopicFilter] = useState<string>('ALL');
  const [difficultyFilter, setDifficultyFilter] = useState<'ALL' | 'Easy' | 'Medium' | 'Hard'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SOLVED' | 'TODO'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Topic 3 (Complexity) interactive quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizChecked, setQuizChecked] = useState<Record<string, boolean>>({});

  // Workspace IDE state
  const [language, setLanguage] = useState<CodingLanguage>('python');
  const [code, setCode] = useState<string>('');
  const [leftTab, setLeftTab] = useState<'description' | 'solutions' | 'complexity' | 'submissions'>('description');
  const [solutionLang, setSolutionLang] = useState<CodingLanguage>('python');
  const [showSharedModule, setShowSharedModule] = useState(false);
  const [copiedSol, setCopiedSol] = useState(false);

  const [consoleTab, setConsoleTab] = useState<'testcase' | 'result'>('testcase');
  const [selectedCaseIdx, setSelectedCaseIdx] = useState<number>(0); // -1 means Custom Input
  const [customInput, setCustomInput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResults, setRunResults] = useState<RunTestCaseResult[] | null>(null);
  const [submitSummary, setSubmitSummary] = useState<any | null>(null);
  const [execError, setExecError] = useState<string | null>(null);

  // Resolve active problem from route param
  const activeProblem: CodingProblem | null = useMemo(() => {
    if (!problemSlug) return null;
    return (
      DATASET.problems.find((p) => p.slug === problemSlug || p.id === problemSlug) || null
    );
  }, [problemSlug]);

  // Sync URL topicSlug cleanly
  useEffect(() => {
    if (topicSlug && DATASET.topics.some((t) => t.id === topicSlug)) {
      setSelectedTopicId(topicSlug);
      const tMeta = DATASET.topics.find((t) => t.id === topicSlug);
      if (tMeta) setActiveSection(tMeta.sectionKey);
      setSelectedSubtopicFilter('ALL');
    } else if (!topicSlug && !problemSlug) {
      setSelectedTopicId('ALL');
      setSelectedSubtopicFilter('ALL');
    }
  }, [topicSlug, problemSlug]);

  // Reset IDE state when switching problem
  useEffect(() => {
    if (!activeProblem) {
      const topicMeta = DATASET.topics.find((t) => t.id === selectedTopicId);
      setPageContext({
        category: 'DSA Coding Preparation',
        chapter: topicMeta ? topicMeta.title : '18-Topic DSA Roadmap',
        topic: topicMeta ? topicMeta.shortTitle : 'Coding Practice Hub',
        difficulty: topicMeta?.difficultyFocus || 'Medium',
      });
      return;
    }

    setLeftTab('description');
    setConsoleTab('testcase');
    setSelectedCaseIdx(0);
    setCustomInput(activeProblem.defaultCustomInput || activeProblem.examples?.[0]?.input || '');
    setRunResults(null);
    setSubmitSummary(null);
    setExecError(null);
    setShowSharedModule(false);
    setCode(buildStarterCode(activeProblem, language));

    setPageContext({
      category: 'DSA Coding Prep',
      chapter: `${activeProblem.topicId} (${activeProblem.code})`,
      topic: activeProblem.title,
      lessonId: activeProblem.id,
      difficulty: activeProblem.difficulty,
    });
  }, [activeProblem?.id]);

  // Persist helpers
  const persistSolved = (next: Set<string>) => {
    setSolvedIds(next);
    try {
      localStorage.setItem(LS_SOLVED_KEY, JSON.stringify(Array.from(next)));
    } catch {}
  };

  const toggleSolved = (problemId: string) => {
    const next = new Set(solvedIds);
    if (next.has(problemId)) next.delete(problemId);
    else next.add(problemId);
    persistSolved(next);
  };

  const toggleBookmark = (problemId: string) => {
    const next = new Set(bookmarkedIds);
    if (next.has(problemId)) next.delete(problemId);
    else next.add(problemId);
    setBookmarkedIds(next);
    try {
      localStorage.setItem(LS_BOOKMARK_KEY, JSON.stringify(Array.from(next)));
    } catch {}
  };

  const recordSubmission = (rec: CodingSubmissionRecord) => {
    setSubmissionsMap((prev) => {
      const list = [rec, ...(prev[rec.problemId] || [])].slice(0, 15);
      const updated = { ...prev, [rec.problemId]: list };
      try {
        localStorage.setItem(LS_SUBMISSIONS_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const activeTopicMeta = useMemo(
    () => DATASET.topics.find((t) => t.id === selectedTopicId) || null,
    [selectedTopicId]
  );

  // Filtered topics in sidebar/grid
  const visibleTopics = useMemo(() => {
    if (activeSection === 'ALL') return DATASET.topics;
    return DATASET.topics.filter((t) => t.sectionKey === activeSection);
  }, [activeSection]);

  // Filtered problem list
  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DATASET.problems.filter((p) => {
      if (activeSection !== 'ALL' && p.sectionKey !== activeSection) return false;
      if (selectedTopicId !== 'ALL' && p.topicId !== selectedTopicId) return false;
      if (difficultyFilter !== 'ALL' && p.difficulty !== difficultyFilter) return false;
      if (statusFilter === 'SOLVED' && !solvedIds.has(p.id)) return false;
      if (statusFilter === 'TODO' && solvedIds.has(p.id)) return false;
      if (selectedSubtopicFilter !== 'ALL') {
        const subNeedle = selectedSubtopicFilter.toLowerCase();
        const combined = `${p.subtopic} ${p.title} ${p.problemStatement}`.toLowerCase();
        const words = subNeedle.split(/\s+/).filter((w) => w.length > 3);
        const directMatch = combined.includes(subNeedle);
        const kwMatch = words.some((w) => combined.includes(w));
        if (!directMatch && !kwMatch) return false;
      }
      if (q) {
        const hay = `${p.code} ${p.title} ${p.subtopic} ${p.topicId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeSection, selectedTopicId, difficultyFilter, statusFilter, selectedSubtopicFilter, searchQuery, solvedIds]);

  // Prev / Next problem inside current topic
  const topicProblemsPool = useMemo(() => {
    if (!activeProblem) return [];
    return DATASET.problems.filter((p) => p.topicId === activeProblem.topicId);
  }, [activeProblem]);

  const currentIdxInTopic = activeProblem
    ? topicProblemsPool.findIndex((p) => p.id === activeProblem.id)
    : -1;
  const prevProblem = currentIdxInTopic > 0 ? topicProblemsPool[currentIdxInTopic - 1] : null;
  const nextProblem =
    currentIdxInTopic >= 0 && currentIdxInTopic < topicProblemsPool.length - 1
      ? topicProblemsPool[currentIdxInTopic + 1]
      : null;

  // Global stats
  const stats = useMemo(() => {
    let easyTotal = 0, easySolved = 0;
    let medTotal = 0, medSolved = 0;
    let hardTotal = 0, hardSolved = 0;
    for (const p of DATASET.problems) {
      const s = solvedIds.has(p.id);
      if (p.difficulty === 'Easy') { easyTotal++; if (s) easySolved++; }
      else if (p.difficulty === 'Hard') { hardTotal++; if (s) hardSolved++; }
      else { medTotal++; if (s) medSolved++; }
    }
    return {
      total: DATASET.problems.length,
      solved: solvedIds.size,
      easyTotal,
      easySolved,
      medTotal,
      medSolved,
      hardTotal,
      hardSolved,
    };
  }, [solvedIds]);

  const handleOpenProblem = (p: CodingProblem) => {
    navigate(`/student/coding-prep/${p.topicId}/${p.slug}`);
  };

  const workspaceTopRef = useRef<HTMLDivElement | null>(null);

  const handleSelectTopic = (tid: string, scrollToTop = false) => {
    setSelectedTopicId(tid);
    setSelectedSubtopicFilter('ALL');
    if (tid === 'ALL') {
      navigate('/student/coding-prep');
    } else {
      const meta = DATASET.topics.find((t) => t.id === tid);
      if (meta) setActiveSection(meta.sectionKey);
      navigate(`/student/coding-prep/${tid}`);
    }
    if (scrollToTop) {
      setTimeout(() => {
        workspaceTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const handlePickRandom = () => {
    const pool = filteredProblems.length > 0 ? filteredProblems : DATASET.problems;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) handleOpenProblem(pick);
  };

  const handleLanguageSwitch = (nextLang: CodingLanguage) => {
    setLanguage(nextLang);
    if (activeProblem) {
      setCode(buildStarterCode(activeProblem, nextLang));
    }
  };

  const handleLoadReferenceIntoEditor = (targetLang: CodingLanguage) => {
    if (!activeProblem) return;
    const sol = activeProblem.solutions[targetLang];
    if (!sol) return;
    setLanguage(targetLang);
    if (sol.kind === 'standalone' || sol.kind === 'matched_function' || sol.kind === 'matched_helper') {
      setCode(sol.code);
    } else {
      const shared = DATASET.topicHelpers?.[activeProblem.topicId]?.sharedModules?.[
        targetLang as 'java' | 'cpp' | 'c'
      ];
      setCode(shared || sol.code);
    }
  };

  const handleRunCode = async () => {
    if (!activeProblem || isRunning) return;
    setIsRunning(true);
    setConsoleTab('result');
    setExecError(null);
    setSubmitSummary(null);
    setRunResults(null);
    try {
      const useCustom = selectedCaseIdx === -1 || activeProblem.judgeMode !== 'stdin';
      const res = await codingPrepApi.runCode({
        problemId: activeProblem.id,
        language,
        sourceCode: code,
        customInput: useCustom ? customInput : undefined,
      });
      if (res.success) {
        setRunResults(res.data.results || []);
      } else {
        setExecError(res.message || 'Execution failed');
      }
    } catch (err: any) {
      setExecError(err.response?.data?.message || 'Execution request failed. Make sure you are signed in.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!activeProblem || isSubmitting) return;
    setIsSubmitting(true);
    setConsoleTab('result');
    setExecError(null);
    setRunResults(null);
    setSubmitSummary(null);
    try {
      const res = await codingPrepApi.submitCode({
        problemId: activeProblem.id,
        language,
        sourceCode: code,
      });
      if (res.success) {
        const data = res.data;
        setSubmitSummary(data);
        recordSubmission({
          id: `sub-${Date.now()}`,
          problemId: activeProblem.id,
          language,
          status: data.status,
          passed: data.testCasesPassed || 0,
          total: data.totalTestCases || 0,
          runtimeMs: data.averageExecutionTime || 0,
          code,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
        if (data.status === 'ACCEPTED') {
          const next = new Set(solvedIds);
          next.add(activeProblem.id);
          persistSolved(next);
        }
      } else {
        setExecError(res.message || 'Submission failed');
      }
    } catch (err: any) {
      setExecError(err.response?.data?.message || 'Submission request failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ════════════════════════════════════════════════════════════════════════════
  // VIEW A: SPLIT-PANE CODING PROBLEM WORKSPACE
  // ════════════════════════════════════════════════════════════════════════════
  if (activeProblem) {
    const isSolved = solvedIds.has(activeProblem.id);
    const isBookmarked = bookmarkedIds.has(activeProblem.id);
    const topicMeta = DATASET.topics.find((t) => t.id === activeProblem.topicId);
    const topicHelper = DATASET.topicHelpers?.[activeProblem.topicId];
    const activeSol = activeProblem.solutions[solutionLang];
    const problemSubmissions = submissionsMap[activeProblem.id] || [];
    const sampleCases = activeProblem.judgeMode === 'stdin'
      ? activeProblem.testCases.filter((tc) => !tc.isHidden)
      : [];

    return (
      <div className="w-full min-w-0 max-w-7xl mx-auto px-3 sm:px-6 py-4 space-y-4">
        {/* Top Problem Navigation Toolbar */}
        <div className="bg-white border border-sky-200 rounded-2xl px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(`/student/coding-prep/${activeProblem.topicId}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-blue-700 border border-sky-200 text-xs font-bold transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Problem List</span>
            </button>

            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 min-w-0">
              <span className="font-semibold text-blue-700 truncate">
                {topicMeta?.shortTitle || activeProblem.topicId}
              </span>
              <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="font-bold text-slate-900 truncate max-w-[260px]">
                {activeProblem.code}. {activeProblem.title}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => prevProblem && handleOpenProblem(prevProblem)}
              disabled={!prevProblem}
              className="p-2 rounded-xl border border-sky-200 bg-white hover:bg-sky-50 text-slate-700 disabled:opacity-40 transition cursor-pointer"
              title="Previous Problem"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-600 px-1">
              {currentIdxInTopic + 1} / {topicProblemsPool.length}
            </span>
            <button
              type="button"
              onClick={() => nextProblem && handleOpenProblem(nextProblem)}
              disabled={!nextProblem}
              className="p-2 rounded-xl border border-sky-200 bg-white hover:bg-sky-50 text-slate-700 disabled:opacity-40 transition cursor-pointer"
              title="Next Problem"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => toggleSolved(activeProblem.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                isSolved
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                  : 'bg-white border-sky-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-700'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isSolved ? 'Solved' : 'Mark Solved'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(activeProblem.id)}
              className={`p-2 rounded-xl border text-xs transition cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-400 text-amber-700'
                  : 'bg-white border-sky-200 text-slate-600 hover:text-slate-900'
              }`}
              title="Bookmark Problem"
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4 text-amber-600" /> : <Bookmark className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() =>
                askAiTutor(
                  `Explain the optimal approach, step-by-step intuition, and Java/Python/C++ solution for "${activeProblem.title}" (${activeProblem.subtopic}).`
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-xs transition cursor-pointer keep-white"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="keep-white">Ask AI Tutor</span>
            </button>
          </div>
        </div>

        {/* Main Split Coding Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-w-0">
          {/* LEFT PANE: Description / Editorial Solutions / Complexity / Submissions */}
          <div className="lg:col-span-5 bg-white border border-sky-200 rounded-2xl shadow-xs flex flex-col min-h-[540px] lg:h-[calc(100vh-11.5rem)] min-w-0 overflow-hidden">
            {/* Left Pane Tabs */}
            <div className="px-3 pt-2.5 pb-2 border-b border-sky-100 bg-sky-50/60 flex flex-wrap gap-1.5 flex-shrink-0">
              {(
                [
                  { id: 'description', label: 'Description', icon: BookOpen },
                  { id: 'solutions', label: 'Solutions (4 Langs)', icon: FileCode2 },
                  { id: 'complexity', label: 'Complexity', icon: Cpu },
                  { id: 'submissions', label: `Submissions (${problemSubmissions.length})`, icon: Clock },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLeftTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white shadow-2xs keep-white'
                        : 'text-slate-600 hover:bg-sky-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className={active ? 'keep-white' : ''}>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Left Pane Scrollable Body */}
            <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
              {leftTab === 'description' && (
                <>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-sky-100 text-sky-900 font-mono text-xs font-bold">
                        {activeProblem.code}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${
                          DIFFICULTY_BADGE[activeProblem.difficulty]
                        }`}
                      >
                        {activeProblem.difficulty}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs font-semibold">
                        {activeProblem.subtopic}
                      </span>
                    </div>

                    <h1 className="text-xl font-black text-slate-900 leading-snug break-words">
                      {activeProblem.title}
                    </h1>
                  </div>

                  <div className="text-[15px] text-slate-700 leading-[1.85] [word-spacing:0.03em] whitespace-pre-line break-words">
                    {activeProblem.problemStatement}
                  </div>

                  {/* Sample Examples */}
                  {activeProblem.examples.length > 0 && (
                    <div className="space-y-3">
                      {activeProblem.examples.map((ex, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-sky-200/80 bg-sky-50/50 p-4 space-y-2"
                        >
                          <div className="text-xs font-black uppercase tracking-wider text-sky-900">
                            Example {idx + 1}
                          </div>
                          <div className="space-y-1.5 text-xs font-mono">
                            <div className="break-words">
                              <span className="font-bold text-slate-900">Input: </span>
                              <span className="text-slate-700 whitespace-pre-wrap">{ex.input}</span>
                            </div>
                            <div className="break-words">
                              <span className="font-bold text-emerald-800">Output: </span>
                              <span className="text-emerald-900 font-semibold whitespace-pre-wrap">{ex.output}</span>
                            </div>
                            {ex.explanation && (
                              <div className="font-sans text-xs text-slate-600 pt-1 leading-relaxed">
                                <span className="font-bold">Explanation: </span>
                                {ex.explanation}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Input / Output Contract */}
                  <div className="grid grid-cols-1 gap-3 pt-1">
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Input Format / Contract
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words">
                        {activeProblem.inputFormat}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Output Format
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words">
                        {activeProblem.outputFormat}
                      </p>
                    </div>
                  </div>

                  {/* Constraints */}
                  {activeProblem.constraints.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Constraints & Notes
                      </div>
                      <ul className="space-y-1.5">
                        {activeProblem.constraints.map((c, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed break-words"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {leftTab === 'solutions' && (
                <div className="space-y-4">
                  {/* Language Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-xl bg-sky-50 border border-sky-200 p-1 gap-1">
                      {LANG_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSolutionLang(opt.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                            solutionLang === opt.id
                              ? 'bg-blue-600 text-white shadow-2xs keep-white'
                              : 'text-slate-700 hover:bg-white'
                          }`}
                        >
                          <span className={solutionLang === opt.id ? 'keep-white' : ''}>{opt.label}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const toCopy =
                            activeSol.kind === 'batch_helpers' && topicHelper?.sharedModules?.[solutionLang as 'java' | 'cpp' | 'c']
                              ? topicHelper.sharedModules[solutionLang as 'java' | 'cpp' | 'c']!
                              : activeSol.code;
                          navigator.clipboard?.writeText(toCopy);
                          setCopiedSol(true);
                          setTimeout(() => setCopiedSol(false), 1800);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        {copiedSol ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedSol ? 'Copied' : 'Copy'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleLoadReferenceIntoEditor(solutionLang)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-2xs cursor-pointer keep-white"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span className="keep-white">Load into Editor</span>
                      </button>
                    </div>
                  </div>

                  {/* Source Fidelity Status */}
                  <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-sky-900">
                      {activeSol.kind === 'standalone'
                        ? 'Complete Verified Standalone Program'
                        : activeSol.kind === 'matched_function'
                        ? `Matched Function Reference (${activeSol.label})`
                        : activeSol.kind === 'matched_helper'
                        ? `Matched Batch Helper (${activeSol.label})`
                        : activeSol.kind === 'batch_helpers'
                        ? `Shared Batch Helpers (${activeSol.label})`
                        : `Conceptual Module Note (${activeSol.label})`}
                    </span>
                    <span className="font-mono text-[11px] text-blue-700 font-semibold">
                      Time: {activeProblem.complexity.time}
                    </span>
                  </div>

                  {/* Formatted Code Viewer */}
                  <pre className="p-4 rounded-xl bg-[#0b162c] text-sky-100 border border-[#1e3a67] font-mono text-xs sm:text-[13px] leading-relaxed overflow-x-auto keep-white">
                    <code className="keep-white">
                      {activeSol.kind === 'batch_helpers' &&
                      topicHelper?.sharedModules?.[solutionLang as 'java' | 'cpp' | 'c']
                        ? topicHelper.sharedModules[solutionLang as 'java' | 'cpp' | 'c']
                        : activeSol.code}
                    </code>
                  </pre>

                  {/* Shared Batch Helpers Toggle for Batches 6-17 */}
                  {topicHelper && solutionLang !== 'python' && activeSol.kind === 'matched_helper' && (
                    <div className="space-y-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowSharedModule((s) => !s)}
                        className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                      >
                        {showSharedModule
                          ? `Hide full shared ${activeSol.label} module`
                          : `View full shared ${activeSol.label} batch module`}
                      </button>
                      {showSharedModule &&
                        topicHelper.sharedModules?.[solutionLang as 'java' | 'cpp' | 'c'] && (
                          <pre className="p-4 rounded-xl bg-[#0b162c] text-sky-100 border border-[#1e3a67] font-mono text-xs leading-relaxed overflow-x-auto keep-white">
                            <code className="keep-white">
                              {topicHelper.sharedModules[solutionLang as 'java' | 'cpp' | 'c']}
                            </code>
                          </pre>
                        )}
                    </div>
                  )}
                </div>
              )}

              {leftTab === 'complexity' && (
                <div className="space-y-4">
                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-800">
                      Expected Time Complexity
                    </div>
                    <div className="font-mono text-sm font-black text-slate-900 break-words">
                      {activeProblem.complexity.time}
                    </div>
                  </div>
                  <div className="rounded-xl bg-indigo-50 border border-indigo-200 p-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                      Expected Auxiliary Space
                    </div>
                    <div className="font-mono text-sm font-black text-slate-900 break-words">
                      {activeProblem.complexity.space}
                    </div>
                  </div>
                  {(activeProblem.sourceNote || topicHelper?.readmeNote) && (
                    <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 space-y-1.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-900">
                        Dataset & Batch Notes
                      </div>
                      <p className="text-xs sm:text-sm text-amber-950 leading-relaxed whitespace-pre-line">
                        {activeProblem.sourceNote || topicHelper?.readmeNote}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {leftTab === 'submissions' && (
                <div className="space-y-3">
                  {problemSubmissions.length === 0 ? (
                    <div className="py-12 text-center text-sm text-slate-500">
                      No submissions recorded for this problem yet. Run your tests and click Submit!
                    </div>
                  ) : (
                    problemSubmissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="rounded-xl border border-sky-200 p-3.5 bg-sky-50/40 flex flex-wrap items-center justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-black px-2 py-0.5 rounded-full ${
                                sub.status === 'ACCEPTED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {sub.status}
                            </span>
                            <span className="text-xs font-bold uppercase text-slate-700">
                              {sub.language}
                            </span>
                            <span className="text-xs text-slate-500">{sub.timestamp}</span>
                          </div>
                          <div className="text-xs text-slate-600">
                            {sub.passed}/{sub.total} cases passed · {sub.runtimeMs} ms
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setLanguage(sub.language);
                            setCode(sub.code);
                          }}
                          className="px-3 py-1 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 text-xs font-bold text-blue-700 cursor-pointer"
                        >
                          Restore Code
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANE: Monaco Editor + Testcase & Result Console */}
          <div className="lg:col-span-7 flex flex-col gap-3 min-w-0 lg:h-[calc(100vh-11.5rem)]">
            {/* Top Code Action Bar */}
            <div className="bg-white border border-sky-200 rounded-2xl px-4 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => handleLanguageSwitch(e.target.value as CodingLanguage)}
                  className="px-3 py-1.5 rounded-xl border border-sky-200 bg-sky-50/60 text-xs font-bold text-slate-900"
                >
                  {LANG_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setCode(buildStarterCode(activeProblem, language))}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-sky-200 bg-white hover:bg-sky-50 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleLoadReferenceIntoEditor(language)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-bold text-indigo-800 cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Load Solution</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunCode}
                  disabled={isRunning || isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition cursor-pointer keep-white"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span className="keep-white">{isRunning ? 'Running...' : 'Run Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmitCode}
                  disabled={isRunning || isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition cursor-pointer keep-white"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="keep-white">{isSubmitting ? 'Judging...' : 'Submit'}</span>
                </button>
              </div>
            </div>

            {/* Code Editor */}
            <div className="flex-1 min-h-[300px] rounded-2xl overflow-hidden border border-sky-200 bg-white shadow-xs">
              <MonacoCodeEditor
                value={code}
                onChange={setCode}
                language={language}
                onLanguageChange={(l) => handleLanguageSwitch(l as CodingLanguage)}
                onReset={() => setCode(buildStarterCode(activeProblem, language))}
                onClear={() => setCode('')}
              />
            </div>

            {/* Console: Testcases & Execution Output */}
            <div className="h-60 flex-shrink-0 rounded-2xl border border-sky-200 bg-white shadow-xs flex flex-col overflow-hidden">
              <div className="px-4 py-2 border-b border-sky-100 bg-sky-50/70 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConsoleTab('testcase')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      consoleTab === 'testcase'
                        ? 'bg-blue-600 text-white keep-white'
                        : 'text-slate-600 hover:bg-sky-100'
                    }`}
                  >
                    <span className={consoleTab === 'testcase' ? 'keep-white' : ''}>Testcase</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsoleTab('result')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      consoleTab === 'result'
                        ? 'bg-blue-600 text-white keep-white'
                        : 'text-slate-600 hover:bg-sky-100'
                    }`}
                  >
                    <span className={consoleTab === 'result' ? 'keep-white' : ''}>Test Result</span>
                  </button>
                </div>

                {submitSummary && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                      submitSummary.status === 'ACCEPTED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {submitSummary.status} ({submitSummary.testCasesPassed}/{submitSummary.totalTestCases})
                  </span>
                )}
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 text-xs space-y-3">
                {consoleTab === 'testcase' && (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {sampleCases.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedCaseIdx(idx)}
                          className={`px-2.5 py-1 rounded-lg font-bold border text-xs cursor-pointer ${
                            selectedCaseIdx === idx
                              ? 'bg-sky-100 border-blue-400 text-blue-900'
                              : 'bg-white border-sky-200 text-slate-600 hover:bg-sky-50'
                          }`}
                        >
                          Case {idx + 1}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setSelectedCaseIdx(-1)}
                        className={`px-2.5 py-1 rounded-lg font-bold border text-xs cursor-pointer ${
                          selectedCaseIdx === -1 || sampleCases.length === 0
                            ? 'bg-indigo-100 border-indigo-400 text-indigo-900'
                            : 'bg-white border-sky-200 text-slate-600 hover:bg-sky-50'
                        }`}
                      >
                        Custom Stdin
                      </button>
                    </div>

                    {selectedCaseIdx !== -1 && sampleCases[selectedCaseIdx] ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono">
                        <div>
                          <div className="text-[11px] font-sans font-bold text-slate-500 mb-1">Input</div>
                          <pre className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-200 text-slate-800 whitespace-pre-wrap">
                            {sampleCases[selectedCaseIdx].input}
                          </pre>
                        </div>
                        <div>
                          <div className="text-[11px] font-sans font-bold text-slate-500 mb-1">Expected Output</div>
                          <pre className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-emerald-900 whitespace-pre-wrap">
                            {sampleCases[selectedCaseIdx].expectedOutput}
                          </pre>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-slate-500">
                          Standard Input (stdin) for sandbox run:
                        </div>
                        <textarea
                          value={customInput}
                          onChange={(e) => setCustomInput(e.target.value)}
                          rows={4}
                          className="w-full p-2.5 rounded-xl border border-sky-200 font-mono text-xs bg-white text-slate-900"
                          placeholder="Enter custom stdin here..."
                        />
                      </div>
                    )}
                  </>
                )}

                {consoleTab === 'result' && (
                  <>
                    {(isRunning || isSubmitting) && (
                      <div className="py-8 text-center text-slate-500 font-medium">
                        Executing {language.toUpperCase()} program in sandbox...
                      </div>
                    )}

                    {execError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-medium flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>{execError}</span>
                      </div>
                    )}

                    {!isRunning && !isSubmitting && !execError && !runResults && !submitSummary && (
                      <div className="py-8 text-center text-slate-500">
                        Click <strong>Run Code</strong> to test against sample input, or <strong>Submit</strong> to evaluate.
                      </div>
                    )}

                    {submitSummary && (
                      <div className="space-y-2.5">
                        <div
                          className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                            submitSummary.status === 'ACCEPTED'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : 'bg-rose-50 border-rose-300 text-rose-900'
                          }`}
                        >
                          <div className="flex items-center gap-2 font-black text-sm">
                            {submitSummary.status === 'ACCEPTED' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600" />
                            )}
                            <span>{submitSummary.status}</span>
                          </div>
                          <span className="font-mono text-xs font-bold">
                            {submitSummary.testCasesPassed}/{submitSummary.totalTestCases} Passed ·{' '}
                            {submitSummary.averageExecutionTime} ms avg
                          </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(submitSummary.testCaseResults || []).map((r: RunTestCaseResult, i: number) => (
                            <div
                              key={i}
                              className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between ${
                                r.status === 'PASSED'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  : 'bg-rose-50 border-rose-200 text-rose-800'
                              }`}
                            >
                              <span>
                                {r.isHidden ? `Hidden #${i + 1}` : `Case #${i + 1}`}
                              </span>
                              <span>{r.status}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {runResults &&
                      runResults.map((tr, i) => (
                        <div
                          key={i}
                          className={`p-3 rounded-xl border space-y-2 ${
                            tr.status === 'PASSED'
                              ? 'bg-emerald-50/40 border-emerald-200'
                              : tr.status === 'ERROR'
                              ? 'bg-amber-50/40 border-amber-200'
                              : 'bg-rose-50/40 border-rose-200'
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span
                              className={
                                tr.status === 'PASSED'
                                  ? 'text-emerald-700'
                                  : tr.status === 'ERROR'
                                  ? 'text-amber-800'
                                  : 'text-rose-700'
                              }
                            >
                              Case {i + 1}: {tr.status}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500">
                              {tr.executionTime} ms
                            </span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 font-mono">
                            <pre className="p-2 rounded-lg bg-white border border-sky-100 whitespace-pre-wrap overflow-x-auto">
                              In: {tr.input || '(empty)'}
                            </pre>
                            <pre className="p-2 rounded-lg bg-white border border-sky-100 whitespace-pre-wrap overflow-x-auto">
                              Exp: {tr.expectedOutput || '(n/a)'}
                            </pre>
                            <pre className="p-2 rounded-lg bg-white border border-sky-100 whitespace-pre-wrap overflow-x-auto">
                              Out: {tr.actualOutput || '(empty)'}
                            </pre>
                          </div>
                          {tr.error && (
                            <pre className="p-2 rounded-lg bg-rose-950 text-rose-200 text-[11px] whitespace-pre-wrap overflow-x-auto keep-white">
                              {tr.error}
                            </pre>
                          )}
                        </div>
                      ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ════════════════════════════════════════════════════════════════════════════
  // VIEW B: DSA 18-TOPIC ROADMAP & PROBLEM LIST HUB
  // ════════════════════════════════════════════════════════════════════════════
  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 space-y-6">
      {/* Top Progress Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#133252] via-[#1c4b78] to-[#2563eb] text-white p-6 md:p-8 shadow-md border border-blue-400/20 keep-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-bold tracking-wider uppercase keep-white">
              <Terminal className="w-3.5 h-3.5" />
              <span className="keep-white">Placement Training · DSA Coding Sheet</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight keep-white">
              18-Topic Coding &amp; DSA Preparation
            </h1>
            <p className="text-sm text-sky-100 leading-relaxed [word-spacing:0.03em] keep-white">
              Complete interview roadmap across Sections A–D ({stats.total} curated problems) with verified Python, Java, C++, and C solutions, complexity targets, and live sandbox judging.
            </p>
          </div>

          {/* Progress Counters Card */}
          <div className="bg-white/10 backdrop-blur-xs rounded-2xl border border-white/20 p-4 sm:p-5 flex flex-wrap items-center gap-5">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200 keep-white">
                Solved Overall
              </div>
              <div className="text-2xl font-black keep-white">
                {stats.solved}
                <span className="text-sm font-semibold text-sky-200 keep-white"> / {stats.total}</span>
              </div>
            </div>
            <div className="h-10 w-px bg-white/20 hidden sm:block" />
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-2 keep-white">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="keep-white">Easy: {stats.easySolved}/{stats.easyTotal}</span>
              </div>
              <div className="flex items-center gap-2 keep-white">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="keep-white">Medium: {stats.medSolved}/{stats.medTotal}</span>
              </div>
              <div className="flex items-center gap-2 keep-white">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                <span className="keep-white">Hard: {stats.hardSolved}/{stats.hardTotal}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handlePickRandom}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-blue-800 hover:bg-sky-50 text-xs font-black shadow-sm transition cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Pick One</span>
            </button>
          </div>
        </div>
      </div>

      {/* Section Selector Strip (All / A / B / C / D) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveSection('ALL');
            handleSelectTopic('ALL');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
            activeSection === 'ALL'
              ? 'bg-blue-600 text-white border-blue-600 shadow-xs keep-white'
              : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
          }`}
        >
          <span className={activeSection === 'ALL' ? 'keep-white' : ''}>All Sections (18 Topics)</span>
        </button>
        {DATASET.sections.map((sec) => (
          <button
            key={sec.key}
            type="button"
            onClick={() => {
              setActiveSection(sec.key);
              const firstT = DATASET.topics.find((t) => t.sectionKey === sec.key);
              if (firstT) handleSelectTopic(firstT.id);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              activeSection === sec.key
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs keep-white'
                : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
            }`}
          >
            <span className={activeSection === sec.key ? 'keep-white' : ''}>{sec.title}</span>
          </button>
        ))}
      </div>

      {/* Main Content Area (Full Width): Active Problem Table / Topic 3 Complexity Lab */}
      <div ref={workspaceTopRef} className="w-full space-y-5 min-w-0">
          {/* Active Topic Overview + Curriculum Subtopic Tags */}
          {activeTopicMeta && (
            <div className="rounded-2xl bg-white border border-sky-200 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-blue-700">
                    <span>Section {activeTopicMeta.sectionKey}</span>
                    <span>·</span>
                    <span>{activeTopicMeta.difficultyFocus}</span>
                  </div>
                  <h2 className="text-xl font-black text-slate-900">{activeTopicMeta.title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed [word-spacing:0.03em]">
                    {activeTopicMeta.description}
                  </p>
                </div>
              </div>

              {activeTopicMeta.id !== 'time-space-complexity' && (
                <div className="space-y-2 pt-2 border-t border-sky-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Syllabus Subtopics (Click to filter matching problems):
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedSubtopicFilter('ALL')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        selectedSubtopicFilter === 'ALL'
                          ? 'bg-blue-600 text-white border-blue-600 keep-white'
                          : 'bg-sky-50 text-slate-700 border-sky-200 hover:bg-sky-100'
                      }`}
                    >
                      <span className={selectedSubtopicFilter === 'ALL' ? 'keep-white' : ''}>All Subtopics</span>
                    </button>
                    {activeTopicMeta.subtopics.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() =>
                          setSelectedSubtopicFilter(selectedSubtopicFilter === sub ? 'ALL' : sub)
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          selectedSubtopicFilter === sub
                            ? 'bg-indigo-600 text-white border-indigo-600 keep-white'
                            : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                        }`}
                      >
                        <span className={selectedSubtopicFilter === sub ? 'keep-white' : ''}>{sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TOPIC 3 DEDICATED TIME & SPACE COMPLEXITY STUDY LAB */}
          {selectedTopicId === 'time-space-complexity' ? (
            <div className="space-y-6">
              {/* Big-O Growth Table */}
              <div className="rounded-2xl bg-white border border-sky-200 p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-500" />
                  <span>Big-O Growth Benchmark Sheet</span>
                </h3>
                <div className="w-full max-w-full overflow-x-auto rounded-xl border border-sky-200">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#133252] border-b border-[#1e4a76]">
                        <th className="px-4 py-3 text-left font-bold keep-white">Notation</th>
                        <th className="px-4 py-3 text-left font-bold keep-white">Class</th>
                        <th className="px-4 py-3 text-left font-bold keep-white">Max n (1 sec)</th>
                        <th className="px-4 py-3 text-left font-bold keep-white">Classic DSA Examples</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100">
                      {BIG_O_BENCHMARKS.map((row, idx) => (
                        <tr key={row.notation} className={idx % 2 === 1 ? 'bg-sky-50/40' : 'bg-white'}>
                          <td className="px-4 py-3 font-mono font-black text-blue-700">{row.notation}</td>
                          <td className="px-4 py-3 font-bold text-slate-900">{row.name}</td>
                          <td className="px-4 py-3 font-mono text-slate-700">{row.maxNIn1Sec}</td>
                          <td className="px-4 py-3 text-slate-700 leading-relaxed">{row.exampleAlgorithms}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 7 Subtopics Detailed Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {COMPLEXITY_SECTIONS.map((sec) => (
                  <div
                    key={sec.id}
                    className="rounded-2xl bg-white border border-sky-200 p-5 shadow-xs space-y-3"
                  >
                    <h4 className="text-base font-black text-[#133252] border-b border-sky-100 pb-2">
                      {sec.subtopic}
                    </h4>
                    <p className="text-sm text-slate-700 leading-[1.75] [word-spacing:0.03em]">
                      {sec.summary}
                    </p>
                    <ul className="space-y-1.5">
                      {sec.keyPoints.map((kp, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 flex-shrink-0" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="rounded-xl bg-[#0b162c] p-3.5 text-xs font-mono text-sky-100 space-y-1 keep-white">
                      <div className="text-sky-300 font-bold keep-white">{sec.codeExample.title}</div>
                      <pre className="whitespace-pre-wrap keep-white">{sec.codeExample.snippet}</pre>
                      <div className="text-emerald-300 font-bold pt-1 keep-white">
                        {sec.codeExample.complexity}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Complexity Check Quizzes */}
              <div className="rounded-2xl bg-white border border-sky-200 p-5 sm:p-6 shadow-xs space-y-5">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-blue-600" />
                  <span>Interactive Complexity Analysis Drills</span>
                </h3>

                <div className="space-y-4">
                  {COMPLEXITY_QUIZZES.map((q, qi) => {
                    const picked = quizAnswers[q.id];
                    const checked = Boolean(quizChecked[q.id]);
                    const isRight = checked && picked === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 sm:p-5 space-y-3"
                      >
                        <div className="text-sm font-black text-slate-900">
                          Drill {qi + 1}. {q.title}
                        </div>
                        <pre className="p-3 rounded-xl bg-[#0b162c] text-sky-100 font-mono text-xs overflow-x-auto keep-white">
                          {q.snippet}
                        </pre>
                        <p className="text-sm font-bold text-slate-800">{q.question}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((opt, oi) => {
                            const selected = picked === oi;
                            let cls = 'bg-white border-sky-200 text-slate-700 hover:bg-sky-50';
                            if (checked) {
                              if (oi === q.correctIndex) cls = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                              else if (selected) cls = 'bg-rose-100 border-rose-300 text-rose-800';
                            } else if (selected) {
                              cls = 'bg-sky-100 border-blue-500 text-blue-900 font-bold';
                            }
                            return (
                              <button
                                key={oi}
                                type="button"
                                disabled={checked}
                                onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                                className={`p-3 rounded-xl border text-left text-xs sm:text-sm font-mono transition cursor-pointer ${cls}`}
                              >
                                {String.fromCharCode(65 + oi)}. {opt}
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          {!checked ? (
                            <button
                              type="button"
                              disabled={picked === undefined}
                              onClick={() => setQuizChecked((p) => ({ ...p, [q.id]: true }))}
                              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer keep-white"
                            >
                              Check Answer
                            </button>
                          ) : (
                            <div
                              className={`text-xs sm:text-sm font-semibold p-3 rounded-xl w-full ${
                                isRight ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-950'
                              }`}
                            >
                              <strong>{isRight ? 'Correct! ' : 'Explanation: '}</strong>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* CODING PROBLEM TABLE & FILTERS */
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="bg-white border border-sky-200 rounded-2xl p-3.5 shadow-xs flex flex-wrap items-center gap-2.5">
                <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-sky-50/70 border border-sky-200 rounded-xl px-3 py-1.5">
                  <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search problem title, code (e.g. DP01), or subtopic..."
                    className="w-full bg-transparent text-xs sm:text-sm text-slate-900 outline-none border-none"
                  />
                </div>

                <select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-xl border border-sky-200 bg-white text-xs font-bold text-slate-700"
                >
                  <option value="ALL">All Difficulty</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-xl border border-sky-200 bg-white text-xs font-bold text-slate-700"
                >
                  <option value="ALL">All Status</option>
                  <option value="SOLVED">Solved</option>
                  <option value="TODO">Unsolved</option>
                </select>

                <span className="text-xs font-bold text-slate-500 px-2">
                  Showing {filteredProblems.length} problems
                </span>
              </div>

              {/* Problem Sheet Table */}
              <div className="bg-white border border-sky-200 rounded-2xl shadow-xs overflow-hidden">
                <div className="w-full max-w-full overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="bg-sky-50 border-b border-sky-200 text-slate-700">
                        <th className="px-4 py-3 text-center w-14 font-bold">Status</th>
                        <th className="px-3 py-3 text-left w-24 font-bold">Code</th>
                        <th className="px-4 py-3 text-left font-bold">Problem Title</th>
                        <th className="px-3 py-3 text-left font-bold hidden md:table-cell">Difficulty</th>
                        <th className="px-3 py-3 text-left font-bold hidden xl:table-cell">Languages</th>
                        <th className="px-4 py-3 text-right font-bold w-28">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sky-100">
                      {filteredProblems.map((p, idx) => {
                        const solved = solvedIds.has(p.id);
                        return (
                          <tr
                            key={p.id}
                            onClick={() => handleOpenProblem(p)}
                            className={`cursor-pointer transition hover:bg-sky-50/70 ${
                              idx % 2 === 1 ? 'bg-slate-50/30' : 'bg-white'
                            }`}
                          >
                            <td className="px-4 py-3 text-center">
                              {solved ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto" />
                              ) : (
                                <span className="w-4 h-4 rounded-full border-2 border-slate-300 inline-block align-middle" />
                              )}
                            </td>
                            <td className="px-3 py-3 font-mono text-xs font-bold text-blue-700 whitespace-nowrap">
                              {p.code}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900 leading-snug">{p.title}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                                <span>{p.subtopic}</span>
                                <span>·</span>
                                <span className="font-mono text-blue-700">{p.complexity.time}</span>
                              </div>
                            </td>
                            <td className="px-3 py-3 hidden md:table-cell whitespace-nowrap">
                              <span
                                className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${
                                  DIFFICULTY_BADGE[p.difficulty]
                                }`}
                              >
                                {p.difficulty}
                              </span>
                            </td>
                            <td className="px-3 py-3 hidden xl:table-cell whitespace-nowrap">
                              <div className="flex items-center gap-1 text-[10px] font-bold">
                                <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-900">Py</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded ${
                                    p.judgeMode === 'stdin' || p.solutions.java.hasExactMatch
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  Java
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded ${
                                    p.judgeMode === 'stdin' || p.solutions.cpp.hasExactMatch
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  C++
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded ${
                                    p.judgeMode === 'stdin' || p.solutions.c.hasExactMatch
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  C
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold keep-white">
                                <span className="keep-white">{solved ? 'Review' : 'Solve'}</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredProblems.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                            No matching problems found for this filter. Try resetting subtopic or search filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
      </div>

      {/* Full-Width 18 Coding Topics Directory (Placed at Bottom of Page) */}
      <section className="w-full min-w-0 bg-white border border-sky-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-100 pb-4">
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <span>18 Coding Topics</span>
            </h2>
            <p className="text-xs text-slate-500">
              Complete Sections A–D curriculum roadmap. Click any topic card to filter and solve problems above.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleSelectTopic('ALL', true)}
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
              selectedTopicId === 'ALL'
                ? 'bg-blue-600 text-white border-blue-600 keep-white shadow-xs'
                : 'bg-sky-50 text-blue-700 border-sky-200 hover:bg-sky-100'
            }`}
          >
            <span className={selectedTopicId === 'ALL' ? 'keep-white' : ''}>Show All Topics</span>
          </button>
        </div>

        <div className="space-y-6">
          {DATASET.sections
            .filter((sec) => activeSection === 'ALL' || sec.key === activeSection)
            .map((sec) => {
              const secTopics = visibleTopics.filter((t) => t.sectionKey === sec.key);
              return (
                <div key={sec.key} className="space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-sky-700 border-l-4 border-blue-600 pl-2.5">
                    {sec.title}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {secTopics.map((t) => {
                      const tProbs = DATASET.problems.filter((p) => p.topicId === t.id);
                      const tSolved = tProbs.filter((p) => solvedIds.has(p.id)).length;
                      const isSel = selectedTopicId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectTopic(t.id, true)}
                          className={`w-full min-w-0 text-left p-4 rounded-xl border transition flex flex-col justify-between gap-2.5 cursor-pointer ${
                            isSel
                              ? 'bg-sky-100/90 border-2 border-blue-500 text-sky-950 font-bold shadow-xs'
                              : 'bg-sky-50/40 border-sky-200/80 hover:border-blue-400 hover:bg-sky-50 text-slate-800'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            <span className="text-sm font-bold leading-snug break-words">
                              {t.title}
                            </span>
                            <span
                              className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold flex-shrink-0 ${
                                t.id === 'time-space-complexity'
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : tSolved === tProbs.length && tProbs.length > 0
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-white border border-sky-200 text-slate-700'
                              }`}
                            >
                              {t.id === 'time-space-complexity'
                                ? 'Study Lab'
                                : `${tSolved}/${tProbs.length}`}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                            {t.subtopics.slice(0, 4).join(' · ')}
                            {t.subtopics.length > 4 ? ` +${t.subtopics.length - 4} more` : ''}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
};
