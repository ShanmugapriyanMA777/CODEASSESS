import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  APTITUDE_CATEGORIES,
  ALL_CHAPTERS_MAP,
  AptitudeCategoryKey,
  AptitudeLesson,
  getLessonById,
} from '../../../data/aptitude';
import {
  BookOpen,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Search,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Zap,
  Lightbulb,
  AlertTriangle,
  HelpCircle,
  PlayCircle,
  ArrowRight,
  Check,
  Brain,
  Calculator,
  Share2,
  Edit3,
  MoreHorizontal,
  MessageCircle,
  ThumbsUp,
  Compass,
  FileText,
  Award,
  Sparkles,
} from 'lucide-react';
import { AptitudeMockExam } from '../../../components/aptitude/AptitudeMockExam';
import { getMockQuestions } from '../../../data/aptitude';
import { useAiContext } from '../../../contexts/AiContext';

// ─── Section anchor type ────────────────────────────────────────────
type SectionId =
  | 'introduction'
  | 'concepts'
  | 'formulas'
  | 'solved-examples'
  | 'try-yourself'
  | 'shortcuts'
  | 'traps'
  | 'practice'
  | 'summary';

const SECTION_LABELS: { id: SectionId; label: string }[] = [
  { id: 'introduction', label: 'Introduction' },
  { id: 'concepts', label: 'Concepts & Theory' },
  { id: 'formulas', label: 'Formulas' },
  { id: 'solved-examples', label: 'Solved Examples' },
  { id: 'try-yourself', label: 'Try Yourself' },
  { id: 'shortcuts', label: 'Shortcuts & Tips' },
  { id: 'traps', label: 'Common Mistakes' },
  { id: 'practice', label: 'Practice Questions' },
  { id: 'summary', label: 'Quick Revision' },
];

