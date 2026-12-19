import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  RotateCcw,
  Check,
  Award,
} from 'lucide-react';
import { MasteryPracticeQuestion } from '../../data/aptitude';
import { FormattedMath } from '../common/FormattedMath';

interface ChooseBestOptionQuizProps {
  questions: MasteryPracticeQuestion[];
  title?: string;
  hideTopicBadge?: boolean;
}

export const ChooseBestOptionQuiz: React.FC<ChooseBestOptionQuizProps> = ({
  questions,
  hideTopicBadge = false,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [checkedIds, setCheckedIds] = useState<Record<number, boolean>>({});
  const [isAllSubmitted, setIsAllSubmitted] = useState(false);

  // Reset state cleanly if question list changes (e.g. switching chapters/modes)
  const resetKey = questions.map((q) => q.id).join(',');
  useEffect(() => {
    setSelectedAnswers({});
    setCheckedIds({});
    setIsAllSubmitted(false);
  }, [resetKey]);

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalCount = questions.length;

  let scoreCount = 0;
  questions.forEach((q) => {
    if (selectedAnswers[q.id] === q.correctAnswer) {
      scoreCount += 1;
    }
  });

  const handleSelectOption = (qId: number, optIdx: number) => {
    if (isAllSubmitted || checkedIds[qId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleCheckSingle = (qId: number) => {
    if (selectedAnswers[qId] === undefined) return;
    setCheckedIds((prev) => ({ ...prev, [qId]: true }));
  };

  const handleSubmitAll = () => {
    const allChecked: Record<number, boolean> = {};
    questions.forEach((q) => {
      allChecked[q.id] = true;
    });
    setCheckedIds(allChecked);
    setIsAllSubmitted(true);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setCheckedIds({});
    setIsAllSubmitted(false);
  };

  if (questions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5 min-w-0">
      {/* Progress & Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-sky-50/80 border border-sky-200">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700">
          <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white keep-white text-xs font-bold">
            {answeredCount} / {totalCount} Answered
          </span>
          <span className="text-slate-600 text-xs sm:text-sm">
            Click an option button below each question, then check or submit all answers.
          </span>
        </div>

        {isAllSubmitted && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs sm:text-sm font-black">
            <Award className="w-4 h-4 text-emerald-700" />
            <span>
              Score: {scoreCount} / {totalCount} (
              {totalCount > 0 ? Math.round((scoreCount / totalCount) * 100) : 0}%)
            </span>
          </div>
        )}
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {questions.map((q, idx) => {
          const userPick = selectedAnswers[q.id];
          const isRevealed = isAllSubmitted || Boolean(checkedIds[q.id]);
          const isCorrect = isRevealed && userPick === q.correctAnswer;
          const isWrong = isRevealed && userPick !== undefined && userPick !== q.correctAnswer;
          const correctLetter = String.fromCharCode(65 + q.correctAnswer);
          const correctText = q.options[q.correctAnswer] || '';

          return (
            <div
              key={q.id}
              className={`p-5 sm:p-6 rounded-2xl border transition-all min-w-0 space-y-4 ${
                isRevealed
                  ? isCorrect
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : isWrong
                    ? 'bg-rose-50/50 border-rose-300'
                    : 'bg-slate-50 border-slate-300'
                  : 'bg-white border-sky-200/90 hover:border-blue-300 shadow-2xs'
              }`}
            >
              {/* Question Top Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white keep-white text-xs font-black">
                    Q{idx + 1}
                  </span>
                  {!hideTopicBadge && q.topicTag && (
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-sky-100 text-sky-800 border border-sky-200/80">
                      {q.topicTag}
                    </span>
                  )}
                </div>

                {isRevealed ? (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                      isCorrect
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : isWrong
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Correct</span>
                      </>
                    ) : isWrong ? (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-rose-700" />
                        <span>Incorrect</span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="w-3.5 h-3.5 text-slate-600" />
                        <span>Skipped</span>
                      </>
                    )}
                  </span>
                ) : userPick !== undefined ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <Check className="w-3 h-3" />
                    Option {String.fromCharCode(65 + userPick)} Selected
                  </span>
                ) : null}
              </div>

              {/* Question Text */}
              <p className="text-[15px] sm:text-base font-bold text-slate-900 leading-[1.8] [word-spacing:0.03em] break-words">
                <FormattedMath text={q.question} />
              </p>

              {/* Option Prompt & 4 Clickable Buttons */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Choose the best option:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, optIdx) => {
                    const letter = String.fromCharCode(65 + optIdx);
                    const isChosen = userPick === optIdx;
                    const isTheCorrectOne = optIdx === q.correctAnswer;

                    let cardCls =
                      'bg-white border-sky-200 text-slate-800 hover:bg-sky-50 hover:border-blue-400 cursor-pointer shadow-2xs';
                    let badgeCls = 'bg-sky-100 text-sky-900 border border-sky-200';

                    if (isRevealed) {
                      if (isTheCorrectOne) {
                        cardCls =
                          'bg-emerald-50 border-2 border-emerald-500 text-emerald-950 font-bold cursor-default';
                        badgeCls = 'bg-emerald-600 text-white keep-white border border-emerald-600';
                      } else if (isChosen) {
                        cardCls =
                          'bg-rose-50 border-2 border-rose-400 text-rose-900 cursor-default';
                        badgeCls = 'bg-rose-600 text-white keep-white border border-rose-600';
                      } else {
                        cardCls =
                          'bg-slate-50/70 border-slate-200 text-slate-500 cursor-default';
                        badgeCls = 'bg-slate-200 text-slate-600 border border-slate-300';
                      }
                    } else if (isChosen) {
                      cardCls =
                        'bg-blue-50 border-2 border-blue-600 text-blue-950 font-semibold ring-2 ring-blue-500/20 cursor-pointer';
                      badgeCls = 'bg-blue-600 text-white keep-white border border-blue-600';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isRevealed}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border text-xs sm:text-sm text-left transition-all min-w-0 ${cardCls}`}
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 transition ${badgeCls}`}
                          >
                            {letter}
                          </span>
                          <span className="leading-[1.65] [word-spacing:0.03em] break-words min-w-0 pt-0.5">
                            <FormattedMath text={opt} />
                          </span>
                        </div>

                        {isRevealed && isTheCorrectOne && (
                          <span className="px-2 py-0.5 rounded bg-emerald-600 text-white keep-white text-[10px] font-bold uppercase flex-shrink-0">
                            Correct
                          </span>
                        )}
                        {isRevealed && isChosen && !isTheCorrectOne && (
                          <span className="px-2 py-0.5 rounded bg-rose-600 text-white keep-white text-[10px] font-bold uppercase flex-shrink-0">
                            Wrong
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Per-Question Check Answer Button (before reveal) */}
              {!isRevealed && (
                <div className="flex items-center justify-end pt-1">
                  <button
                    type="button"
                    disabled={userPick === undefined}
                    onClick={() => handleCheckSingle(q.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      userPick !== undefined
                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white keep-white shadow-xs cursor-pointer'
                        : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {userPick !== undefined ? 'Check Answer' : 'Select an option above'}
                    </span>
                  </button>
                </div>
              )}

              {/* Answer & Explanation Box (after check / submit) */}
              {isRevealed && (
                <div
                  className={`p-4 rounded-xl text-xs sm:text-sm space-y-2 border ${
                    isCorrect
                      ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
                      : 'bg-amber-50/90 border-amber-300 text-slate-900'
                  }`}
                >
                  <div className="font-bold flex flex-wrap items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>
                      Answer: ({correctLetter}) <FormattedMath text={correctText} />
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-slate-700">
                    <HelpCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="leading-[1.8] [word-spacing:0.03em] break-words">
                      <span className="font-bold text-slate-900">Explanation: </span>
                      <FormattedMath text={q.explanation} />
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Submit / Reset Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sky-100">
        {!isAllSubmitted ? (
          <button
            type="button"
            onClick={handleSubmitAll}
            disabled={answeredCount === 0}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white keep-white font-bold text-xs sm:text-sm shadow-sm transition flex items-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              Submit All &amp; View Answers ({answeredCount}/{totalCount} answered)
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-3 rounded-2xl bg-sky-700 hover:bg-sky-800 text-white keep-white font-bold text-xs sm:text-sm shadow-sm transition flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset &amp; Practice Again</span>
          </button>
        )}

        {answeredCount > 0 && !isAllSubmitted && (
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
          >
            Clear Selections
          </button>
        )}
      </div>
    </div>
  );
};
