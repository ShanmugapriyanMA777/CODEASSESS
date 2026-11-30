import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  APTITUDE_CATEGORIES,
  ALL_CHAPTERS_MAP,
  AptitudeCategoryKey,
  AptitudeChapter,
  AptitudeLesson,
  SolvedProblem,
  getLessonById,
} from '../../../data/aptitude';
import {
  BookOpen,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Search,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Clock,
  Award,
  Zap,
  Lightbulb,
  AlertTriangle,
  FileText,
  HelpCircle,
  PlayCircle,
  Save,
  Trash2,
  ArrowRight,
  Share2,
  Check,
  Percent,
  Brain,
  Calculator,
  Compass,
  Menu,
  X,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { AptitudeMockExam } from '../../../components/aptitude/AptitudeMockExam';
import { getMockQuestions } from '../../../data/aptitude';
import { useAiContext } from '../../../contexts/AiContext';

export const LessonView: React.FC = () => {
  const { categoryKey = 'quantitative', lessonId } = useParams<{
    categoryKey: AptitudeCategoryKey;
    lessonId?: string;
  }>();

  const navigate = useNavigate();
  const { setPageContext, askAiTutor } = useAiContext();

  // Selected Category & Chapters
  const [selectedCatKey, setSelectedCatKey] = useState<AptitudeCategoryKey>(categoryKey);
  const chapters = ALL_CHAPTERS_MAP[selectedCatKey] || [];
  
  // Active lesson
  const [currentLesson, setCurrentLesson] = useState<AptitudeLesson | null>(null);

  // Search filter for sidebar chapters
  const [searchQuery, setSearchQuery] = useState('');

  // Personal notes for current lesson
  const [noteContent, setNoteContent] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  // Lesson state (completed & bookmarked)
  const [isCompleted, setIsCompleted] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Solved problem active tabs / reveals
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  // Toggle left topics sidebar (default hidden to make explanation bigger)
  const [showSidebar, setShowSidebar] = useState(false);

  // Interactive Try Yourself selection
  const [tryOption, setTryOption] = useState<string | null>(null);
  const [showTryHint, setShowTryHint] = useState(false);
  const [showTrySolution, setShowTrySolution] = useState(false);

  // Active FAQ accordion
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Launch mock test modal/state
  const [isTakingMock, setIsTakingMock] = useState(false);

  // Load lesson
  useEffect(() => {
    setSelectedCatKey(categoryKey);
    const catChapters = ALL_CHAPTERS_MAP[categoryKey] || [];

    if (lessonId) {
      const found = getLessonById(lessonId);
      if (found) {
        setCurrentLesson(found);
      } else if (catChapters[0]?.lessons[0]) {
        setCurrentLesson(catChapters[0].lessons[0]);
      }
    } else if (catChapters[0]?.lessons[0]) {
      setCurrentLesson(catChapters[0].lessons[0]);
    }
  }, [categoryKey, lessonId]);

  // Load persistence for completed, bookmarked, notes
  useEffect(() => {
    if (!currentLesson) return;

    const savedCompleted = localStorage.getItem(`aptitude_completed_${currentLesson.id}`);
    setIsCompleted(Boolean(savedCompleted));

    const savedBookmark = localStorage.getItem(`aptitude_bookmark_${currentLesson.id}`);
    setIsBookmarked(Boolean(savedBookmark));

    const savedNote = localStorage.getItem(`aptitude_note_${currentLesson.id}`);
    setNoteContent(savedNote || '');

    // Reset interactive problem state
    setTryOption(null);
    setShowTryHint(false);
    setShowTrySolution(false);
    setExpandedSolutions({});

    const catMeta = APTITUDE_CATEGORIES.find((c) => c.key === selectedCatKey);
    setPageContext({
      category: catMeta?.title || selectedCatKey,
      chapter: currentLesson.chapterId,
      topic: currentLesson.title,
      lessonId: currentLesson.id,
      difficulty: currentLesson.difficulty,
    });
  }, [currentLesson, selectedCatKey, setPageContext]);

  const handleToggleComplete = () => {
    if (!currentLesson) return;
    const newState = !isCompleted;
    setIsCompleted(newState);
    if (newState) {
      localStorage.setItem(`aptitude_completed_${currentLesson.id}`, 'true');
    } else {
      localStorage.removeItem(`aptitude_completed_${currentLesson.id}`);
    }
  };

  const handleToggleBookmark = () => {
    if (!currentLesson) return;
    const newState = !isBookmarked;
    setIsBookmarked(newState);
    if (newState) {
      localStorage.setItem(`aptitude_bookmark_${currentLesson.id}`, 'true');
    } else {
      localStorage.removeItem(`aptitude_bookmark_${currentLesson.id}`);
    }
  };

  const handleSaveNote = () => {
    if (!currentLesson) return;
    localStorage.setItem(`aptitude_note_${currentLesson.id}`, noteContent);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2500);
  };

  const currentCategoryMeta = APTITUDE_CATEGORIES.find((c) => c.key === selectedCatKey);

  // If student clicked "Take 20-Question Mock Test"
  if (isTakingMock && currentLesson) {
    const mockQuestions = getMockQuestions(selectedCatKey, currentLesson.chapterId, 20);
    return (
      <AptitudeMockExam
        testTitle={`${currentLesson.title} — Topic Mock Test`}
        categoryKey={selectedCatKey}
        topicId={currentLesson.chapterId}
        questions={mockQuestions}
        durationMinutes={25}
        positiveMarks={5.0}
        negativeMarks={1.25}
        onExit={() => setIsTakingMock(false)}
      />
    );
  }

  // Filtered chapters for left sidebar
  const filteredChapters = chapters.filter((ch) =>
    ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ch.lessons.some((l) => l.title.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* TOP SUB-NAVBAR FOR LESSON VIEW - NON-STICKY (SCROLLS AWAY ON SCROLL DOWN) */}
      <div className="relative border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={() => setShowSidebar((prev) => !prev)}
            className={`p-2 rounded-xl border text-xs font-semibold transition flex items-center space-x-1.5 ${
              showSidebar
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
            title="Toggle Chapter Sidebar"
          >
            {showSidebar ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            <span className="hidden sm:inline font-bold">{showSidebar ? 'Hide Topics' : 'Topics List'}</span>
          </button>

          <Link to="/student/aptitude" className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition hidden md:inline">
            Aptitude Academy
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600 hidden md:inline" />

          {/* Quick Category + Lesson Selectors right in header */}
          <select
            value={selectedCatKey}
            onChange={(e) => {
              const newCat = e.target.value as AptitudeCategoryKey;
              setSelectedCatKey(newCat);
              navigate(`/student/aptitude/learn/${newCat}`);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-bold text-indigo-600 dark:text-indigo-400 focus:outline-none focus:border-indigo-500 capitalize"
          >
            {APTITUDE_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.title}
              </option>
            ))}
          </select>

          {/* Direct Lesson Jump Dropdown */}
          <select
            value={currentLesson?.id || ''}
            onChange={(e) => {
              const found = getLessonById(e.target.value);
              if (found) setCurrentLesson(found);
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 max-w-[200px] sm:max-w-xs md:max-w-sm truncate"
          >
            {chapters.map((ch) => (
              <optgroup key={ch.id} label={ch.title}>
                {ch.lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2.5">
          {currentLesson && (
            <button
              type="button"
              onClick={() =>
                askAiTutor(
                  `Explain "${currentLesson.title}" simply with a real-life example and key exam shortcut.`
                )
              }
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold transition flex items-center space-x-1 shadow-sm cursor-pointer"
              title="Ask CodeAssess AI Tutor about this lesson"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask AI Tutor</span>
            </button>
          )}
          {/* Switch to GFG Style Article View */}
          {currentLesson && (
            <Link
              to={`/student/aptitude/explain/${selectedCatKey}/${currentLesson.id}`}
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold transition flex items-center space-x-1"
              title="Open in GFG Article View"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">GFG Article View</span>
            </Link>
          )}

          <button
            onClick={handleToggleBookmark}
            className={`p-2 rounded-xl border text-xs font-semibold transition flex items-center space-x-1.5 ${
              isBookmarked
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-500 dark:text-amber-400'
                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span className="hidden lg:inline">{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            onClick={handleToggleComplete}
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition flex items-center space-x-1.5 ${
              isCompleted
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span className="hidden sm:inline">{isCompleted ? 'Completed' : 'Mark Complete'}</span>
          </button>

          <button
            onClick={() => setIsTakingMock(true)}
            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-md shadow-indigo-600/25 hover:from-indigo-500 hover:to-violet-500 transition flex items-center space-x-1.5"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Topic Mock</span>
          </button>
        </div>
      </div>

      {/* HORIZONTAL SECTION TABS STRIP - NON-STICKY (SCROLLS AWAY NATURALLY) */}
      <div className="relative border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-4 md:px-8 py-2.5 flex items-center gap-1.5 md:gap-2 overflow-x-auto scrollbar-none text-xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1 flex-shrink-0">
          On This Page:
        </span>
        <a
          href="#introduction"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          1. Intro
        </a>
        <a
          href="#concepts"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          2. Concepts
        </a>
        <a
          href="#formulas"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          3. Formulas
        </a>
        <a
          href="#solved-examples"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          4. Solved Problems
        </a>
        <a
          href="#try-yourself"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          5. Try Yourself
        </a>
        <a
          href="#shortcuts"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          6. Shortcuts
        </a>
        <a
          href="#traps"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          7. Common Traps
        </a>
        <a
          href="#practice"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          8. Practice (MCQ)
        </a>
        <a
          href="#summary"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          9. Revision Sheet
        </a>
        <a
          href="#faqs"
          className="px-2.5 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition whitespace-nowrap font-medium"
        >
          10. FAQs
        </a>
      </div>

      {/* EDUCATIONAL LAYOUT - EXPANDED & BIGGER */}
      <div className="flex-1 flex">
        {/* OPTIONAL COLLAPSED TOPICS SIDEBAR (REMOVED BY DEFAULT) */}
        {showSidebar && (
          <aside className="w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 flex-col flex-shrink-0 flex animate-in slide-in-from-left duration-200">
            {/* Category Switcher Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Topic Navigator
                </span>
                <button
                  onClick={() => setShowSidebar(false)}
                  className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search chapters..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Chapter Tree List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredChapters.map((ch) => (
                <div key={ch.id} className="space-y-1">
                  <div className="px-3 py-2 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span>{ch.title}</span>
                    <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{ch.lessons.length} lessons</span>
                  </div>

                  <div className="pl-2 space-y-0.5">
                    {ch.lessons.map((lesson) => {
                      const isActive = currentLesson?.id === lesson.id;
                      const isLessonDone = Boolean(localStorage.getItem(`aptitude_completed_${lesson.id}`));
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => {
                            setCurrentLesson(lesson);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs transition flex items-center justify-between ${
                            isActive
                              ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <span className="truncate pr-2">{lesson.title}</span>
                          {isLessonDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* ============================================================== */}
        {/* CENTER COLUMN: MAIN EDUCATIONAL CONTENT - MUCH BIGGER          */}
        {/* ============================================================== */}
        <main className="flex-1 p-4 sm:p-6 md:p-12 space-y-12 max-w-6xl mx-auto w-full">
          {currentLesson ? (
            <>
              {/* 1. LESSON HERO HEADER */}
              <div className="space-y-4 pb-6 border-b border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {currentLesson.difficulty}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700 flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{currentLesson.readTimeMinutes} mins read</span>
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {currentLesson.marksWeightage}
                  </span>
                </div>

                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
                  {currentLesson.title}
                </h1>

                {/* Recommended Companies */}
                <div className="flex items-center space-x-2 text-sm text-slate-500">
                  <span className="font-semibold text-slate-700">Featured in Placements:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentLesson.recommendedFor.map((comp) => (
                      <span key={comp} className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-800 font-semibold">
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. TOPIC INTRODUCTION & LEARNING OBJECTIVES */}
              <section id="introduction" className="scroll-mt-32 space-y-4">
                <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-sky-50 to-blue-50/50 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 space-y-5 shadow-xs">
                  <h2 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2.5">
                    <BookOpen className="w-5 h-5 text-blue-600 dark:text-indigo-400" />
                    <span>Topic Introduction</span>
                  </h2>
                  <p className="text-base md:text-lg text-slate-700 dark:text-slate-200 leading-relaxed font-normal">
                    {currentLesson.introduction}
                  </p>

                  <div className="pt-4 border-t border-sky-200/80 dark:border-slate-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-indigo-400 mb-3">
                      Key Learning Objectives:
                    </h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-200">
                      {currentLesson.learningObjectives.map((obj, i) => (
                        <li key={i} className="flex items-start space-x-2.5">
                          <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 3. CONCEPTUAL EXPLANATION & DEFINITIONS */}
              <section id="concepts" className="scroll-mt-32 space-y-6">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2.5">
                  <Brain className="w-6 h-6 text-blue-600 dark:text-indigo-400" />
                  <span>Conceptual Foundations & Mathematical Logic</span>
                </h2>

                <div className="space-y-4 text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                  {currentLesson.conceptualExplanation.map((p, idx) => (
                    <p key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 shadow-xs leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>

                {/* Fundamental Definitions Table */}
                <div className="overflow-hidden rounded-2xl border border-sky-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
                  <div className="px-6 py-4 bg-sky-100/70 dark:bg-slate-900 border-b border-sky-200 dark:border-slate-800 text-xs font-bold text-sky-950 dark:text-white uppercase tracking-wider">
                    Fundamental Definitions & Principles
                  </div>
                  <div className="divide-y divide-sky-100 dark:divide-slate-800">
                    {currentLesson.fundamentalDefinitions.map((def, idx) => (
                      <div key={idx} className="p-5 space-y-1.5">
                        <span className="text-sm font-bold text-blue-700 dark:text-indigo-400">{def.term}</span>
                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{def.definition}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Types and Classifications */}
                <div className="space-y-3">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Types & Problem Classifications
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {currentLesson.typesAndClassifications.map((type, idx) => (
                      <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 space-y-2.5 shadow-xs">
                        <h4 className="text-sm font-bold text-blue-700 dark:text-amber-400">{type.title}</h4>
                        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{type.description}</p>
                        {type.examples && (
                          <div className="pt-2 text-xs text-slate-500 dark:text-slate-400 italic border-t border-sky-100 dark:border-slate-800">
                            Ex: {type.examples}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 4. IMPORTANT FORMULAS & EXPLANATIONS */}
              <section id="formulas" className="scroll-mt-32 space-y-6">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2.5">
                  <Calculator className="w-6 h-6 text-blue-600 dark:text-indigo-400" />
                  <span>Important Formulas & Mathematical Laws</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {currentLesson.importantFormulas.map((form, idx) => (
                    <div
                      key={idx}
                      className="p-6 rounded-2xl bg-gradient-to-br from-sky-50 via-blue-50/50 to-indigo-50 dark:from-slate-900 dark:to-slate-900 border border-sky-200 dark:border-blue-900/40 space-y-3 shadow-xs"
                    >
                      <span className="text-xs font-bold text-blue-700 dark:text-indigo-400 uppercase tracking-wide">
                        {form.name}
                      </span>
                      <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-blue-200 dark:border-blue-800 font-mono text-sm md:text-base font-bold text-blue-800 dark:text-emerald-400 overflow-x-auto shadow-xs">
                        {form.formula}
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{form.explanation}</p>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Where Applied: </span>
                        {form.whereUsed}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Formula Derivation Explanations */}
                <div className="p-6 rounded-2xl bg-sky-50/60 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 space-y-3 shadow-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-indigo-400">
                    Why These Formulas Work (Mathematical Proofs & Intuition)
                  </h3>
                  <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentLesson.formulaExplanations.map((exp, idx) => (
                      <p key={idx} className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-sky-100 dark:border-slate-800 shadow-xs">
                        {exp}
                      </p>
                    ))}
                  </div>
                </div>
              </section>

              {/* 5. MINIMUM 5 STEP-BY-STEP SOLVED PROBLEMS */}
              <section id="solved-examples" className="scroll-mt-32 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2.5">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    <span>Step-by-Step Solved Problems ({currentLesson.solvedExamples.length})</span>
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Standard R.S. Aggarwal Format</span>
                </div>

                <div className="space-y-6">
                  {currentLesson.solvedExamples.map((prob, idx) => {
                    const isExpanded = Boolean(expandedSolutions[prob.id]);
                    return (
                      <div
                        key={prob.id}
                        className="rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 overflow-hidden shadow-xs"
                      >
                        {/* Problem Header */}
                        <div className="p-6 space-y-3.5 border-b border-sky-100 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-900">
                          <div className="flex items-center justify-between">
                            <span className="px-3 py-1 rounded-md text-xs font-bold bg-blue-500/10 text-blue-700 dark:text-indigo-400 border border-blue-500/20">
                              Example {idx + 1}
                            </span>
                            <span className="text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                              Answer: {prob.finalAnswer}
                            </span>
                          </div>
                          <p className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                            {prob.problemStatement}
                          </p>
                        </div>

                        {/* Breakdown Accordion Toggle */}
                        <div className="p-6 space-y-5">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="p-4 rounded-xl bg-sky-50 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 space-y-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-sky-900 dark:text-sky-400">
                                Given Information
                              </span>
                              <ul className="list-disc list-inside text-slate-700 dark:text-slate-200 space-y-1 text-sm">
                                {prob.givenInfo.map((g, gi) => (
                                  <li key={gi}>{g}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-slate-900 border border-blue-200 dark:border-slate-800 space-y-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-400">
                                Required Calculation & Formula
                              </span>
                              <p className="text-slate-800 dark:text-slate-200 font-medium text-sm">{prob.requiredCalculation}</p>
                              <p className="font-mono text-blue-700 dark:text-indigo-400 text-xs md:text-sm font-bold">{prob.formulaSelection}</p>
                            </div>
                          </div>

                          {/* Step-by-Step Solution toggle */}
                          <div className="space-y-2">
                            <button
                              onClick={() =>
                                setExpandedSolutions((prev) => ({
                                  ...prev,
                                  [prob.id]: !prev[prob.id],
                                }))
                              }
                              className="w-full py-3 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sm font-bold text-sky-900 dark:bg-slate-800 dark:text-slate-200 flex items-center justify-between transition"
                            >
                              <span>{isExpanded ? 'Hide Step-by-Step Derivation' : 'Show Full Step-by-Step Derivation'}</span>
                              <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>

                            {isExpanded && (
                              <div className="p-5 rounded-xl bg-sky-50/40 dark:bg-slate-900 border border-sky-200 space-y-3 text-sm text-slate-800 dark:text-slate-200">
                                {prob.stepByStepSolution.map((st, si) => (
                                  <div key={si} className="leading-relaxed flex items-start space-x-2">
                                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">→</span>
                                    <span>{st}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Shortcut Method Banner */}
                          <div className="p-5 rounded-xl bg-gradient-to-r from-amber-50 via-amber-50/50 to-orange-50 border border-amber-200 dark:from-amber-950/20 dark:to-slate-900 dark:border-amber-500/30 flex items-start space-x-3.5">
                            <Zap className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                            <div className="space-y-1.5 text-sm">
                              <span className="font-bold text-amber-900 dark:text-amber-400 text-sm">Shortcut / Mental Trick: </span>
                              <p className="text-slate-800 dark:text-slate-100 leading-relaxed font-medium">{prob.shortcutMethod}</p>
                              <p className="text-xs text-amber-700 dark:text-slate-400 italic pt-1">
                                Why it works: {prob.whyShortcutWorks}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 6. INTERACTIVE TRY YOURSELF PROBLEM */}
              <section id="try-yourself" className="scroll-mt-32 space-y-4">
                <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-sky-100 via-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-900 border border-sky-200 dark:border-blue-900/40 space-y-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-blue-600 text-white shadow-sm">
                      Interactive Challenge: Try Yourself!
                    </span>
                    <span className="text-xs text-blue-700 dark:text-indigo-400 font-semibold">Test Your Understanding</span>
                  </div>

                  <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {currentLesson.tryYourself.problemStatement}
                  </p>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentLesson.tryYourself.options.map((opt) => {
                      const isChosen = tryOption === opt.id;
                      const isCorrect = opt.id === currentLesson.tryYourself.correctOption;

                      let style = 'bg-white dark:bg-slate-900 border-sky-200 dark:border-slate-800 text-slate-800 dark:text-slate-300 hover:border-blue-400';

                      if (tryOption) {
                        if (isCorrect) {
                          style = 'bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/40 font-bold';
                        } else if (isChosen) {
                          style = 'bg-rose-500/20 border-rose-500 text-rose-800 dark:text-rose-300 font-bold';
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          onClick={() => setTryOption(opt.id)}
                          className={`p-4 rounded-xl border text-left text-xs md:text-sm transition flex items-center space-x-3 shadow-xs ${style}`}
                        >
                          <span className="w-6 h-6 rounded-md bg-sky-100 dark:bg-slate-800 text-blue-800 dark:text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {opt.id}
                          </span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Hint and Solution Controls */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-sky-200/80 dark:border-slate-800 text-xs">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => setShowTryHint((prev) => !prev)}
                        className="text-amber-700 dark:text-amber-400 hover:text-amber-800 font-semibold flex items-center space-x-1"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{showTryHint ? 'Hide Hint' : 'View Hint'}</span>
                      </button>

                      <button
                        onClick={() => setShowTrySolution((prev) => !prev)}
                        className="text-blue-700 dark:text-indigo-400 hover:text-blue-800 font-semibold flex items-center space-x-1"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>{showTrySolution ? 'Hide Solution' : 'View Full Solution'}</span>
                      </button>
                    </div>

                    {tryOption && (
                      <span
                        className={`font-bold ${
                          tryOption === currentLesson.tryYourself.correctOption
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {tryOption === currentLesson.tryYourself.correctOption
                          ? '🎉 Brilliant! Correct Answer!'
                          : '❌ Incorrect. Review the hint below.'}
                      </span>
                    )}
                  </div>

                  {showTryHint && (
                    <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-300">
                      <span className="font-bold">Hint: </span>
                      {currentLesson.tryYourself.hint}
                    </div>
                  )}

                  {showTrySolution && (
                    <div className="p-5 rounded-xl bg-white dark:bg-slate-950 border border-sky-200 dark:border-slate-800 text-xs md:text-sm text-slate-800 dark:text-slate-300 space-y-2 shadow-xs">
                      <p className="font-semibold text-slate-900 dark:text-white">Full Explanation:</p>
                      <p className="leading-relaxed">{currentLesson.tryYourself.solution}</p>
                      <p className="text-blue-700 dark:text-amber-400 font-mono font-bold pt-1">
                        Shortcut: {currentLesson.tryYourself.shortcut}
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* 7. MINIMUM 3 SHORTCUT TECHNIQUES */}
              <section id="shortcuts" className="scroll-mt-32 space-y-6">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2.5">
                  <Zap className="w-6 h-6 text-amber-500" />
                  <span>Vedic Math & Mental Shortcuts ({currentLesson.shortcutTechniques.length})</span>
                </h2>

                <div className="space-y-4">
                  {currentLesson.shortcutTechniques.map((tech, idx) => (
                    <div
                      key={idx}
                      className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 space-y-3.5 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-900 dark:text-amber-400 flex items-center space-x-2.5">
                          <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 dark:bg-amber-500/10 dark:text-amber-400 flex items-center justify-center text-xs font-bold">
                            {idx + 1}
                          </span>
                          <span>{tech.title}</span>
                        </h3>
                        <span className="px-2.5 py-1 rounded text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                          {tech.timeSaved}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 font-mono text-xs md:text-sm text-blue-900 dark:text-indigo-300 font-bold">
                        {tech.formulaOrRule}
                      </div>

                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{tech.howToApply}</p>

                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 text-xs text-amber-900 dark:text-amber-200">
                        <span className="font-bold">Mental Math Example: </span>
                        {tech.mentalMathExample}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 8. REAL-LIFE APPLICATIONS & COMMON TRAPS */}
              <section id="traps" className="scroll-mt-32 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 space-y-4 shadow-xs">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                    <Compass className="w-5 h-5 text-sky-600 dark:text-cyan-400" />
                    <span>Real-World & Tech Industry Applications</span>
                  </h3>
                  <ul className="space-y-2.5 text-xs md:text-sm text-slate-700 dark:text-slate-300">
                    {currentLesson.realLifeApplications.map((app, idx) => (
                      <li key={idx} className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-slate-950/60 border border-sky-100 dark:border-slate-800/80 leading-relaxed">
                        {app}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-rose-100 dark:border-slate-800 space-y-4 shadow-xs">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-rose-500 dark:text-rose-400" />
                    <span>Common Traps & Mistakes to Avoid</span>
                  </h3>
                  <div className="space-y-3">
                    {currentLesson.commonMistakes.map((mis, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-rose-50/60 dark:bg-rose-500/5 border border-rose-200 dark:border-rose-500/20 text-xs space-y-1">
                        <p className="font-bold text-rose-700 dark:text-rose-400">❌ Trap: {mis.mistake}</p>
                        <p className="text-slate-800 dark:text-slate-300">✅ Correction: {mis.correction}</p>
                        <p className="text-amber-800 dark:text-amber-400 italic pt-0.5">💡 Tip: {mis.tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 9. PRACTICE QUESTIONS (GRADED) */}
              <section id="practice" className="scroll-mt-32 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2.5">
                    <Award className="w-6 h-6 text-blue-600 dark:text-indigo-400" />
                    <span>Graded Practice Questions ({currentLesson.practiceQuestions.length})</span>
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">Beginner to Expert</span>
                </div>

                <div className="space-y-4">
                  {currentLesson.practiceQuestions.map((pq, idx) => (
                    <div key={pq.id} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 space-y-3.5 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-700 dark:text-indigo-400">
                          Question {idx + 1} • {pq.level}
                        </span>
                        {pq.companyTags && (
                          <div className="flex gap-1.5">
                            {pq.companyTags.map((c) => (
                              <span key={c} className="text-[10px] text-amber-800 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-semibold">
                                {c}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">{pq.question}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs md:text-sm">
                        {pq.options.map((opt) => (
                          <div key={opt.id} className="p-3 rounded-xl bg-sky-50/50 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 text-slate-800 dark:text-slate-300">
                            <span className="font-bold mr-1.5 text-blue-700">{opt.id}.</span> {opt.text}
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
                        <span>
                          <strong className="text-emerald-600 dark:text-emerald-400">Correct: {pq.correctOption}</strong> — {pq.explanation}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* 10. FORMULA REVISION SHEET & SUMMARY */}
              <section id="summary" className="scroll-mt-32 space-y-6">
                <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-sky-100 dark:border-slate-800 space-y-5 shadow-xs">
                  <h2 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2.5">
                    <FileText className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span>Formula Quick-Revision Sheet</span>
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {currentLesson.formulaRevisionSheet.map((sheet, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-sky-50/60 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 space-y-2">
                        <span className="text-xs font-bold text-blue-700 dark:text-indigo-400 uppercase tracking-wide">
                          {sheet.category}
                        </span>
                        <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1.5 font-mono">
                          {sheet.formulas.map((f, fi) => (
                            <li key={fi} className="leading-relaxed">
                              • {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-sky-100 dark:border-slate-800 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Topic Summary Key Takeaways:
                    </h3>
                    <ul className="space-y-1.5 text-xs md:text-sm text-slate-700 dark:text-slate-300">
                      {currentLesson.topicSummary.map((ts, idx) => (
                        <li key={idx} className="flex items-start space-x-2.5">
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span>{ts}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 11. FREQUENTLY ASKED QUESTIONS */}
              <section id="faqs" className="scroll-mt-32 space-y-4">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center space-x-2.5">
                  <HelpCircle className="w-6 h-6 text-blue-600 dark:text-indigo-400" />
                  <span>Frequently Asked Questions</span>
                </h2>

                <div className="space-y-2.5">
                  {currentLesson.faqs.map((faq, idx) => {
                    const isOpen = expandedFaq === idx;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
                      >
                        <button
                          onClick={() => setExpandedFaq(isOpen ? null : idx)}
                          className="w-full p-4 text-left font-bold text-xs md:text-sm text-slate-800 dark:text-slate-200 flex items-center justify-between hover:text-blue-600 dark:hover:text-white transition"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-sky-100 dark:border-slate-800/60 pt-3">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 12. PERSONAL NOTES DRAWER */}
              <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 space-y-3.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-blue-600 dark:text-amber-400" />
                    <span>My Personal Notes for this Lesson</span>
                  </h3>
                  {noteSaved && <span className="text-xs text-emerald-600 font-bold">✓ Saved!</span>}
                </div>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Jot down personal tricks, formula mnemonics, or tricky problems to revisit..."
                  rows={4}
                  className="w-full p-3.5 rounded-xl bg-sky-50/30 dark:bg-slate-950 border border-sky-200 dark:border-slate-800 text-xs md:text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleSaveNote}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-blue-500/20"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Personal Note</span>
                  </button>
                </div>
              </section>
            </>
          ) : (
            <div className="text-center py-20 text-slate-400">Select a lesson from the top dropdown or topics list to start learning.</div>
          )}
        </main>
      </div>
    </div>
  );
};
