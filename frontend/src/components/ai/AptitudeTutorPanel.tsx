import React, { useState } from 'react';
import { aiApi } from '../../services/aiApi';
import { AiMessageRenderer } from './AiMessageRenderer';
import {
  Calculator,
  Sparkles,
  Zap,
  CheckCircle2,
  XCircle,
  Loader2,
  Bookmark,
  Brain,
} from 'lucide-react';

const SAMPLE_APTITUDE_PROMPTS = [
  'Find the simple interest on ₹4000 at 10% per annum for 3 years.',
  'A train 240 m long passes a pole in 16 seconds. How long will it take to cross a 420 m long platform?',
  'A price is increased by 20% and then decreased by 20%. What is the net percentage change?',
  'If there are 12 people in a room and each shakes hands once, how many handshakes occur?',
];

interface AptitudeTutorPanelProps {
  onSaved?: () => void;
}

export const AptitudeTutorPanel: React.FC<AptitudeTutorPanelProps> = ({ onSaved }) => {
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('Quantitative Aptitude');
  const [solving, setSolving] = useState(false);
  const [solution, setSolution] = useState<any | null>(null);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceItems, setPracticeItems] = useState<any[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [evalResults, setEvalResults] = useState<Record<string, any>>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSolve = async (overrideQ?: string) => {
    const q = (overrideQ ?? question).trim();
    if (!q) return;
    if (overrideQ) setQuestion(overrideQ);
    setSolving(true);
    try {
      const res = await aiApi.solveAptitude({ question: q, category });
      if (res.success) setSolution(res.data);
    } finally {
      setSolving(false);
    }
  };

  const handleGeneratePractice = async () => {
    setPracticeLoading(true);
    try {
      const res = await aiApi.generatePractice({ domain: 'aptitude', count: 3 });
      if (res.success) {
        setPracticeItems(res.data.questions || []);
        setSelectedAnswers({});
        setEvalResults({});
      }
    } finally {
      setPracticeLoading(false);
    }
  };

  const handleEvaluateOption = async (qItem: any, optId: string) => {
    setSelectedAnswers((p) => ({ ...p, [qItem.id]: optId }));
    const res = await aiApi.evaluateAnswer({
      question: qItem.question,
      student_answer: optId,
      question_id: qItem.id,
      domain: 'aptitude',
      topic: qItem.topic || 'Aptitude',
    });
    if (res.success) {
      setEvalResults((p) => ({ ...p, [qItem.id]: res.data }));
    }
  };

  const handleSave = async () => {
    if (!solution?.markdown) return;
    await aiApi.saveExplanation({
      title: `${solution.topic || category}: ${question.slice(0, 60)}`,
      domain: 'aptitude',
      topic: solution.topic || category,
      content: solution.markdown,
    });
    setSavedNotice(true);
    onSaved?.();
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto p-4 space-y-4 bg-sky-50/20 dark:bg-slate-950">
      {/* Question Input & Controls */}
      <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-black text-slate-900 dark:text-white">
              Aptitude & Deterministic Math Tutor
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-sky-200 dark:border-slate-700 text-xs font-semibold bg-transparent"
            >
              <option>Quantitative Aptitude</option>
              <option>Logical Reasoning</option>
              <option>Verbal Ability</option>
              <option>Data Interpretation</option>
              <option>Puzzles & Brain Teasers</option>
            </select>
            <button
              type="button"
              onClick={() => void handleGeneratePractice()}
              disabled={practiceLoading}
              className="px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
            >
              {practiceLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Brain className="w-3.5 h-3.5" />}
              <span>Generate Practice</span>
            </button>
          </div>
        </div>

        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Enter any Quantitative, Logical, DI, Verbal, or Puzzle question..."
          className="w-full p-3 text-xs sm:text-sm rounded-xl border border-sky-200 dark:border-slate-700 bg-transparent focus:outline-none focus:border-blue-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_APTITUDE_PROMPTS.map((sp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => void handleSolve(sp)}
                className="px-2.5 py-1 rounded-full bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 cursor-pointer"
              >
                Sample {idx + 1}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void handleSolve()}
            disabled={solving || !question.trim()}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            {solving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>Solve & Verify</span>
          </button>
        </div>
      </div>

      {/* Verified Formula / Shortcut / Step-by-Step Card */}
      {solution && (
        <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 dark:border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                {solution.solved_deterministically ? `Verified: ${solution.verified_by}` : solution.needs_clarification ? 'Clarification Needed' : 'AI / RAG Analysis'}
              </span>
              {solution.final_answer && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-100 text-blue-800">
                  Answer: {solution.final_answer}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleSave()}
              className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{savedNotice ? 'Saved!' : 'Save Explanation'}</span>
            </button>
          </div>

          {solution.shortcut && (
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-xs flex items-start gap-2">
              <Zap className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-900 dark:text-amber-300">Shortcut: </strong>
                <span className="text-slate-700 dark:text-slate-200">{solution.shortcut}</span>
              </div>
            </div>
          )}

          <AiMessageRenderer content={solution.markdown || ''} />
        </div>
      )}

      {/* Practice Generator Section */}
      {practiceItems.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
          <h3 className="text-xs font-black uppercase tracking-wider text-blue-700 dark:text-sky-300">
            Generated Practice Questions
          </h3>
          <div className="space-y-3">
            {practiceItems.map((qItem, idx) => {
              const ev = evalResults[qItem.id];
              return (
                <div key={qItem.id || idx} className="p-3.5 rounded-xl bg-sky-50/60 dark:bg-slate-800/60 border border-sky-100 dark:border-slate-700 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>{qItem.topic} ({qItem.difficulty})</span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">{qItem.question}</p>
                  {Array.isArray(qItem.options) && qItem.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {qItem.options.map((opt: any) => {
                        const chosen = selectedAnswers[qItem.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => void handleEvaluateOption(qItem, opt.id)}
                            className={`text-left px-3 py-2 rounded-xl border text-xs transition cursor-pointer ${
                              chosen
                                ? ev?.correct
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                                  : 'border-rose-500 bg-rose-50 text-rose-900'
                                : 'border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400'
                            }`}
                          >
                            <strong>{opt.id}.</strong> {opt.text}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {ev && (
                    <div className="text-xs pt-1 flex items-start gap-1.5">
                      {ev.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5" /> : <XCircle className="w-4 h-4 text-rose-600 mt-0.5" />}
                      <div>
                        <strong>{ev.correct ? 'Correct!' : `Expected ${ev.correct_answer}.`}</strong>{' '}
                        {ev.explanation && <span className="text-slate-600 dark:text-slate-300">{ev.explanation}</span>}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
