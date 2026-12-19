import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../ui';
import { placementApi, PlacementQuestionItem } from '../../services/placementApi';
import { PlacementMathText } from './PlacementMathText';
import { Clock, CheckCircle2, XCircle, PlayCircle, RotateCcw, Award } from 'lucide-react';

interface PlacementAssessmentRunnerProps {
  subjects: Array<{ id: string; name: string; topics: Array<{ id: string; name: string; totalQuestions: number }> }>;
  companies: Array<{ name: string; count: number }>;
  onTestSubmitted?: () => void;
}

export const PlacementAssessmentRunner: React.FC<PlacementAssessmentRunnerProps> = ({
  subjects,
  companies,
  onTestSubmitted,
}) => {
  const [mode, setMode] = useState<'TOPIC_TEST' | 'FULL_ASSESSMENT'>('TOPIC_TEST');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [selectedCompany, setSelectedCompany] = useState<string>('ALL');
  const [questionCount, setQuestionCount] = useState<number>(20);

  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeTest, setActiveTest] = useState<{
    title: string;
    mode: 'TOPIC_TEST' | 'FULL_ASSESSMENT';
    durationMinutes: number;
    questions: PlacementQuestionItem[];
  } | null>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currIdx, setCurrIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startTimestamp, setStartTimestamp] = useState(Date.now());
  const [gradedResult, setGradedResult] = useState<any | null>(null);

  const activeSubjectObj = subjects.find((s) => s.id === selectedSubject);

  useEffect(() => {
    if (!activeTest || gradedResult || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activeTest, gradedResult, secondsLeft]);

  const handleStart = async () => {
    setError(null);
    setStarting(true);
    try {
      const res = await placementApi.startTest({
        mode,
        subjectId: selectedSubject || undefined,
        topicId: mode === 'TOPIC_TEST' && selectedTopic ? selectedTopic : undefined,
        companyTag: selectedCompany,
        count: questionCount,
      });
      if (res.success) {
        setActiveTest(res.data);
        setAnswers({});
        setCurrIdx(0);
        setGradedResult(null);
        setSecondsLeft((res.data.durationMinutes || 20) * 60);
        setStartTimestamp(Date.now());
      } else {
        setError(res.message || 'Could not start assessment');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'No evaluable questions match the selected test filters.');
    } finally {
      setStarting(false);
    }
  };

  const handleSubmit = async () => {
    if (!activeTest || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const elapsed = Math.max(1, Math.round((Date.now() - startTimestamp) / 1000));
      const res = await placementApi.submitTest({
        title: activeTest.title,
        mode: activeTest.mode,
        subjectId: selectedSubject || undefined,
        topicId: selectedTopic || undefined,
        answers,
        questionIds: activeTest.questions.map((q) => q.id),
        timeTakenSeconds: elapsed,
      });
      if (res.success) {
        setGradedResult(res.data);
        if (onTestSubmitted) onTestSubmitted();
      } else {
        setError(res.message || 'Submission failed');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit placement assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (gradedResult) {
    const { result, breakdown } = gradedResult;
    return (
      <div className="space-y-4">
        <Card className="p-6 bg-gradient-to-r from-emerald-50 to-sky-50 border-emerald-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold uppercase">
                <Award className="w-4 h-4" /> Test Completed
              </div>
              <h3 className="text-xl font-bold text-slate-900">{result.title}</h3>
              <p className="text-xs text-slate-600">
                Attempted {result.attemptedQuestions}/{result.totalQuestions} · Correct:{' '}
                <strong className="text-emerald-700">{result.correctAnswers}</strong> · Incorrect:{' '}
                <strong className="text-rose-600">{result.incorrectAnswers}</strong> · Time: {Math.round(result.timeTakenSeconds / 60)}m {result.timeTakenSeconds % 60}s
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center px-5 py-2.5 rounded-2xl bg-white border border-emerald-200 shadow-xs">
                <div className="text-2xl font-black text-emerald-700">{result.scorePercentage}%</div>
                <div className="text-[11px] font-semibold text-slate-500">Score</div>
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  setActiveTest(null);
                  setGradedResult(null);
                }}
              >
                <RotateCcw className="w-4 h-4 mr-1" /> New Test
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          {(breakdown || []).map((item: any, idx: number) => (
            <Card key={item.questionId} className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="default">Q{idx + 1} · {item.uniqueCode}</Badge>
                  <span className="text-xs font-semibold text-slate-500">
                    {item.topicName}
                  </span>
                </div>
                {item.isCorrect === true ? (
                  <Badge variant="success">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Correct
                  </Badge>
                ) : item.isCorrect === false ? (
                  <Badge variant="danger">
                    <XCircle className="w-3 h-3 mr-1" /> Incorrect
                  </Badge>
                ) : (
                  <Badge variant="warning">Skipped</Badge>
                )}
              </div>
              <PlacementMathText content={item.questionText} />
              <div className="text-xs flex flex-wrap gap-4 pt-1">
                <span>
                  Your Answer: <strong>{item.selectedAnswer || 'Not Attempted'}</strong>
                </span>
                <span className="text-emerald-700">
                  Correct Key:{' '}
                  <strong>
                    {item.correctOptionKey ? `${item.correctOptionKey} — ` : ''}
                    <PlacementMathText content={item.answerText || ''} inline />
                  </strong>
                </span>
              </div>
              {item.explanationText && (
                <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100 text-xs">
                  <PlacementMathText content={item.explanationText} />
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (activeTest) {
    const q = activeTest.questions[currIdx];
    const answeredCount = Object.values(answers).filter((v) => v && v.trim()).length;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-sky-200 rounded-2xl p-4 shadow-2xs">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{activeTest.title}</h3>
            <p className="text-xs text-slate-500">
              Answered {answeredCount} of {activeTest.questions.length} · All answers locked until submission
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1.5 rounded-xl font-mono text-sm font-bold flex items-center gap-1.5 ${secondsLeft < 120 ? 'bg-rose-100 text-rose-700' : 'bg-sky-100 text-blue-800'}`}>
              <Clock className="w-4 h-4" />
              {formatTimer(secondsLeft)}
            </div>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Grading...' : 'Submit Assessment'}
            </Button>
          </div>
        </div>

        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-sky-100 pb-2 text-xs text-slate-500">
            <span className="font-bold text-blue-700">
              Question {currIdx + 1} of {activeTest.questions.length} ({q.uniqueCode})
            </span>
            <span>
              {q.topicName || q.companyTag}
            </span>
          </div>

          {q.sharedContext && (
            <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs max-h-48 overflow-y-auto">
              <PlacementMathText content={q.sharedContext} />
            </div>
          )}

          <PlacementMathText content={q.questionText} />

          {q.options && q.options.length > 0 ? (
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Choose the best option:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const picked = answers[q.id] === opt.optionKey;
                  return (
                    <button
                      key={opt.optionKey}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.optionKey }))}
                      className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border text-left text-sm transition cursor-pointer min-w-0 ${
                        picked
                          ? 'bg-blue-50 border-2 border-blue-600 text-blue-950 font-semibold ring-2 ring-blue-500/20'
                          : 'bg-white border-sky-200 hover:border-blue-400 hover:bg-sky-50/70'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span
                          className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center flex-shrink-0 ${
                            picked ? 'bg-blue-600 text-white keep-white' : 'bg-sky-100 text-blue-800'
                          }`}
                        >
                          {opt.optionKey}
                        </span>
                        <span className="break-words min-w-0 pt-0.5 leading-relaxed">
                          <PlacementMathText content={opt.optionText} inline />
                        </span>
                      </div>
                      {picked && (
                        <span className="px-2 py-0.5 rounded bg-blue-600 text-white keep-white text-[10px] font-bold uppercase flex-shrink-0">
                          Selected
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <input
              type="text"
              value={answers[q.id] || ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
              placeholder="Type your exact answer..."
              className="w-full rounded-xl border border-sky-200 px-3.5 py-2.5 text-sm"
            />
          )}

          <div className="flex items-center justify-between pt-2">
            <Button variant="secondary" disabled={currIdx === 0} onClick={() => setCurrIdx((i) => i - 1)}>
              Previous
            </Button>
            <Button
              variant="primary"
              disabled={currIdx >= activeTest.questions.length - 1}
              onClick={() => setCurrIdx((i) => i + 1)}
            >
              Next
            </Button>
          </div>
        </Card>

        <Card className="p-3 flex flex-wrap gap-1.5">
          {activeTest.questions.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrIdx(idx)}
              className={`w-8 h-8 rounded-lg text-xs font-semibold border cursor-pointer ${
                idx === currIdx
                  ? 'bg-blue-600 text-white border-blue-600'
                  : answers[item.id]
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-sky-50 text-slate-700 border-sky-200'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </Card>
      </div>
    );
  }

  return (
    <Card className="p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Topic-wise Tests & Full Placement Assessment
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Build timed tests from placement questions. Answers remain locked until test submission.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setMode('TOPIC_TEST')}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            mode === 'TOPIC_TEST' ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20' : 'border-sky-200 bg-white hover:border-blue-300'
          }`}
        >
          <div className="text-sm font-bold text-slate-900">Topic-wise Test</div>
          <div className="text-xs text-slate-500 mt-1">
            Focus on a specific Subject or Topic (e.g. Time &amp; Work, Syllogisms, Reading Comprehension).
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setMode('FULL_ASSESSMENT');
            setSelectedTopic('');
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            mode === 'FULL_ASSESSMENT' ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20' : 'border-sky-200 bg-white hover:border-indigo-300'
          }`}
        >
          <div className="text-sm font-bold text-slate-900">Full Aptitude Assessment</div>
          <div className="text-xs text-slate-500 mt-1">
            Timed mock placement paper across verified Quantitative, Reasoning, Verbal & Company questions.
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Subject</label>
          <select
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setSelectedTopic('');
            }}
            className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs bg-white"
          >
            <option value="">All Extracted Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {mode === 'TOPIC_TEST' && (
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Topic</label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs bg-white"
            >
              <option value="">All Topics</option>
              {(activeSubjectObj ? activeSubjectObj.topics : subjects.flatMap((s) => s.topics)).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.totalQuestions})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Company Paper Filter</label>
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs bg-white"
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
          <label className="block text-xs font-bold text-slate-600 mb-1">Questions Count</label>
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full rounded-xl border border-sky-200 px-3 py-2 text-xs bg-white"
          >
            <option value={10}>10 Questions (~12 mins)</option>
            <option value={20}>20 Questions (~24 mins)</option>
            <option value={30}>30 Questions (~36 mins)</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <Button onClick={handleStart} disabled={starting} className="gap-2">
        <PlayCircle className="w-4 h-4" />
        {starting ? 'Preparing Assessment...' : 'Start Timed Assessment'}
      </Button>
    </Card>
  );
};
