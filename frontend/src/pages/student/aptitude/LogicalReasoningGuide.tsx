import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  LOGICAL_REASONING_TOPICS,
  QUICK_REVISION_ROWS,
  PRACTICE_QUESTIONS,
  STUDY_SCHEDULE,
  LogicalTopic,
} from '../../../data/aptitude/logicalReasoningData';
import {
  ChevronDown,
  ChevronRight,
  Brain,
  Compass,
  Users,
  Target,
  Puzzle,
  TrendingUp,
  Layers,
  GitBranch,
  Database,
  Menu,
  X,
  CheckCircle2,
  Zap,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Sparkles,
  HelpCircle,
  Clock,
  Award,
} from 'lucide-react';
import { useAiContext } from '../../../contexts/AiContext';

// Topic icon map
const TOPIC_ICONS: Record<number, React.ReactNode> = {
  1: <Brain className="w-4 h-4" />,
  2: <Compass className="w-4 h-4" />,
  3: <Users className="w-4 h-4" />,
  4: <Target className="w-4 h-4" />,
  5: <Database className="w-4 h-4" />,
  6: <Puzzle className="w-4 h-4" />,
  7: <TrendingUp className="w-4 h-4" />,
  8: <Layers className="w-4 h-4" />,
  9: <GitBranch className="w-4 h-4" />,
  10: <HelpCircle className="w-4 h-4" />,
};

