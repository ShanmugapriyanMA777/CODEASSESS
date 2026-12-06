import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../ui';
import { placementApi, PlacementQuestionItem } from '../../services/placementApi';
import { PlacementMathText } from './PlacementMathText';
import {
  CheckCircle2,
  XCircle,
  Eye,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Code2,
  Send,
  Info,
} from 'lucide-react';

interface PlacementPracticeRunnerProps {
  questions: PlacementQuestionItem[];
  mode: 'learning' | 'practice';
  onModeChange: (m: 'learning' | 'practice') => void;
  onAnswered?: () => void;
  startNumber?: number;
  totalCount?: number;
}

export const PlacementPracticeRunner: React.FC<PlacementPracticeRunnerProps> = ({
  questions,
  mode,
  onModeChange,
  onAnswered,
  startNumber = 1,
  totalCount,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [revealedMap, setRevealedMap] = useState<Record<string, any>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showContext, setShowContext] = useState(true);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  useEffect(() => {
    setCurrentIdx(0);
    setDraftAnswer('');
    setErrorMsg(null);
    setQuestionStartTime(Date.now());
  }, [questions]);

  const currentQ = questions[currentIdx];

  useEffect(() => {
    if (!currentQ) return;
    setErrorMsg(null);
    setQuestionStartTime(Date.now());
    if (revealedMap[currentQ.id]) {
      setDraftAnswer(revealedMap[currentQ.id].selectedAnswer || '');
    } else if (currentQ.lastAttempt?.selectedAnswer) {
      setDraftAnswer(currentQ.lastAttempt.selectedAnswer);
    } else {
      setDraftAnswer('');
    }
  }, [currentIdx, currentQ?.id]);

  if (!currentQ) {
    return (
      <Card className="p-8 text-center text-sm text-slate-500">
        No verified questions matched this filter yet. Try switching filters or explore another topic.
      </Card>
    );
  }

  const submittedResult = revealedMap[currentQ.id];
  const hasPreviousAttempt = Boolean(currentQ.attempted && currentQ.lastAttempt);
  const showSolution = mode === 'learning' || Boolean(submittedResult) || hasPreviousAttempt;

  const evalIsCorrect =
    submittedResult?.isCorrect !== undefined
      ? submittedResult.isCorrect
      : currentQ.lastAttempt?.isCorrect;
  const displayAnswerText = submittedResult?.answerText ?? currentQ.answerText ?? '';
  const hasRealAnswer = Boolean(
    displayAnswerText && displayAnswerText !== 'Answer Not Available'
  );
  const displayCorrectKey =
    submittedResult?.correctOptionKey ?? currentQ.correctOptionKey ?? null;
  const displayExplanation =
    submittedResult?.explanationText ?? currentQ.explanationText ?? '';
  const displayFormula = submittedResult?.formulaUsed ?? currentQ.formulaUsed ?? currentQ.formula;
  const displayCode = submittedResult?.codeSnippet ?? currentQ.codeSnippet;
  const displaySampleAnswers =
    submittedResult?.sampleAnswers ?? currentQ.sampleAnswers ?? [];

  const isObjectiveMcq = currentQ.options && currentQ.options.length > 0;
  const isTrueFalse = currentQ.questionType === 'TRUE_FALSE' && !isObjectiveMcq;
  const isShortOrNumeric =
    !isObjectiveMcq &&
    !isTrueFalse &&
    ['NUMERICAL', 'FILL_IN_BLANK'].includes(currentQ.questionType);

  const handleSubmit = async () => {
    const val = draftAnswer.trim();
    if (!val && (isObjectiveMcq || isTrueFalse || isShortOrNumeric)) {
      setErrorMsg('Please select or enter an answer before submitting.');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const elapsedSec = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));
      const res = await placementApi.submitAnswer(
        currentQ.id,
        val || '(Marked for review / Self-checked)',
        mode === 'learning' ? 'LEARNING' : 'PRACTICE',
        elapsedSec
      );
      if (res.success) {
        setRevealedMap((prev) => ({ ...prev, [currentQ.id]: res.data }));
        if (onAnswered) onAnswered();
      } else {
        setErrorMsg(res.message || 'Submission failed.');
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Could not submit answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayTotal = totalCount && totalCount > 0 ? totalCount : startNumber - 1 + questions.length;

  return (
    <div className="w-full min-w-0 max-w-full space-y-4">
      {/* Top Toolbar: Mode Switch + Palette Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onModeChange('practice')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === 'practice'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Practice Mode (Answers Hidden)
          </button>
          <button
            type="button"
            onClick={() => onModeChange('learning')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === 'learning'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Learning Mode (Immediate Solutions)
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>
            Question {startNumber + currentIdx} of {displayTotal}
          </span>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={currentIdx >= questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Question Card */}
      <Card className="w-full min-w-0 max-w-full overflow-hidden p-5 sm:p-6 space-y-4">
        {/* Question Metadata Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary">Q{startNumber + currentIdx}</Badge>
            <Badge variant="indigo">{currentQ.uniqueCode}</Badge>
            <Badge variant="default">{currentQ.questionType.replace(/_/g, ' ')}</Badge>
            <Badge variant="primary">{currentQ.companyTag}</Badge>
          </div>
        </div>

        {/* Shared Passage / Directions if present */}
        {currentQ.sharedContext && (
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/50 bg-indigo-50/70 dark:bg-indigo-950/20 p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                Directions / Passage Context
              </span>
              <button
                type="button"
                onClick={() => setShowContext((p) => !p)}
                className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                {showContext ? 'Hide' : 'Show'}
              </button>
            </div>
            {showContext && (
              <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 max-h-60 overflow-y-auto pr-1">
                <PlacementMathText content={currentQ.sharedContext} />
              </div>
            )}
          </div>
        )}

        {/* Embedded Figures / Equations */}
        {currentQ.media && currentQ.media.length > 0 && (
          <div className="space-y-2 rounded-xl border border-sky-200 bg-sky-50/40 p-3">
            <p className="text-xs font-bold text-blue-800">
              Diagram / Equation Reference
            </p>
            <div className="flex flex-wrap gap-3">
              {currentQ.media.map((med, i) => (
                <img
                  key={i}
                  src={med.url}
                  alt="Question diagram"
                  className="max-h-72 rounded-lg border border-sky-200 bg-white p-1 shadow-xs"
                  loading="lazy"
                />
              ))}
            </div>
          </div>
        )}

        {/* Original Question Stem */}
        <div className="w-full min-w-0 max-w-full overflow-x-hidden text-slate-900 dark:text-white font-medium">
          <PlacementMathText content={currentQ.questionText} />
        </div>

        {/* Question Input Area by Original Type */}
        {isObjectiveMcq ? (
          <div className="space-y-2.5 pt-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Choose the best option:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {currentQ.options.map((opt) => {
                const chosen = draftAnswer.toUpperCase() === opt.optionKey.toUpperCase();
                const isTrueAns =
                  showSolution &&
                  displayCorrectKey &&
                  opt.optionKey.toUpperCase() === displayCorrectKey.toUpperCase();

                let cardCls =
                  'bg-white dark:bg-slate-900 border-sky-200 dark:border-slate-700 hover:border-blue-400 hover:bg-sky-50/70 text-slate-800 dark:text-slate-200';
                let badgeCls =
                  'bg-sky-100 dark:bg-slate-800 text-blue-800 dark:text-sky-300 border border-sky-200';
                if (showSolution && displayCorrectKey) {
                  if (isTrueAns) {
                    cardCls =
                      'bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                    badgeCls = 'bg-emerald-600 text-white keep-white border border-emerald-600';
                  } else if (chosen && !isTrueAns) {
                    cardCls =
                      'bg-rose-50 dark:bg-rose-950/30 border-2 border-rose-400 text-rose-800 dark:text-rose-200';
                    badgeCls = 'bg-rose-600 text-white keep-white border border-rose-600';
                  }
                } else if (chosen) {
                  cardCls =
                    'bg-blue-50 dark:bg-blue-950/40 border-2 border-blue-600 text-blue-950 dark:text-blue-200 font-semibold ring-2 ring-blue-500/20';
                  badgeCls = 'bg-blue-600 text-white keep-white border border-blue-600';
                }

                return (
                  <button
                    key={opt.optionKey}
                    type="button"
                    onClick={() => {
                      if (!showSolution || !submittedResult) {
                        setDraftAnswer(opt.optionKey);
                      }
                    }}
                    className={`w-full min-w-0 flex items-center gap-3 p-3.5 rounded-xl border text-left text-sm transition cursor-pointer ${cardCls}`}
                  >
                    <span className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center flex-shrink-0 transition ${badgeCls}`}>
                      {opt.optionKey}
                    </span>
                    <span className="flex-1 min-w-0 leading-relaxed break-words">{opt.optionText}</span>
                    {!showSolution && chosen && (
                      <span className="px-2 py-0.5 rounded bg-blue-600 text-white keep-white text-[10px] font-bold uppercase flex-shrink-0">
                        Selected
                      </span>
                    )}
                    {showSolution && isTrueAns && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : isTrueFalse ? (
          <div className="flex gap-3">
            {['True', 'False'].map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => setDraftAnswer(choice)}
                className={`px-5 py-2.5 rounded-xl border text-sm font-bold transition cursor-pointer ${
                  draftAnswer.toLowerCase() === choice.toLowerCase()
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-sky-200 text-slate-700 hover:border-blue-400'
                }`}
              >
                {choice}
              </button>
            ))}
          </div>
        ) : isShortOrNumeric ? (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400">
              Your {currentQ.questionType === 'NUMERICAL' ? 'Numerical Value' : 'Exact Answer'}:
            </label>
            <input
              type="text"
              value={draftAnswer}
              onChange={(e) => setDraftAnswer(e.target.value)}
              placeholder="Enter exact value or word from your calculation..."
              className="w-full rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400">
              Draft / Self-Practice Notes or Approach ({currentQ.questionType.replace(/_/g, ' ')}):
            </label>
            <textarea
              rows={3}
              value={draftAnswer}
              onChange={(e) => setDraftAnswer(e.target.value)}
              placeholder="Outline your approach or solution before comparing with the official reference answer..."
              className="w-full rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
            {errorMsg}
          </p>
        )}

        {/* Submit / Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting
                ? 'Checking...'
                : mode === 'practice' && !submittedResult
                  ? 'Submit Answer'
                  : 'Record Practice'}
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            >
              Previous
            </Button>
            <Button
              variant="primary"
              disabled={currentIdx >= questions.length - 1}
              onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
            >
              Next Question
            </Button>
          </div>
        </div>

        {/* Verified Answer & Solution Reveal Panel */}
        {showSolution && (hasRealAnswer || displayExplanation || displayFormula || displayCode || displaySampleAnswers.length > 0 || submittedResult || hasPreviousAttempt) && (
          <div className="mt-4 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {evalIsCorrect === true && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-600 text-white">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                  </span>
                )}
                {evalIsCorrect === false && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-rose-600 text-white">
                    <XCircle className="w-3.5 h-3.5" /> Incorrect
                  </span>
                )}
                {hasRealAnswer ? (
                  <>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Answer:
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {displayCorrectKey ? `Option ${displayCorrectKey} — ` : ''}
                      {displayAnswerText}
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Response recorded for self-practice
                  </span>
                )}
              </div>
            </div>

            {displayFormula && (
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 text-xs">
                <strong className="text-blue-700">Formula:</strong>{' '}
                <PlacementMathText content={displayFormula} className="inline" />
              </div>
            )}

            {displayExplanation && (
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-slate-700 space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Step-by-Step Solution
                </div>
                <PlacementMathText content={displayExplanation} />
              </div>
            )}

            {displaySampleAnswers.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Sample Answers
                </div>
                {displaySampleAnswers.map((sa: string, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-white border border-sky-200 text-xs">
                    <PlacementMathText content={sa} />
                  </div>
                ))}
              </div>
            )}

            {displayCode && (
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1">
                  <Code2 className="w-3.5 h-3.5" /> Reference Code Solution
                </div>
                <PlacementMathText content={`\`\`\`cpp\n${displayCode}\n\`\`\``} />
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Quick Number Navigator Strip */}
      {questions.length > 1 && (
        <Card className="w-full min-w-0 max-w-full overflow-hidden p-3.5">
          <p className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
            Ordered Question Navigator (Q{startNumber}–Q{startNumber + questions.length - 1} of {displayTotal})
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {questions.map((q, idx) => {
              const rev = revealedMap[q.id];
              const isCurr = idx === currentIdx;
              const isRight = rev?.isCorrect === true || q.lastAttempt?.isCorrect === true;
              const isWrong = rev?.isCorrect === false || q.lastAttempt?.isCorrect === false;
              let btnCls = 'bg-sky-50 text-slate-700 border-sky-200 hover:bg-sky-100';
              if (isCurr) btnCls = 'bg-blue-600 text-white keep-white border-blue-600 font-bold';
              else if (isRight) btnCls = 'bg-emerald-100 text-emerald-800 border-emerald-300';
              else if (isWrong) btnCls = 'bg-rose-100 text-rose-800 border-rose-300';
              else if (q.attempted || rev) btnCls = 'bg-indigo-100 text-indigo-800 border-indigo-300';

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`min-w-[2.25rem] px-1.5 h-8 rounded-lg border text-xs transition cursor-pointer ${btnCls}`}
                  title={`Q${startNumber + idx} · ${q.uniqueCode}`}
                >
                  {startNumber + idx}
                </button>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
