import React, { useState, useEffect, useRef } from 'react';
import { BankQuestion } from '../../data/aptitude';
import {
  Timer,
  CheckCircle2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  RotateCcw,
  Send,
  HelpCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { AptitudeResultAnalysis } from './AptitudeResultAnalysis';
import { FormattedMath } from '../common/FormattedMath';

interface AptitudeMockExamProps {
  testTitle: string;
  categoryKey: string;
  topicId?: string;
  questions: BankQuestion[];
  durationMinutes?: number;
  positiveMarks?: number;
  negativeMarks?: number;
  onExit?: () => void;
}

export const AptitudeMockExam: React.FC<AptitudeMockExamProps> = ({
  testTitle,
  categoryKey,
  topicId,
  questions,
  durationMinutes = 25,
  positiveMarks = 1.0,
  negativeMarks = 0.25,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [visitedQuestions, setVisitedQuestions] = useState<Record<string, boolean>>({
    [questions[0]?.id || '']: true,
  });
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(durationMinutes * 60);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [startTime] = useState<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer countdown
  useEffect(() => {
    if (isSubmitted) return;

    timerRef.current = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSubmitted]);

  // Track visited questions
  useEffect(() => {
    const qId = questions[currentIndex]?.id;
    if (qId && !visitedQuestions[qId]) {
      setVisitedQuestions((prev) => ({ ...prev, [qId]: true }));
    }
  }, [currentIndex, questions]);

  const currentQ = questions[currentIndex];

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionId,
    }));
  };

  const handleClearResponse = () => {
    if (!currentQ) return;
    setSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[currentQ.id];
      return copy;
    });
  };

  const handleToggleReview = () => {
    if (!currentQ) return;
    setMarkedForReview((prev) => ({
      ...prev,
      [currentQ.id]: !prev[currentQ.id],
    }));
  };

  const handleFinalSubmit = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsSubmitted(true);
    setShowSubmitModal(false);
  };

  // Format seconds into MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Summary counts
  const answeredCount = Object.keys(selectedAnswers).length;
  const reviewCount = Object.values(markedForReview).filter(Boolean).length;
  const unansweredCount = questions.length - answeredCount;

  if (isSubmitted) {
    const timeSpentSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
    return (
      <AptitudeResultAnalysis
        testTitle={testTitle}
        categoryKey={categoryKey}
        topicId={topicId}
        questions={questions}
        selectedAnswers={selectedAnswers}
        timeSpentSeconds={timeSpentSeconds}
        positiveMarks={positiveMarks}
        negativeMarks={negativeMarks}
        onRetake={() => {
          setSelectedAnswers({});
          setMarkedForReview({});
          setVisitedQuestions({ [questions[0]?.id || '']: true });
          setTimeLeftSeconds(durationMinutes * 60);
          setCurrentIndex(0);
          setIsSubmitted(false);
        }}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* EXAM TOP HEADER */}
      <header className="px-6 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between flex-shrink-0">
        {/* HEADER LEFT */}
        <div className="flex items-center space-x-3 min-w-0">
          {onExit && (
            <button
              onClick={onExit}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition flex items-center space-x-1 flex-shrink-0"
              title="Exit mock test"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>
          )}
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs flex-shrink-0">
            {currentIndex + 1}
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white tracking-wide truncate">{testTitle}</h2>
            <p className="text-[11px] text-slate-400">
              Question {currentIndex + 1} of {questions.length} • Answered {answeredCount}/{questions.length} • Marks: +{positiveMarks} / -{negativeMarks}
            </p>
          </div>
        </div>

        {/* TIMER & CONTROLS */}
        <div className="flex items-center space-x-4">
          <div
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all ${
              timeLeftSeconds < 300
                ? 'bg-rose-500/10 border-rose-500/40 text-rose-400 animate-pulse'
                : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>Time Left: {formatTime(timeLeftSeconds)}</span>
          </div>

          <button
            onClick={() => {
              if (unansweredCount === 0) {
                handleFinalSubmit();
              } else {
                setShowSubmitModal(true);
              }
            }}
            className="px-4 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white keep-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 transition flex items-center space-x-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{unansweredCount === 0 ? 'Finish & View Answers' : 'Submit Test'}</span>
          </button>
        </div>
      </header>

      {/* MAIN TWO-COLUMN BODY */}
      <div className="flex-1 flex overflow-hidden min-w-0">
        {/* LEFT / CENTER: QUESTION WORKSPACE */}
        <div className="flex-1 flex flex-col p-4 sm:p-6 overflow-y-auto overflow-x-hidden min-w-0">
          {currentQ && (
            <div className="max-w-4xl w-full min-w-0 mx-auto space-y-6">
              {/* Question metadata chips */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
                    {currentQ.modeTag || currentQ.difficulty}
                  </span>
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {currentQ.topicTag || currentQ.questionType}
                  </span>
                  {currentQ.unitId && (
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20">
                      {currentQ.unitId.toUpperCase().replace('-', ' ')}
                    </span>
                  )}
                </div>

                <button
                  onClick={handleToggleReview}
                  className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition ${
                    markedForReview[currentQ.id]
                      ? 'bg-purple-600 border-purple-500 text-white keep-white'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{markedForReview[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}</span>
                </button>
              </div>

              {/* Question Statement */}
              <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-inner min-w-0">
                <div className="text-[15px] sm:text-base font-medium text-slate-100 leading-[1.85] [word-spacing:0.03em] whitespace-pre-line break-words">
                  <FormattedMath text={currentQ.statement} />
                </div>
              </div>

              {/* Options List */}
              <div className="space-y-3.5">
                {currentQ.options.map((opt) => {
                  const isSelected = selectedAnswers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full p-4 rounded-xl border text-left transition flex items-start space-x-3.5 min-w-0 ${
                        isSelected
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                          : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-800/60 hover:border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 transition mt-0.5 ${
                          isSelected
                            ? 'bg-indigo-600 text-white keep-white'
                            : 'bg-slate-800 border border-slate-700 text-slate-400'
                        }`}
                      >
                        {opt.id}
                      </div>
                      <span className="text-sm sm:text-[15px] font-medium leading-[1.7] [word-spacing:0.03em] break-words min-w-0">
                        <FormattedMath text={opt.text} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* All Questions Answered Completion Callout */}
              {unansweredCount === 0 && (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                    <span>All {questions.length} questions answered! Submit now to view answers and step-by-step explanations.</span>
                  </div>
                  <button
                    onClick={handleFinalSubmit}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white keep-white text-xs font-bold shadow-sm transition flex items-center justify-center space-x-1.5 flex-shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>View Answers &amp; Explanations</span>
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-between border-t border-slate-800">
                <button
                  onClick={handleClearResponse}
                  disabled={!selectedAnswers[currentQ.id]}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 disabled:hover:bg-transparent transition flex items-center space-x-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Response</span>
                </button>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                    disabled={currentIndex === 0}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 disabled:opacity-40 transition flex items-center space-x-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  {currentIndex < questions.length - 1 ? (
                    <button
                      onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white keep-white shadow-md shadow-indigo-600/20 transition flex items-center space-x-1"
                    >
                      <span>Next Question</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (unansweredCount === 0) {
                          handleFinalSubmit();
                        } else {
                          setShowSubmitModal(true);
                        }
                      }}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white keep-white shadow-md shadow-emerald-600/20 transition flex items-center space-x-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Finish &amp; View Answers</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDEBAR: QUESTION PALETTE */}
        <aside className="w-80 border-l border-slate-800 bg-slate-900/60 p-5 flex flex-col justify-between hidden lg:flex">
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Question Palette
              </h3>

              {/* Status Legend */}
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 mb-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-emerald-500/80" />
                  <span>Answered ({answeredCount})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-purple-500/80" />
                  <span>Review ({reviewCount})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-slate-700" />
                  <span>Visited ({Object.keys(visitedQuestions).length})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3.5 h-3.5 rounded bg-slate-900 border border-slate-800" />
                  <span>Unanswered ({unansweredCount})</span>
                </div>
              </div>

              {/* Numbers Grid */}
              <div className="grid grid-cols-5 gap-2 max-h-72 overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(selectedAnswers[q.id]);
                  const isReview = Boolean(markedForReview[q.id]);
                  const isCurrent = idx === currentIndex;
                  const isVisited = Boolean(visitedQuestions[q.id]);

                  let btnStyle = 'bg-slate-800 text-slate-400 border-slate-700';

                  if (isAnswered && isReview) {
                    btnStyle = 'bg-purple-600 text-white keep-white border-emerald-400 ring-2 ring-emerald-400/40';
                  } else if (isAnswered) {
                    btnStyle = 'bg-emerald-600 text-white keep-white border-emerald-500 shadow-sm shadow-emerald-500/30';
                  } else if (isReview) {
                    btnStyle = 'bg-purple-600 text-white keep-white border-purple-500';
                  } else if (isVisited) {
                    btnStyle = 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/40';
                  }

                  if (isCurrent) {
                    btnStyle += ' ring-2 ring-indigo-400 scale-105';
                  }

                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-8 rounded-lg text-xs font-bold border transition flex items-center justify-center ${btnStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section metrics */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Total Questions</span>
                <span className="font-bold text-white">{questions.length}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Attempted</span>
                <span className="font-bold text-emerald-400">{answeredCount}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Remaining</span>
                <span className="font-bold text-amber-400">{unansweredCount}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => setShowSubmitModal(true)}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/20 transition flex items-center justify-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Final Submit</span>
            </button>
          </div>
        </aside>
      </div>

      {/* CONFIRM SUBMISSION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center space-x-3 text-amber-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-white">Ready to Submit?</h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Once submitted, your answers will be locked and an in-depth analytical report will be generated.
            </p>

            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
              <div>
                <span className="text-[10px] text-slate-500 uppercase">Answered</span>
                <p className="text-base font-bold text-emerald-400">{answeredCount}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase">Review</span>
                <p className="text-base font-bold text-purple-400">{reviewCount}</p>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase">Unanswered</span>
                <p className="text-base font-bold text-rose-400">{unansweredCount}</p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
              >
                Continue Test
              </button>
              <button
                onClick={handleFinalSubmit}
                className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 hover:from-emerald-500 hover:to-teal-500 transition"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