// ─── Markdown Parser to React Nodes ─────────────────────────────────────────
function formatInline(text: string): React.ReactNode {
  // Replace inline math \( ... \)
  const parts = text.split(/(\\\([^\\]+\\\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);

  return parts.map((part, idx) => {
    if (part.startsWith('\\(') && part.endsWith('\\)')) {
      const formula = part.slice(2, -2).trim();
      return (
        <code key={idx} className="px-1.5 py-0.5 mx-0.5 rounded bg-sky-100 text-sky-800 font-mono text-xs font-semibold">
          {formula}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="px-1 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-xs">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

const MarkdownRenderer: React.FC<{ markdown: string }> = ({ markdown }) => {
  const elements = useMemo(() => {
    const lines = markdown.split('\n');
    const nodes: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // 1. Math block \[ ... \]
      if (trimmed.startsWith('\\[') || trimmed.includes('\\[')) {
        let mathText = trimmed;
        if (!trimmed.endsWith('\\]')) {
          i++;
          while (i < lines.length && !lines[i].includes('\\]')) {
            mathText += ' ' + lines[i].trim();
            i++;
          }
          if (i < lines.length) {
            mathText += ' ' + lines[i].trim();
          }
        }
        const clean = mathText.replace(/\\\[/g, '').replace(/\\\]/g, '').trim();
        nodes.push(
          <div key={`math-${i}`} className="my-4 p-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-950 font-mono text-center text-sm font-bold shadow-xs">
            {clean}
          </div>
        );
        i++;
        continue;
      }

      // 2. Table parsing (| col1 | col2 |)
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        const tableLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
          tableLines.push(lines[i].trim());
          i++;
        }

        if (tableLines.length >= 2) {
          const headerCells = tableLines[0]
            .split('|')
            .slice(1, -1)
            .map((c) => c.trim());
          // row 1 is separator | --- | --- |
          const bodyRows = tableLines.slice(2).map((rowLine) =>
            rowLine
              .split('|')
              .slice(1, -1)
              .map((c) => c.trim())
          );

          nodes.push(
            <div key={`table-${i}`} className="overflow-x-auto my-5 rounded-xl border border-sky-200 shadow-xs">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-sky-100/80 text-sky-900 border-b border-sky-200">
                    {headerCells.map((h, hi) => (
                      <th key={hi} className="px-3.5 py-2.5 text-left font-bold border-r border-sky-200 last:border-r-0">
                        {formatInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100">
                  {bodyRows.map((row, ri) => (
                    <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-sky-50/50'}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3.5 py-2 border-r border-sky-100 last:border-r-0 text-slate-700">
                          {formatInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        continue;
      }

      // 3. Subheadings ### **...**
      if (trimmed.startsWith('### ')) {
        const textOnly = trimmed.replace(/^###\s+/, '').replace(/\*\*/g, '').trim();
        const slug = textOnly.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        nodes.push(
          <h3
            key={`h3-${i}`}
            id={slug}
            className="text-base font-bold text-sky-800 mt-7 mb-2.5 pt-2 flex items-center gap-2 border-b border-sky-100 pb-1 scroll-mt-20"
          >
            <span className="w-1.5 h-4 rounded-full bg-sky-500 inline-block" />
            {textOnly}
          </h3>
        );
        i++;
        continue;
      }

      // 4. Main Section Headings ## **...**
      if (trimmed.startsWith('## ')) {
        const textOnly = trimmed.replace(/^##\s+/, '').replace(/\*\*/g, '').trim();
        nodes.push(
          <h2
            key={`h2-${i}`}
            className="text-xl font-black text-slate-900 mt-8 mb-3 pb-2 border-b-2 border-sky-200 flex items-center gap-2"
          >
            <span className="w-2.5 h-5 rounded-full bg-blue-600 inline-block" />
            {textOnly}
          </h2>
        );
        i++;
        continue;
      }

      // 5. Unordered List Items (- or *)
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const listItems: string[] = [];
        while (
          i < lines.length &&
          (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))
        ) {
          listItems.push(lines[i].trim().replace(/^[-*]\s+/, ''));
          i++;
        }
        nodes.push(
          <ul key={`ul-${i}`} className="space-y-1.5 my-3 pl-1">
            {listItems.map((item, li) => (
              <li key={li} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 flex-shrink-0 mt-2" />
                <span>{formatInline(item)}</span>
              </li>
            ))}
          </ul>
        );
        continue;
      }

      // 6. Ordered List Items (1. , 2. )
      if (/^\d+\.\s+/.test(trimmed)) {
        const numItems: string[] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          numItems.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
          i++;
        }
        nodes.push(
          <ol key={`ol-${i}`} className="space-y-2 my-3 pl-1">
            {numItems.map((item, ni) => (
              <li key={ni} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                  {ni + 1}
                </span>
                <span>{formatInline(item)}</span>
              </li>
            ))}
          </ol>
        );
        continue;
      }

      // 7. Special Callouts (Answer:, Memory trick:, Common mistakes, Shortcuts)
      if (trimmed.startsWith('Answer:') || trimmed.startsWith('**Answer:**')) {
        nodes.push(
          <div key={`ans-${i}`} className="my-2.5 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{formatInline(trimmed)}</span>
          </div>
        );
        i++;
        continue;
      }

      if (trimmed.toLowerCase().includes('shortcut') || trimmed.toLowerCase().includes('memory trick')) {
        nodes.push(
          <div key={`trick-${i}`} className="my-3 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-950 text-xs sm:text-sm space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-800 text-xs uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Shortcut / Tip</span>
            </div>
            <div className="leading-relaxed">{formatInline(trimmed)}</div>
          </div>
        );
        i++;
        continue;
      }

      // 8. Default Paragraph
      nodes.push(
        <p key={`p-${i}`} className="text-xs sm:text-sm text-slate-700 leading-relaxed my-2">
          {formatInline(trimmed)}
        </p>
      );
      i++;
    }

    return nodes;
  }, [markdown]);

  return <div className="space-y-1">{elements}</div>;
};

// ─── Practice Test Component ───────────────────────────────────────────────
const InteractivePracticeQuiz: React.FC = () => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleSelect = (qId: number, optIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIndex }));
  };

  const handleSubmit = () => {
    let correctCount = 0;
    PRACTICE_QUESTIONS.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });
    setScore(correctCount);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setScore(0);
  };

  return (
    <div id="practice-test" className="mt-12 scroll-mt-20">
      <div className="bg-white border border-sky-200 rounded-3xl overflow-hidden shadow-sm">
        {/* Banner */}
        <div className="bg-gradient-to-r from-blue-600 via-sky-600 to-indigo-600 px-6 py-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold mb-1 uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Practice Assessment
            </div>
            <h2 className="text-xl font-black">10-Question Comprehensive Reasoning Test</h2>
            <p className="text-sky-100 text-xs mt-0.5">
              One question from each of the 10 core Logical Reasoning topics.
            </p>
          </div>

          {isSubmitted ? (
            <div className="bg-white/20 backdrop-blur-xs rounded-2xl px-5 py-2.5 text-center flex-shrink-0">
              <div className="text-2xl font-black">{score}/10</div>
              <div className="text-[11px] font-semibold text-sky-100">
                {score >= 8 ? '🎉 Outstanding!' : score >= 6 ? '👍 Good Effort!' : '📚 Needs Review'}
              </div>
            </div>
          ) : (
            <div className="text-right text-xs text-sky-100 font-medium">
              <span>{Object.keys(selectedAnswers).length} / 10 answered</span>
            </div>
          )}
        </div>

        {/* Questions list */}
        <div className="p-6 md:p-8 space-y-6">
          {PRACTICE_QUESTIONS.map((q, idx) => {
            const userPick = selectedAnswers[q.id];
            const isCorrect = isSubmitted && userPick === q.correctAnswer;
            const isWrong = isSubmitted && userPick !== undefined && userPick !== q.correctAnswer;

            return (
              <div
                key={q.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isSubmitted
                    ? isCorrect
                      ? 'bg-emerald-50/60 border-emerald-300'
                      : isWrong
                      ? 'bg-rose-50/60 border-rose-300'
                      : 'bg-slate-50 border-slate-200'
                    : 'bg-white border-sky-100 hover:border-sky-300'
                }`}
              >
                {/* Question Header */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                    Topic {idx + 1} · {q.topicTag}
                  </span>
                  {isSubmitted && (
                    <span
                      className={`text-xs font-bold ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {isCorrect ? '✓ Correct (+1)' : '✗ Incorrect (0)'}
                    </span>
                  )}
                </div>

                <p className="text-sm font-bold text-slate-900 mb-3 leading-snug">
                  <span className="text-blue-600 mr-1.5">Q{idx + 1}.</span> {q.question}
                </p>

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isChosen = userPick === optIdx;
                    const isTheCorrectOne = optIdx === q.correctAnswer;

                    let optCls =
                      'bg-white border-sky-100 text-slate-700 hover:bg-sky-50 hover:border-sky-300';

                    if (isSubmitted) {
                      if (isTheCorrectOne) {
                        optCls = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                      } else if (isChosen) {
                        optCls = 'bg-rose-100 border-rose-300 text-rose-800 line-through';
                      } else {
                        optCls = 'bg-slate-50 border-slate-200 text-slate-400';
                      }
                    } else if (isChosen) {
                      optCls = 'bg-sky-100 border-sky-400 text-sky-900 font-bold ring-2 ring-sky-300';
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={isSubmitted}
                        onClick={() => handleSelect(q.id, optIdx)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs text-left transition-all ${optCls}`}
                      >
                        <span className="w-5 h-5 rounded-md bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="truncate">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation */}
                {isSubmitted && (
                  <div
                    className={`mt-3.5 p-3 rounded-xl text-xs space-y-1 ${
                      isCorrect ? 'bg-emerald-100/70 text-emerald-900' : 'bg-amber-50 text-amber-900 border border-amber-200'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Explanation:</span>
                    </div>
                    <p className="leading-relaxed">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}

          {/* Action Row */}
          <div className="flex items-center gap-3 pt-2">
            {!isSubmitted ? (
              <button
                onClick={handleSubmit}
                disabled={Object.keys(selectedAnswers).length === 0}
                className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-md transition"
              >
                Submit Answers ({Object.keys(selectedAnswers).length}/10 completed)
              </button>
            ) : (
              <button
                onClick={handleReset}
                className="px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-xs sm:text-sm shadow-md transition"
              >
                Reset & Retake Test
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── 14-Day Study Plan Component ───────────────────────────────────────────
const StudyPlanSection: React.FC = () => {
  return (
    <div id="study-strategy" className="mt-10 p-6 md:p-8 rounded-3xl bg-white border border-sky-200 shadow-sm space-y-6 scroll-mt-20">
      <div className="border-b border-sky-100 pb-4">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold mb-1">
          <Calendar className="w-3 h-3 text-sky-600" /> Study Strategy
        </div>
        <h2 className="text-xl font-black text-slate-900">Recommended 14-Day Master Schedule</h2>
        <p className="text-xs text-slate-600 mt-0.5">
          Focus on understanding the method first, then build speed with timed practice.
        </p>
      </div>

      {/* Grid of days */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {STUDY_SCHEDULE.map((s) => (
          <div key={s.day} className="p-3 rounded-xl bg-sky-50/60 border border-sky-100 flex items-start gap-2.5">
            <span className="w-6 h-6 rounded-lg bg-sky-600 text-white font-black text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
              D{s.day}
            </span>
            <span className="text-xs font-semibold text-slate-800 leading-tight">
              {s.topic}
            </span>
          </div>
        ))}
      </div>

      {/* Daily practice breakdown */}
      <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
        <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-blue-700" />
          Daily Practice Recommendation (1 Hour 45 Mins)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-white p-2.5 rounded-xl border border-blue-100">
            <div className="text-base font-black text-blue-700">30 Min</div>
            <div className="text-[10px] text-slate-600 font-medium">Learn Concepts</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-blue-100">
            <div className="text-base font-black text-blue-700">30 Min</div>
            <div className="text-[10px] text-slate-600 font-medium">Solve Examples</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-blue-100">
            <div className="text-base font-black text-blue-700">30 Min</div>
            <div className="text-[10px] text-slate-600 font-medium">Practise Questions</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-blue-100">
            <div className="text-base font-black text-blue-700">15 Min</div>
            <div className="text-[10px] text-slate-600 font-medium">Review Mistakes</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Quick Revision Table Component ────────────────────────────────────────
const QuickRevisionSection: React.FC = () => {
  return (
    <div id="quick-revision" className="mt-10 p-6 md:p-8 rounded-3xl bg-white border border-sky-200 shadow-sm space-y-4 scroll-mt-20">
      <div className="border-b border-sky-100 pb-3">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold mb-1">
          <Award className="w-3 h-3 text-sky-600" /> Quick Revision
        </div>
        <h2 className="text-xl font-black text-slate-900">All 10 Topics at a Glance</h2>
        <p className="text-xs text-slate-600">Key skill and the most useful shortcut trick for each topic.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-sky-200">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-sky-100/90 text-sky-950 font-bold border-b border-sky-200">
              <th className="px-3.5 py-3 text-center w-12 border-r border-sky-200">No.</th>
              <th className="px-4 py-3 text-left w-52 border-r border-sky-200">Topic</th>
              <th className="px-4 py-3 text-left border-r border-sky-200">Main Skill</th>
              <th className="px-4 py-3 text-left">Most Useful Trick</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-100">
            {QUICK_REVISION_ROWS.map((row) => (
              <tr key={row.no} className={row.no % 2 === 0 ? 'bg-sky-50/40' : 'bg-white'}>
                <td className="px-3.5 py-2.5 text-center font-bold text-sky-800 border-r border-sky-100">
                  {row.no}
                </td>
                <td className="px-4 py-2.5 font-bold text-slate-900 border-r border-sky-100">
                  {row.topic}
                </td>
                <td className="px-4 py-2.5 text-slate-700 border-r border-sky-100">
                  {row.mainSkill}
                </td>
                <td className="px-4 py-2.5 text-blue-700 font-medium">
                  {row.trick}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════════════════════
export const LogicalReasoningGuide: React.FC = () => {
  const navigate = useNavigate();
  const { topicId } = useParams<{ topicId?: string }>();
  const { setPageContext, askAiTutor } = useAiContext();

  // Selected Topic
  const [selectedTopic, setSelectedTopic] = useState<LogicalTopic>(LOGICAL_REASONING_TOPICS[0]);
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set([LOGICAL_REASONING_TOPICS[0].id]));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Completion & bookmark state stored per topic
  const [isCompleted, setIsCompleted] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const articleScrollRef = useRef<HTMLDivElement>(null);

  // Sync route
  useEffect(() => {
    if (topicId) {
      const found = LOGICAL_REASONING_TOPICS.find((t) => t.id === topicId);
      if (found) {
        setSelectedTopic(found);
        setExpandedTopics((prev) => new Set([...prev, found.id]));
      }
    }
  }, [topicId]);

  // Load completed & bookmarked
  useEffect(() => {
    setIsCompleted(Boolean(localStorage.getItem(`logical_guide_done_${selectedTopic.id}`)));
    setIsBookmarked(Boolean(localStorage.getItem(`logical_guide_book_${selectedTopic.id}`)));
    articleScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    setPageContext({
      category: 'Logical Reasoning',
      chapter: 'Logical Reasoning Study Guide',
      topic: selectedTopic.shortTitle,
      lessonId: selectedTopic.id,
      difficulty: 'Beginner',
    });
  }, [selectedTopic, setPageContext]);

  const handleSelectTopic = (topic: LogicalTopic) => {
    setSelectedTopic(topic);
    setExpandedTopics((prev) => new Set([...prev, topic.id]));
    setIsMobileMenuOpen(false);
    navigate(`/student/aptitude/logical-reasoning/${topic.id}`, { replace: true });
  };

  const toggleAccordion = (id: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleComplete = () => {
    const next = !isCompleted;
    setIsCompleted(next);
    if (next) localStorage.setItem(`logical_guide_done_${selectedTopic.id}`, 'true');
    else localStorage.removeItem(`logical_guide_done_${selectedTopic.id}`);
  };

  const handleToggleBookmark = () => {
    const next = !isBookmarked;
    setIsBookmarked(next);
    if (next) localStorage.setItem(`logical_guide_book_${selectedTopic.id}`, 'true');
    else localStorage.removeItem(`logical_guide_book_${selectedTopic.id}`);
  };

  const scrollToSubtopic = (subId: string) => {
    const el = document.getElementById(subId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ── Sidebar Inner Content ────────────────────────────────────────────────
  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-5 py-4 border-b border-sky-100 flex-shrink-0 bg-sky-50/50">
        <div className="text-[10px] font-black uppercase tracking-widest text-sky-600 mb-0.5">
          Learn Aptitude
        </div>
        <h2 className="text-base font-black text-slate-900 leading-tight">Logical Reasoning</h2>
        <p className="text-[11px] text-slate-500 mt-0.5">Complete 10-Topic Study Guide</p>
      </div>

      {/* Topics List with Smooth Collapsible Subtopics */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {LOGICAL_REASONING_TOPICS.map((topic) => {
          const isSelected = selectedTopic.id === topic.id;
          const isExpanded = expandedTopics.has(topic.id);
          const isDone = Boolean(localStorage.getItem(`logical_guide_done_${topic.id}`));

          return (
            <div key={topic.id} className="rounded-xl overflow-hidden">
              {/* Topic item row */}
              <div
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl cursor-pointer transition group ${
                  isSelected
                    ? 'bg-sky-100 text-sky-900 font-bold border border-sky-200'
                    : 'text-slate-700 hover:bg-sky-50/80 hover:text-sky-800'
                }`}
              >
                {/* Expand/Collapse Chevron */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleAccordion(topic.id);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-sky-700 transition"
                  aria-label={isExpanded ? 'Collapse' : 'Expand'}
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>

                {/* Topic Title Button */}
                <button
                  type="button"
                  onClick={() => handleSelectTopic(topic)}
                  className="flex items-center gap-2 flex-1 text-left min-w-0"
                >
                  <span
                    className={`flex-shrink-0 ${
                      isSelected ? 'text-sky-600' : 'text-slate-400 group-hover:text-sky-600'
                    }`}
                  >
                    {TOPIC_ICONS[topic.number] || <Brain className="w-4 h-4" />}
                  </span>
                  <span className="text-xs truncate">{topic.title}</span>
                </button>

                {/* Completion checkmark badge */}
                {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
              </div>

              {/* Subtopics Accordion */}
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="pl-9 pr-2 py-1 space-y-0.5 border-l-2 border-sky-100 ml-5 my-0.5">
                  {topic.subtopics.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        if (selectedTopic.id !== topic.id) {
                          handleSelectTopic(topic);
                          setTimeout(() => scrollToSubtopic(sub.id), 150);
                        } else {
                          scrollToSubtopic(sub.id);
                        }
                      }}
                      className="w-full text-left text-[11px] text-slate-600 hover:text-sky-700 hover:bg-sky-50 px-2 py-1.5 rounded-lg truncate transition flex items-center gap-1.5"
                    >
                      <span className="w-1 h-1 rounded-full bg-sky-400 flex-shrink-0" />
                      <span className="truncate">{sub.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Practice CTA */}
      <div className="p-3 border-t border-sky-100 bg-sky-50/40">
        <button
          onClick={() => {
            const el = document.getElementById('practice-test');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Award className="w-3.5 h-3.5" />
          <span>Take 10-Q Practice Test</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-sky-50/50 overflow-hidden font-sans">
      {/* ── Desktop Left Sidebar ─────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 flex-shrink-0 border-r border-sky-100 bg-white">
        <SidebarBody />
      </aside>

      {/* ── Mobile Slide-out Drawer ───────────────────────────────────────── */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 flex flex-col bg-white border-r border-sky-100 shadow-2xl transition-transform duration-300 lg:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-sky-100">
          <span className="font-bold text-slate-900 text-sm">Study Topics</span>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-sky-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <SidebarBody />
      </aside>

      {/* ── Main Center Article ──────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        <main ref={articleScrollRef} className="flex-1 overflow-y-auto">
          {/* Mobile Header Bar */}
          <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-sky-100 sticky top-0 z-30">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded-xl border border-sky-200 text-slate-700 hover:bg-sky-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-800 truncate max-w-[200px]">
              {selectedTopic.title}
            </span>
            <Link
              to="/student/aptitude"
              className="text-xs text-sky-600 font-semibold"
            >
              Hub
            </Link>
          </div>

          <article className="max-w-5xl mx-auto px-6 md:px-12 py-8">
            {/* Breadcrumb row */}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 flex-wrap">
              <Link
                to="/student/aptitude"
                className="hover:text-blue-600 font-medium flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" />
                Aptitude Academy
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-blue-600 font-semibold">Logical Reasoning</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-slate-800 font-medium truncate max-w-[240px]">
                {selectedTopic.shortTitle}
              </span>
            </div>

            {/* Topic Header Card */}
            <header className="pb-6 border-b border-sky-100 mb-6 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                  Topic {selectedTopic.number} of 10
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Beginner Friendly
                </span>
                <span className="text-[11px] text-slate-400 ml-auto">
                  Last Updated: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                {selectedTopic.title}
              </h1>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 pt-2 flex-wrap">
                <button
                  onClick={handleToggleComplete}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                    isCompleted
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                      : 'bg-white border-sky-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isCompleted ? 'Completed ✓' : 'Mark Complete'}</span>
                </button>

                <button
                  onClick={handleToggleBookmark}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                    isBookmarked
                      ? 'bg-amber-50 border-amber-400 text-amber-700'
                      : 'bg-white border-sky-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="w-3.5 h-3.5 text-amber-600" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    askAiTutor(
                      `Explain "${selectedTopic.shortTitle}" clearly with a beginner example and shortcut trick.`
                    )
                  }
                  className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI Tutor</span>
                </button>

                <button
                  onClick={() => {
                    const el = document.getElementById('practice-test');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Practice Test</span>
                </button>
              </div>
            </header>

            {/* Authentic Topic Markdown Content */}
            <MarkdownRenderer markdown={selectedTopic.markdown} />

            {/* Prev / Next Topic Navigation */}
            <div className="mt-10 pt-6 border-t border-sky-100 flex items-center justify-between gap-3">
              {selectedTopic.number > 1 ? (
                <button
                  onClick={() =>
                    handleSelectTopic(LOGICAL_REASONING_TOPICS[selectedTopic.number - 2])
                  }
                  className="px-4 py-2 rounded-xl bg-white border border-sky-200 text-slate-700 hover:bg-sky-50 text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
                >
                  <span>← Topic {selectedTopic.number - 1}</span>
                </button>
              ) : (
                <div />
              )}

              {selectedTopic.number < LOGICAL_REASONING_TOPICS.length && (
                <button
                  onClick={() =>
                    handleSelectTopic(LOGICAL_REASONING_TOPICS[selectedTopic.number])
                  }
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <span>Topic {selectedTopic.number + 1} →</span>
                </button>
              )}
            </div>

            {/* Quick Revision Section */}
            <QuickRevisionSection />

            {/* Interactive Practice Quiz */}
            <InteractivePracticeQuiz />

            {/* 14-Day Study Plan */}
            <StudyPlanSection />
          </article>
        </main>
      </div>
    </div>
  );
};