export const TopicExplanationPage: React.FC = () => {
  const { categoryKey = 'quantitative', lessonId } = useParams<{
    categoryKey: AptitudeCategoryKey;
    lessonId?: string;
  }>();
  const navigate = useNavigate();
  const { setPageContext, askAiTutor } = useAiContext();

  const [selectedCatKey, setSelectedCatKey] = useState<AptitudeCategoryKey>(categoryKey);
  const chapters = ALL_CHAPTERS_MAP[selectedCatKey] || [];

  const [currentLesson, setCurrentLesson] = useState<AptitudeLesson | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});

  // Completion & bookmark
  const [isCompleted, setIsCompleted] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Solved problem expansions
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  // Try-yourself state
  const [tryOption, setTryOption] = useState<string | null>(null);
  const [showTryHint, setShowTryHint] = useState(false);
  const [showTrySolution, setShowTrySolution] = useState(false);

  // FAQ accordion
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Active section in ToC (right column)
  const [activeSection, setActiveSection] = useState<SectionId>('introduction');

  // Practice question reveal
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [practiceSelections, setPracticeSelections] = useState<Record<string, string>>({});

  // Mock test
  const [isTakingMock, setIsTakingMock] = useState(false);

  // Liked/helpful feedback
  const [helpful, setHelpful] = useState<boolean | null>(null);

  // Notes state
  const [noteContent, setNoteContent] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  const mainRef = useRef<HTMLDivElement>(null);

  // Load lesson on mount / route change
  useEffect(() => {
    setSelectedCatKey(categoryKey);
    const catChapters = ALL_CHAPTERS_MAP[categoryKey] || [];

    let found: AptitudeLesson | undefined;
    if (lessonId) {
      found = getLessonById(lessonId);
    }
    if (!found && catChapters[0]?.lessons[0]) {
      found = catChapters[0].lessons[0];
    }
    if (found) setCurrentLesson(found);

    // Auto-expand first chapter
    if (catChapters[0]) {
      setExpandedChapters({ [catChapters[0].id]: true });
    }
  }, [categoryKey, lessonId]);

  // Load persisted state per lesson
  useEffect(() => {
    if (!currentLesson) return;
    setIsCompleted(Boolean(localStorage.getItem(`aptitude_completed_${currentLesson.id}`)));
    setIsBookmarked(Boolean(localStorage.getItem(`aptitude_bookmark_${currentLesson.id}`)));
    setNoteContent(localStorage.getItem(`aptitude_note_${currentLesson.id}`) || '');
    setTryOption(null);
    setShowTryHint(false);
    setShowTrySolution(false);
    setExpandedSolutions({});
    setRevealedAnswers({});
    setPracticeSelections({});
    setActiveSection('introduction');
    setHelpful(null);
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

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
    const next = !isCompleted;
    setIsCompleted(next);
    if (next) localStorage.setItem(`aptitude_completed_${currentLesson.id}`, 'true');
    else localStorage.removeItem(`aptitude_completed_${currentLesson.id}`);
  };

  const handleToggleBookmark = () => {
    if (!currentLesson) return;
    const next = !isBookmarked;
    setIsBookmarked(next);
    if (next) localStorage.setItem(`aptitude_bookmark_${currentLesson.id}`, 'true');
    else localStorage.removeItem(`aptitude_bookmark_${currentLesson.id}`);
  };

  const handleSaveNote = () => {
    if (!currentLesson) return;
    localStorage.setItem(`aptitude_note_${currentLesson.id}`, noteContent);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2500);
  };

  const scrollToSection = (id: SectionId) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredChapters = chapters.filter(
    (ch) =>
      ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.lessons.some((l) => l.title.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // ── Mock test overlay ──
  if (isTakingMock && currentLesson) {
    return (
      <AptitudeMockExam
        testTitle={`${currentLesson.title} — Topic Mock Test`}
        categoryKey={selectedCatKey}
        topicId={currentLesson.chapterId}
        questions={getMockQuestions(selectedCatKey, currentLesson.chapterId, 20)}
        durationMinutes={25}
        positiveMarks={5.0}
        negativeMarks={1.25}
        onExit={() => setIsTakingMock(false)}
      />
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-white text-gray-900 font-sans">

      {/* ════════════════════════════════════════════
          TOP NAVIGATION BAR  (GFG-style green bar)
         ════════════════════════════════════════════ */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        {/* Category strip */}
        <div className="bg-green-700 text-white text-xs px-6 py-1.5 flex items-center gap-6 overflow-x-auto scrollbar-hide">
          {APTITUDE_CATEGORIES.filter((c) => c.key !== 'full-assessment').map((cat) => (
            <button
              key={cat.key}
              onClick={() => navigate(`/student/aptitude/explain/${cat.key}`)}
              className={`whitespace-nowrap font-semibold hover:text-green-200 transition ${selectedCatKey === cat.key ? 'text-yellow-300 underline underline-offset-2' : ''
                }`}
            >
              {cat.shortTitle}
            </button>
          ))}
          <button
            onClick={() => navigate('/student/aptitude')}
            className="whitespace-nowrap font-semibold hover:text-green-200 transition ml-auto"
          >
            ← Aptitude Hub
          </button>
        </div>

        {/* Breadcrumb bar */}
        <div className="px-6 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Link to="/student/aptitude" className="hover:text-green-700 font-medium">
              Aptitude Academy
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-green-700 font-semibold capitalize">
              {selectedCatKey.replace(/-/g, ' ')}
            </span>
            {currentLesson && (
              <>
                <ChevronRight className="w-3 h-3" />
                <span className="text-gray-700 font-medium truncate max-w-[260px]">
                  {currentLesson.title}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentLesson && (
              <button
                type="button"
                onClick={() => askAiTutor(`Explain "${currentLesson.title}" step by step`)}
                className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ask AI Tutor
              </button>
            )}
            {/* action icons like GFG */}
            <button
              onClick={handleToggleBookmark}
              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark'}
              className={`p-1.5 rounded hover:bg-gray-100 transition ${isBookmarked ? 'text-yellow-500' : 'text-gray-400'}`}
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>
            <button title="Share" className="p-1.5 rounded hover:bg-gray-100 text-gray-400 transition">
              <Share2 className="w-4 h-4" />
            </button>
            <button title="Suggest Edit" className="p-1.5 rounded hover:bg-gray-100 text-gray-400 transition">
              <Edit3 className="w-4 h-4" />
            </button>
            <button title="More" className="p-1.5 rounded hover:bg-gray-100 text-gray-400 transition">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsTakingMock(true)}
              className="ml-2 px-3 py-1.5 rounded bg-green-700 hover:bg-green-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <PlayCircle className="w-3.5 h-3.5" />
              Take Mock (20Q)
            </button>
          </div>
        </div>
      </nav>

      {/* ════════════════════════════════════════════
          3-COLUMN LAYOUT
         ════════════════════════════════════════════ */}
      <div className="flex flex-1 overflow-hidden">

        {/* ══════════════════════════════════════════
            LEFT SIDEBAR — chapter / lesson navigator
           ══════════════════════════════════════════ */}
        <aside className="hidden lg:flex flex-col w-64 xl:w-72 flex-shrink-0 border-r border-gray-200 bg-gray-50 overflow-y-auto">
          {/* Category switcher */}
          <div className="p-3 border-b border-gray-200 space-y-2 bg-white sticky top-0 z-10">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Category</div>
            <select
              value={selectedCatKey}
              onChange={(e) => {
                const k = e.target.value as AptitudeCategoryKey;
                setSelectedCatKey(k);
                navigate(`/student/aptitude/explain/${k}`);
              }}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-300 rounded-md bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              {APTITUDE_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.title}</option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3 h-3 absolute left-2.5 top-2 text-gray-400" />
              <input
                type="text"
                placeholder="Search topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-7 pr-2.5 py-1.5 text-xs border border-gray-300 rounded-md bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* Chapter accordion list */}
          <div className="flex-1 p-2 space-y-1">
            {filteredChapters.map((ch) => {
              const isOpen = expandedChapters[ch.id];
              return (
                <div key={ch.id} className="rounded-md overflow-hidden border border-transparent">
                  <button
                    onClick={() =>
                      setExpandedChapters((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))
                    }
                    className="w-full flex items-center justify-between px-3 py-2 text-left text-xs font-semibold text-gray-700 hover:bg-gray-100 rounded-md transition"
                  >
                    <span className="truncate">{ch.title}</span>
                    {isOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 ml-1" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0 ml-1" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="pl-3 pb-1 space-y-0.5">
                      {ch.lessons.map((lesson) => {
                        const isActive = currentLesson?.id === lesson.id;
                        const isDone = Boolean(
                          localStorage.getItem(`aptitude_completed_${lesson.id}`)
                        );
                        return (
                          <button
                            key={lesson.id}
                            onClick={() => setCurrentLesson(lesson)}
                            className={`w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded text-xs transition ${isActive
                              ? 'bg-green-50 text-green-800 font-semibold border-l-2 border-green-600'
                              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                              }`}
                          >
                            {isDone ? (
                              <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                            ) : (
                              <div className="w-3 h-3 rounded-full border border-gray-300 flex-shrink-0" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* ══════════════════════════════════════════
            CENTER — main article content
           ══════════════════════════════════════════ */}
        <main
          ref={mainRef}
          className="flex-1 overflow-y-auto"
        >
          {currentLesson ? (
            <article className="max-w-3xl mx-auto px-5 md:px-10 py-8 space-y-10">

              {/* ── LESSON HEADER ── */}
              <header className="pb-6 border-b border-gray-200 space-y-3">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-green-100 text-green-800 border border-green-200">
                    {currentLesson.difficulty}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-gray-500">
                    <Clock className="w-3 h-3" />
                    {currentLesson.readTimeMinutes} min read
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    {currentLesson.marksWeightage}
                  </span>
                </div>

                <h1 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">
                  {currentLesson.title}
                </h1>

                <p className="text-xs text-gray-500">
                  Last Updated :{' '}
                  <span className="font-medium text-gray-700">
                    {new Date().toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </p>

                {/* Action row */}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    onClick={handleToggleComplete}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-semibold transition ${isCompleted
                      ? 'bg-green-50 border-green-500 text-green-700'
                      : 'bg-white border-gray-300 text-gray-600 hover:border-green-500 hover:text-green-700'
                      }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isCompleted ? 'Completed ✓' : 'Mark Complete'}
                  </button>

                  <div className="flex items-center gap-1 text-xs text-gray-500 ml-auto">
                    <span className="font-semibold text-gray-700">Featured in:</span>
                    <div className="flex flex-wrap gap-1">
                      {currentLesson.recommendedFor.slice(0, 4).map((comp) => (
                        <span
                          key={comp}
                          className="px-2 py-0.5 bg-orange-50 border border-orange-200 text-orange-700 rounded text-[10px] font-medium"
                        >
                          {comp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </header>

              {/* ══════════════════════════════════════
                  1. INTRODUCTION
                 ══════════════════════════════════════ */}
              <section id="introduction" className="scroll-mt-16 space-y-4">
                <p className="text-sm text-gray-700 leading-7">
                  {currentLesson.introduction}
                </p>

                <ul className="space-y-2">
                  {currentLesson.learningObjectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="w-5 h-5 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {obj}
                    </li>
                  ))}
                </ul>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  2. CONCEPTS & THEORY
                 ══════════════════════════════════════ */}
              <section id="concepts" className="scroll-mt-16 space-y-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-green-600" />
                  Conceptual Foundations
                </h2>

                <div className="space-y-3">
                  {currentLesson.conceptualExplanation.map((para, idx) => (
                    <p key={idx} className="text-sm text-gray-700 leading-7 bg-gray-50 border-l-4 border-green-500 pl-4 py-2 rounded-r-md">
                      {para}
                    </p>
                  ))}
                </div>

                {/* Definitions table */}
                <div>
                  <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase tracking-wider">
                    Key Definitions
                  </h3>
                  <div className="border border-gray-200 rounded-lg overflow-hidden divide-y divide-gray-100">
                    <div className="grid grid-cols-5 bg-green-700 text-white text-xs font-bold px-4 py-2">
                      <span className="col-span-2">Term</span>
                      <span className="col-span-3">Definition</span>
                    </div>
                    {currentLesson.fundamentalDefinitions.map((def, idx) => (
                      <div
                        key={idx}
                        className={`grid grid-cols-5 px-4 py-2.5 text-xs ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <span className="col-span-2 font-semibold text-green-800">{def.term}</span>
                        <span className="col-span-3 text-gray-700 leading-relaxed">{def.definition}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Types & Classifications */}
                <div>
                  <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase tracking-wider">
                    Types & Problem Classifications
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {currentLesson.typesAndClassifications.map((type, idx) => (
                      <div key={idx} className="p-4 rounded-lg border border-gray-200 bg-white hover:border-green-400 transition space-y-2">
                        <h4 className="text-xs font-bold text-green-700">{type.title}</h4>
                        <p className="text-xs text-gray-600 leading-relaxed">{type.description}</p>
                        {type.examples && (
                          <div className="text-[11px] text-gray-500 italic border-t border-gray-100 pt-2">
                            Ex: {type.examples}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  3. FORMULAS
                 ══════════════════════════════════════ */}
              <section id="formulas" className="scroll-mt-16 space-y-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-green-600" />
                  Important Formulas & Mathematical Laws
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentLesson.importantFormulas.map((form, idx) => (
                    <div key={idx} className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-2">
                      <span className="text-xs font-bold text-blue-800 uppercase tracking-wide">{form.name}</span>
                      <div className="font-mono text-sm font-bold text-green-800 bg-white border border-blue-200 rounded px-3 py-2">
                        {form.formula}
                      </div>
                      <p className="text-xs text-gray-700 leading-relaxed">{form.explanation}</p>
                      <div className="text-[11px] text-gray-500">
                        <span className="font-semibold text-gray-700">Used in: </span>
                        {form.whereUsed}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Formula derivations */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 space-y-3">
                  <h3 className="text-xs font-bold text-yellow-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Why These Formulas Work — Proof & Intuition
                  </h3>
                  {currentLesson.formulaExplanations.map((exp, idx) => (
                    <p key={idx} className="text-xs text-gray-700 leading-relaxed bg-white border border-yellow-100 rounded px-3 py-2">
                      {exp}
                    </p>
                  ))}
                </div>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  4. SOLVED EXAMPLES
                 ══════════════════════════════════════ */}
              <section id="solved-examples" className="scroll-mt-16 space-y-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Step-by-Step Solved Examples ({currentLesson.solvedExamples.length})
                </h2>

                <div className="space-y-5">
                  {currentLesson.solvedExamples.map((prob, idx) => {
                    const isOpen = Boolean(expandedSolutions[prob.id]);
                    return (
                      <div key={prob.id} className="border border-gray-200 rounded-lg overflow-hidden">
                        {/* Header */}
                        <div className="bg-gray-50 border-b border-gray-200 px-5 py-3 flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-500">Example {idx + 1}</span>
                          <span className="text-xs font-bold text-green-700">Ans: {prob.finalAnswer}</span>
                        </div>

                        {/* Problem */}
                        <div className="px-5 pt-4 pb-3">
                          <p className="text-sm font-semibold text-gray-900 leading-7">
                            {prob.problemStatement}
                          </p>
                        </div>

                        {/* Given / Required */}
                        <div className="px-5 pb-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="bg-blue-50 border border-blue-100 rounded-md p-3 space-y-1.5">
                            <span className="font-bold text-blue-700 uppercase tracking-wider text-[10px]">Given</span>
                            <ul className="list-disc list-inside text-gray-700 space-y-0.5">
                              {prob.givenInfo.map((g, gi) => (
                                <li key={gi}>{g}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="bg-purple-50 border border-purple-100 rounded-md p-3 space-y-1.5">
                            <span className="font-bold text-purple-700 uppercase tracking-wider text-[10px]">Required</span>
                            <p className="text-gray-700">{prob.requiredCalculation}</p>
                            <p className="font-mono text-purple-700 text-[11px]">{prob.formulaSelection}</p>
                          </div>
                        </div>

                        {/* Step-by-step toggle */}
                        <div className="px-5 pb-3">
                          <button
                            onClick={() =>
                              setExpandedSolutions((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                            }
                            className="w-full flex items-center justify-between py-2 px-3 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 rounded-md transition"
                          >
                            <span>{isOpen ? 'Hide' : 'Show'} Step-by-Step Solution</span>
                            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>

                          {isOpen && (
                            <div className="mt-3 space-y-2">
                              {prob.stepByStepSolution.map((step, si) => (
                                <div key={si} className="flex gap-3 text-xs text-gray-700 bg-gray-50 border border-gray-100 rounded px-3 py-2 leading-relaxed">
                                  <span className="font-bold text-green-600 flex-shrink-0">→</span>
                                  {step}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Shortcut */}
                        <div className="mx-5 mb-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-xs space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-amber-800">
                            <Zap className="w-3.5 h-3.5" />
                            Shortcut Method
                          </div>
                          <p className="text-gray-700 leading-relaxed">{prob.shortcutMethod}</p>
                          <p className="text-amber-600 italic text-[11px]">Why it works: {prob.whyShortcutWorks}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  5. TRY YOURSELF
                 ══════════════════════════════════════ */}
              <section id="try-yourself" className="scroll-mt-16 space-y-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-green-600" />
                  Try Yourself — Interactive Challenge
                </h2>

                <div className="border-2 border-green-300 rounded-xl bg-green-50 p-5 space-y-5">
                  <p className="text-sm font-semibold text-gray-900 leading-7">
                    {currentLesson.tryYourself.problemStatement}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentLesson.tryYourself.options.map((opt) => {
                      const isChosen = tryOption === opt.id;
                      const isCorrect = opt.id === currentLesson.tryYourself.correctOption;

                      let cls = 'bg-white border-gray-300 text-gray-700 hover:border-green-400';
                      if (tryOption) {
                        if (isCorrect) cls = 'bg-green-100 border-green-500 text-green-800 font-bold ring-2 ring-green-400';
                        else if (isChosen) cls = 'bg-red-100 border-red-400 text-red-700 font-bold';
                      }

                      return (
                        <button
                          key={opt.id}
                          onClick={() => setTryOption(opt.id)}
                          disabled={!!tryOption}
                          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs text-left transition ${cls}`}
                        >
                          <span className="w-5 h-5 rounded bg-gray-100 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                            {opt.id}
                          </span>
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-green-200">
                    <button
                      onClick={() => setShowTryHint((p) => !p)}
                      className="text-xs text-amber-700 font-semibold flex items-center gap-1 hover:underline"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      {showTryHint ? 'Hide Hint' : 'Show Hint'}
                    </button>
                    <button
                      onClick={() => setShowTrySolution((p) => !p)}
                      className="text-xs text-blue-700 font-semibold flex items-center gap-1 hover:underline"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {showTrySolution ? 'Hide Solution' : 'View Full Solution'}
                    </button>
                    {tryOption && (
                      <span className={`ml-auto text-xs font-bold ${tryOption === currentLesson.tryYourself.correctOption ? 'text-green-700' : 'text-red-600'}`}>
                        {tryOption === currentLesson.tryYourself.correctOption ? '🎉 Correct!' : '❌ Incorrect. Review the hint.'}
                      </span>
                    )}
                  </div>

                  {showTryHint && (
                    <div className="text-xs bg-amber-50 border border-amber-300 rounded-lg px-3 py-2.5 text-amber-800">
                      <span className="font-bold">Hint: </span>{currentLesson.tryYourself.hint}
                    </div>
                  )}
                  {showTrySolution && (
                    <div className="text-xs bg-white border border-gray-200 rounded-lg px-3 py-3 space-y-1.5">
                      <p className="font-semibold text-gray-800">Full Solution:</p>
                      <p className="text-gray-700 leading-relaxed">{currentLesson.tryYourself.solution}</p>
                      <p className="text-amber-700 font-mono pt-1">⚡ Shortcut: {currentLesson.tryYourself.shortcut}</p>
                    </div>
                  )}
                </div>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  6. SHORTCUTS & TIPS
                 ══════════════════════════════════════ */}
              <section id="shortcuts" className="scroll-mt-16 space-y-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  Vedic Math & Mental Shortcuts ({currentLesson.shortcutTechniques.length})
                </h2>

                <div className="space-y-4">
                  {currentLesson.shortcutTechniques.map((tech, idx) => (
                    <div key={idx} className="border border-amber-200 rounded-lg overflow-hidden">
                      <div className="bg-amber-50 px-4 py-2.5 flex items-center justify-between border-b border-amber-200">
                        <h3 className="text-sm font-bold text-amber-800 flex items-center gap-2">
                          <span className="w-5 h-5 bg-amber-200 rounded text-amber-800 flex items-center justify-center text-xs font-black">
                            {idx + 1}
                          </span>
                          {tech.title}
                        </h3>
                        <span className="text-[11px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded">
                          {tech.timeSaved}
                        </span>
                      </div>
                      <div className="px-4 py-3 space-y-2">
                        <div className="font-mono text-xs text-green-800 bg-green-50 border border-green-200 rounded px-3 py-2">
                          {tech.formulaOrRule}
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed">{tech.howToApply}</p>
                        <div className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded px-3 py-2">
                          <span className="font-bold">Mental Math Example: </span>
                          {tech.mentalMathExample}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  7. REAL WORLD & COMMON MISTAKES
                 ══════════════════════════════════════ */}
              <section id="traps" className="scroll-mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Real-life applications */}
                <div className="space-y-3">
                  <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <Compass className="w-4 h-4 text-teal-600" />
                    Real-World Applications
                  </h2>
                  <ul className="space-y-2">
                    {currentLesson.realLifeApplications.map((app, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2.5">
                        <ArrowRight className="w-3 h-3 text-teal-600 flex-shrink-0 mt-0.5" />
                        {app}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Common mistakes */}
                <div className="space-y-3">
                  <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    Common Mistakes to Avoid
                  </h2>
                  <div className="space-y-3">
                    {currentLesson.commonMistakes.map((mis, idx) => (
                      <div key={idx} className="text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-3 space-y-1">
                        <p className="font-bold text-red-700">❌ {mis.mistake}</p>
                        <p className="text-gray-700">✅ {mis.correction}</p>
                        <p className="text-amber-700 italic">💡 {mis.tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  8. PRACTICE QUESTIONS
                 ══════════════════════════════════════ */}
              <section id="practice" className="scroll-mt-16 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-green-600" />
                    Practice Questions ({currentLesson.practiceQuestions.length})
                  </h2>
                  <span className="text-xs text-gray-500">Beginner → Expert</span>
                </div>

                <div className="space-y-5">
                  {currentLesson.practiceQuestions.map((pq, idx) => {
                    const selected = practiceSelections[pq.id];
                    const revealed = revealedAnswers[pq.id];
                    return (
                      <div key={pq.id} className="border border-gray-200 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center justify-between">
                          <span className="text-xs font-bold text-gray-600">
                            Q{idx + 1} · {pq.level}
                          </span>
                          {pq.companyTags && (
                            <div className="flex gap-1">
                              {pq.companyTags.map((c) => (
                                <span key={c} className="text-[10px] text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded font-medium">
                                  {c}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="px-4 pt-4 pb-3">
                          <p className="text-sm font-semibold text-gray-900 leading-7">{pq.question}</p>
                        </div>

                        <div className="px-4 pb-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {pq.options.map((opt) => {
                            const isSelected = selected === opt.id;
                            const isCorrect = opt.id === pq.correctOption;
                            let cls = 'bg-white border-gray-200 text-gray-700 hover:border-green-400 cursor-pointer';
                            if (revealed || selected) {
                              if (isCorrect) cls = 'bg-green-50 border-green-500 text-green-800 font-semibold';
                              else if (isSelected) cls = 'bg-red-50 border-red-400 text-red-700';
                              else cls = 'bg-white border-gray-200 text-gray-400';
                            }
                            return (
                              <button
                                key={opt.id}
                                onClick={() => setPracticeSelections((p) => ({ ...p, [pq.id]: opt.id }))}
                                disabled={!!selected || revealed}
                                className={`flex items-center gap-2 px-3 py-2 rounded border text-xs text-left transition ${cls}`}
                              >
                                <span className="font-bold w-4">{opt.id}.</span>
                                {opt.text}
                              </button>
                            );
                          })}
                        </div>

                        <div className="px-4 pb-4 flex items-start gap-3">
                          {!selected && !revealed && (
                            <button
                              onClick={() => setRevealedAnswers((p) => ({ ...p, [pq.id]: true }))}
                              className="text-xs text-blue-600 hover:underline font-medium"
                            >
                              Reveal Answer
                            </button>
                          )}
                          {(selected || revealed) && (
                            <div className="text-xs bg-green-50 border border-green-200 rounded px-3 py-2 text-gray-700 leading-relaxed flex-1">
                              <span className="font-bold text-green-700">Answer: {pq.correctOption}</span> — {pq.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <hr className="border-gray-200" />

              {/* ══════════════════════════════════════
                  9. QUICK REVISION SHEET
                 ══════════════════════════════════════ */}
              <section id="summary" className="scroll-mt-16 space-y-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  Formula Quick-Revision Sheet
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {currentLesson.formulaRevisionSheet.map((sheet, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-white space-y-2">
                      <span className="text-xs font-bold text-green-700 uppercase tracking-wide">{sheet.category}</span>
                      <ul className="text-xs text-gray-700 space-y-1 font-mono">
                        {sheet.formulas.map((f, fi) => (
                          <li key={fi} className="leading-relaxed">• {f}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Topic Summary */}
                {currentLesson.topicSummary?.length > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-5 space-y-2">
                    <h3 className="text-sm font-bold text-green-800">Key Takeaways</h3>
                    <ul className="space-y-1.5">
                      {currentLesson.topicSummary.map((point, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                          <Check className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* FAQ */}
                {currentLesson.faqs?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-bold text-gray-800">Frequently Asked Questions</h3>
                    {currentLesson.faqs.map((faq, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                          className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-gray-800 hover:bg-gray-50 transition text-left"
                        >
                          <span>{faq.question}</span>
                          {expandedFaq === idx ? (
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                        {expandedFaq === idx && (
                          <div className="px-4 pb-4 text-xs text-gray-700 leading-relaxed bg-gray-50 border-t border-gray-100">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* ══════════════════════════════════════
                  HELPFUL FEEDBACK (like GFG's thumbs)
                 ══════════════════════════════════════ */}
              <div className="border-t border-gray-200 pt-6 flex flex-col items-center gap-4">
                <p className="text-sm font-semibold text-gray-700">Was this article helpful?</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setHelpful(true)}
                    className={`flex items-center gap-2 px-5 py-2 rounded-full border text-sm font-semibold transition ${helpful === true ? 'bg-green-100 border-green-500 text-green-700' : 'border-gray-300 text-gray-600 hover:border-green-400 hover:text-green-700'}`}
                  >
                    <ThumbsUp className="w-4 h-4" /> Yes
                  </button>
                  <button
                    onClick={() => setHelpful(false)}
                    className={`flex items-center gap-2 px-5 py-2 rounded-full border text-sm font-semibold transition ${helpful === false ? 'bg-red-50 border-red-400 text-red-600' : 'border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-600'}`}
                  >
                    <ThumbsUp className="w-4 h-4 rotate-180" /> No
                  </button>
                </div>
                {helpful !== null && (
                  <p className="text-xs text-gray-500 animate-fade-in">
                    {helpful ? 'Thanks for the feedback! 🎉' : 'Thanks! We\'ll keep improving.'}
                  </p>
                )}
              </div>

              {/* Personal Notes */}
              <div className="border border-dashed border-gray-300 rounded-xl p-5 bg-gray-50 space-y-3">
                <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-gray-500" />
                  My Notes
                </h3>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Jot down your personal notes, formulas, or shortcuts..."
                  rows={4}
                  className="w-full text-xs border border-gray-200 rounded-lg p-3 bg-white resize-none focus:outline-none focus:ring-2 focus:ring-green-400 text-gray-700"
                />
                <button
                  onClick={handleSaveNote}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${noteSaved ? 'bg-green-100 text-green-700 border border-green-400' : 'bg-green-700 text-white hover:bg-green-800'}`}
                >
                  {noteSaved ? '✓ Saved!' : 'Save Notes'}
                </button>
              </div>

              {/* CTA: Take Mock Test */}
              <div className="bg-gradient-to-r from-green-700 to-teal-600 rounded-2xl p-6 text-white text-center space-y-3">
                <h3 className="text-base font-black">Ready to test your knowledge?</h3>
                <p className="text-xs text-green-100">
                  Take a 20-question timed mock test on <strong>{currentLesson.title}</strong> with
                  negative marking — just like real placement rounds.
                </p>
                <button
                  onClick={() => setIsTakingMock(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-green-800 font-bold text-sm hover:bg-green-50 transition"
                >
                  <PlayCircle className="w-4 h-4" />
                  Start Topic Mock Test (20Q)
                </button>
              </div>

              <div className="pb-10" />
            </article>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <BookOpen className="w-10 h-10 mr-3 opacity-30" />
              <p className="text-sm">Select a topic from the sidebar to begin.</p>
            </div>
          )}
        </main>

        {/* ══════════════════════════════════════════
            RIGHT SIDEBAR — Table of Contents + Mini Ads area
           ══════════════════════════════════════════ */}
        <aside className="hidden xl:flex flex-col w-56 flex-shrink-0 border-l border-gray-200 bg-white overflow-y-auto">
          {currentLesson && (
            <div className="p-4 space-y-5 sticky top-0">
              {/* Table of Contents */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">
                  On This Page
                </h4>
                <nav className="space-y-0.5">
                  {SECTION_LABELS.map(({ id, label }) => (
                    <button
                      key={id}
                      onClick={() => scrollToSection(id)}
                      className={`w-full text-left text-xs px-2.5 py-1.5 rounded transition ${activeSection === id
                        ? 'bg-green-50 text-green-700 font-semibold border-l-2 border-green-600'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
                        }`}
                    >
                      {label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Mini mock-test CTA */}
              <div className="bg-green-700 rounded-xl p-3 text-white text-center space-y-2">
                <div className="text-xs font-bold">Topic Mock Test</div>
                <div className="text-[10px] text-green-200">20 Questions · 25 Minutes</div>
                <button
                  onClick={() => setIsTakingMock(true)}
                  className="w-full py-1.5 rounded-lg bg-white text-green-800 text-xs font-bold hover:bg-green-50 transition"
                >
                  Take Mock →
                </button>
              </div>

              {/* Completion status */}
              <div className="border border-gray-200 rounded-xl p-3 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Progress</div>
                <button
                  onClick={handleToggleComplete}
                  className={`w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${isCompleted
                    ? 'bg-green-50 border border-green-400 text-green-700'
                    : 'bg-gray-50 border border-gray-200 text-gray-600 hover:border-green-400 hover:text-green-700'
                    }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isCompleted ? 'Completed ✓' : 'Mark Complete'}
                </button>
                <button
                  onClick={handleToggleBookmark}
                  className={`w-full py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${isBookmarked
                    ? 'bg-yellow-50 border border-yellow-400 text-yellow-700'
                    : 'bg-gray-50 border border-gray-200 text-gray-600 hover:border-yellow-400 hover:text-yellow-700'
                    }`}
                >
                  {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>

              {/* Discussion stub */}
              <div className="border border-gray-200 rounded-xl p-3 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Discussion</div>
                <button className="w-full py-1.5 rounded-lg text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 hover:border-blue-400 hover:text-blue-700 flex items-center justify-center gap-1.5 transition">
                  <MessageCircle className="w-3.5 h-3.5" />
                  Add Comment
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
