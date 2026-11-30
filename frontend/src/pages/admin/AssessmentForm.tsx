import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { Question, Batch, AptitudeQuestion, AssessmentType } from '../../types';
import { Plus, Trash2, Save, ArrowLeft, ShieldAlert, CheckSquare, Brain, Code2, Sparkles, Layers } from 'lucide-react';

export const AssessmentForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('1. Section instructions apply.\n2. Do NOT switch tabs or exit fullscreen.\n3. External copy-pasting is strictly prohibited.');
  const [type, setType] = useState<AssessmentType>('COMBINED');
  const [duration, setDuration] = useState(60);
  const [passingMarks, setPassingMarks] = useState(40);
  const [allowedLanguages, setAllowedLanguages] = useState('python,java,c,cpp');
  const [isPublished, setIsPublished] = useState(true);

  // Negative marking configuration
  const [negativeMarking, setNegativeMarking] = useState(false);
  const [defaultNegativeMarks, setDefaultNegativeMarks] = useState(0.25);

  // Anti-cheating proctoring flags
  const [disableCopyPaste, setDisableCopyPaste] = useState(true);
  const [enforceFullscreen, setEnforceFullscreen] = useState(true);
  const [trackTabSwitches, setTrackTabSwitches] = useState(true);

  // Available pools
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [availableAptitudeQuestions, setAvailableAptitudeQuestions] = useState<AptitudeQuestion[]>([]);
  const [availableBatches, setAvailableBatches] = useState<Batch[]>([]);

  // Selected coding questions: array of { questionId, order, marks }
  const [selectedQuestions, setSelectedQuestions] = useState<any[]>([]);
  // Selected aptitude questions: array of { questionId, order, marks, negativeMarks, section }
  const [selectedAptitudeQuestions, setSelectedAptitudeQuestions] = useState<any[]>([]);
  // Selected batch IDs
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPrerequisites = async () => {
      try {
        const [qRes, bRes, aptRes] = await Promise.all([
          api.get('/questions?limit=100'),
          api.get('/batches'),
          api.get('/aptitude/questions'),
        ]);

        if (qRes.data.success) setAvailableQuestions(qRes.data.data.questions);
        if (bRes.data.success) setAvailableBatches(bRes.data.data);
        if (aptRes.data.success) setAvailableAptitudeQuestions(aptRes.data.data.questions || aptRes.data.data);

        if (isEditing) {
          const assRes = await api.get(`/assessments/${id}`);
          if (assRes.data.success) {
            const ass = assRes.data.data;
            setTitle(ass.title);
            setDescription(ass.description);
            setInstructions(ass.instructions || '');
            setType(ass.type || (ass.aptitudeQuestions?.length ? 'COMBINED' : 'CODING'));
            setDuration(ass.duration);
            setPassingMarks(ass.passingMarks);
            setAllowedLanguages(ass.allowedLanguages || 'python,java,c,cpp');
            setIsPublished(ass.isPublished);
            setNegativeMarking(Boolean(ass.negativeMarking));
            setDefaultNegativeMarks(ass.defaultNegativeMarks || 0.25);
            setDisableCopyPaste(ass.disableCopyPaste);
            setEnforceFullscreen(ass.enforceFullscreen);
            setTrackTabSwitches(ass.trackTabSwitches);

            if (ass.questions) {
              setSelectedQuestions(
                ass.questions.map((aq: any) => ({
                  questionId: aq.questionId,
                  order: aq.order,
                  marks: aq.marks,
                }))
              );
            }

            if (ass.aptitudeQuestions) {
              setSelectedAptitudeQuestions(
                ass.aptitudeQuestions.map((item: any) => ({
                  questionId: item.questionId,
                  order: item.order,
                  marks: item.marks,
                  negativeMarks: item.negativeMarks,
                  section: item.section || 'General',
                }))
              );
            }

            if (ass.assignments) {
              const bIds = ass.assignments
                .map((a: any) => a.batchId)
                .filter(Boolean);
              setSelectedBatchIds(bIds);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load assessment data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadPrerequisites();
  }, [id, isEditing]);

  const addQuestionToAssessment = (questionId: string) => {
    if (selectedQuestions.some((q) => q.questionId === questionId)) return;
    const q = availableQuestions.find((item) => item.id === questionId);
    setSelectedQuestions((prev) => [
      ...prev,
      {
        questionId,
        order: prev.length,
        marks: q?.marks || 10,
      },
    ]);
  };

  const removeQuestionFromAssessment = (questionId: string) => {
    setSelectedQuestions((prev) => prev.filter((q) => q.questionId !== questionId));
  };

  const addAptitudeQuestionToAssessment = (questionId: string) => {
    if (selectedAptitudeQuestions.some((q) => q.questionId === questionId)) return;
    const q = availableAptitudeQuestions.find((item) => item.id === questionId);
    setSelectedAptitudeQuestions((prev) => [
      ...prev,
      {
        questionId,
        order: prev.length,
        marks: q?.marks || 1,
        negativeMarks: q?.negativeMarks || defaultNegativeMarks,
        section: q?.category || 'General',
      },
    ]);
  };

  const removeAptitudeQuestionFromAssessment = (questionId: string) => {
    setSelectedAptitudeQuestions((prev) => prev.filter((q) => q.questionId !== questionId));
  };

  const toggleBatchAssignment = (batchId: string) => {
    setSelectedBatchIds((prev) =>
      prev.includes(batchId) ? prev.filter((b) => b !== batchId) : [...prev, batchId]
    );
  };

  const codingMarks = selectedQuestions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
  const aptitudeMarks = selectedAptitudeQuestions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
  const totalCalculatedMarks = codingMarks + aptitudeMarks;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (type === 'CODING' && selectedQuestions.length === 0) {
      alert('Please add at least one coding question.');
      return;
    }
    if (type === 'APTITUDE' && selectedAptitudeQuestions.length === 0) {
      alert('Please add at least one aptitude question.');
      return;
    }
    if (type === 'COMBINED' && selectedQuestions.length === 0 && selectedAptitudeQuestions.length === 0) {
      alert('Please add at least one question (coding or aptitude) to the assessment.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title,
        description,
        instructions,
        type,
        duration,
        totalMarks: totalCalculatedMarks,
        passingMarks,
        allowedLanguages,
        negativeMarking,
        defaultNegativeMarks,
        disableCopyPaste,
        enforceFullscreen,
        trackTabSwitches,
        isPublished,
        questions: type === 'APTITUDE' ? [] : selectedQuestions,
        aptitudeQuestions: type === 'CODING' ? [] : selectedAptitudeQuestions,
        batchIds: selectedBatchIds,
      };

      if (isEditing) {
        await api.put(`/assessments/${id}`, payload);
      } else {
        await api.post('/assessments', payload);
      }

      navigate('/admin/assessments');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save assessment');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => navigate('/admin/assessments')}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              {isEditing ? 'Edit Assessment' : 'Create New Assessment'}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Set exam parameters, attach coding questions, and configure anti-cheating controls
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/25 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Assessment'}</span>
        </button>
      </div>

      {/* Main Parameters */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 pb-2 border-b border-slate-800">
          General Exam Configuration
        </h2>

        {/* Assessment Type Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Assessment Type *</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setType('COMBINED')}
              className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                type === 'COMBINED'
                  ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-sm ring-1 ring-indigo-500/50'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2 font-bold text-xs mb-1">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span>Unified / Combined</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Multi-section test with both Aptitude (MCQs) and Coding problems.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setType('APTITUDE')}
              className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                type === 'APTITUDE'
                  ? 'bg-purple-950/60 border-purple-500 text-white shadow-sm ring-1 ring-purple-500/50'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2 font-bold text-xs mb-1">
                <Brain className="w-3.5 h-3.5 text-purple-400" />
                <span>Aptitude Academy</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Quantitative, Logical, Verbal & DI with optional negative marking.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setType('CODING')}
              className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                type === 'CODING'
                  ? 'bg-amber-950/60 border-amber-500 text-white shadow-sm ring-1 ring-amber-500/50'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2 font-bold text-xs mb-1">
                <Code2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Coding Arena</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Algorithmic problems evaluated against public & hidden test cases.
              </p>
            </button>
          </div>
        </div>

        {/* Negative Marking Configuration for Aptitude / Combined */}
        {(type === 'APTITUDE' || type === 'COMBINED') && (
          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center space-x-2 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={negativeMarking}
                  onChange={(e) => setNegativeMarking(e.target.checked)}
                  className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="font-semibold text-slate-200">Enable Negative Marking for Aptitude MCQs</span>
              </label>

              {negativeMarking && (
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-400">Default Penalty:</span>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="5"
                    value={defaultNegativeMarks}
                    onChange={(e) => setDefaultNegativeMarks(parseFloat(e.target.value) || 0)}
                    className="w-20 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-rose-300 font-mono text-center"
                  />
                  <span className="text-xs text-slate-500">marks / wrong</span>
                </div>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              When enabled, incorrect answers deduct the specified penalty from the student's aptitude section score.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1">Assessment Name *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Data Structures Mid-Term Exam"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Duration (Minutes)</label>
            <input
              type="number"
              min="5"
              max="360"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value, 10) || 60)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summary of assessment topics..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Instructions for Candidate</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Rules, disallowed behaviors..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Total Marks (Calculated)</label>
            <div className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-emerald-400 font-bold">
              {totalCalculatedMarks} Marks
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Passing Marks</label>
            <input
              type="number"
              min="1"
              value={passingMarks}
              onChange={(e) => setPassingMarks(parseInt(e.target.value, 10) || 40)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center pt-5">
            <label className="flex items-center space-x-2 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="font-semibold text-slate-200">Publish Immediately</span>
            </label>
          </div>
        </div>
      </div>

      {/* Anti-Cheating Controls (Section 14 & User Prompt Requirement) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center space-x-2 text-amber-400">
          <ShieldAlert className="w-4 h-4" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Proctoring & Anti-Cheating Controls
          </h2>
        </div>
        <p className="text-[11px] text-slate-400">
          Enforce browser restrictions, clipboard blocking, and log integrity violations to proctoring records.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <label className="flex items-start space-x-2.5 p-3 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={disableCopyPaste}
              onChange={(e) => setDisableCopyPaste(e.target.checked)}
              className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 mt-0.5"
            />
            <div>
              <span className="text-xs font-bold text-white block">Disable Code Copy-Paste</span>
              <span className="text-[10px] text-slate-400">Blocks clipboard pasting into Monaco Editor and records violations</span>
            </div>
          </label>

          <label className="flex items-start space-x-2.5 p-3 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={enforceFullscreen}
              onChange={(e) => setEnforceFullscreen(e.target.checked)}
              className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 mt-0.5"
            />
            <div>
              <span className="text-xs font-bold text-white block">Enforce Fullscreen Mode</span>
              <span className="text-[10px] text-slate-400">Mandates full window size and prompts candidate if exited</span>
            </div>
          </label>

          <label className="flex items-start space-x-2.5 p-3 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={trackTabSwitches}
              onChange={(e) => setTrackTabSwitches(e.target.checked)}
              className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 mt-0.5"
            />
            <div>
              <span className="text-xs font-bold text-white block">Track Tab Switching & Blur</span>
              <span className="text-[10px] text-slate-400">Logs window blur, tab switching, and developer tool attempts</span>
            </div>
          </label>
        </div>
      </div>

      {/* Attach Aptitude Questions (When APTITUDE or COMBINED) */}
      {(type === 'APTITUDE' || type === 'COMBINED') && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                <Brain className="w-4 h-4 text-purple-400" />
                <span>Assigned Aptitude Questions ({selectedAptitudeQuestions.length})</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Attach MCQs from Quantitative, Logical Reasoning, Verbal, and Data Interpretation
              </p>
            </div>

            <select
              defaultValue=""
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  addAptitudeQuestionToAssessment(val);
                  e.target.value = '';
                  e.target.blur();
                }
              }}
              className="bg-purple-600 hover:bg-purple-500 text-white border-none rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <option value="" disabled>+ Add Aptitude Question</option>
              {availableAptitudeQuestions.map((q) => (
                <option key={q.id} value={q.id} className="text-slate-900 bg-white">
                  [{q.category.substring(0, 4)}] {q.question.substring(0, 45)}... ({q.difficulty}, {q.marks}m)
                </option>
              ))}
            </select>
          </div>

          {selectedAptitudeQuestions.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-950 rounded-lg border border-slate-800">
              No aptitude questions attached yet. Use the dropdown above to add MCQs.
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedAptitudeQuestions.map((saq, idx) => {
                const qDetails = availableAptitudeQuestions.find((q) => q.id === saq.questionId);
                return (
                  <div
                    key={saq.questionId}
                    className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center space-x-3 max-w-xl truncate">
                      <span className="w-6 h-6 rounded bg-purple-950/60 border border-purple-800/60 flex items-center justify-center font-bold text-purple-400 flex-shrink-0">
                        {idx + 1}
                      </span>
                      <div className="truncate">
                        <span className="font-bold text-white block truncate">
                          {qDetails?.question || 'Aptitude Question'}
                        </span>
                        <span className="text-slate-500 text-[11px]">
                          ({qDetails?.category}, {qDetails?.subCategory || 'General'}, {qDetails?.difficulty})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 flex-shrink-0">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-slate-400">Marks:</span>
                        <input
                          type="number"
                          value={saq.marks}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setSelectedAptitudeQuestions((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, marks: val } : item))
                            );
                          }}
                          className="w-14 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 text-center font-mono"
                        />
                      </div>

                      {negativeMarking && (
                        <div className="flex items-center space-x-1.5">
                          <span className="text-rose-400">-Marks:</span>
                          <input
                            type="number"
                            step="0.05"
                            value={saq.negativeMarks}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setSelectedAptitudeQuestions((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, negativeMarks: val } : item))
                              );
                            }}
                            className="w-14 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-rose-300 text-center font-mono"
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => removeAptitudeQuestionFromAssessment(saq.questionId)}
                        className="p-1 rounded hover:bg-rose-950/40 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Attach Coding Questions (When CODING or COMBINED) */}
      {(type === 'CODING' || type === 'COMBINED') && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
                <Code2 className="w-4 h-4 text-amber-400" />
                <span>Assigned Coding Questions ({selectedQuestions.length})</span>
              </h2>
              <p className="text-[11px] text-slate-500">Pick from your Question Bank and set customized marks</p>
            </div>

            <select
              defaultValue=""
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  addQuestionToAssessment(val);
                  // Reset select value
                  e.target.value = '';
                  // Since this is uncontrolled now, we can also blur it to reset focus
                  e.target.blur();
                }
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white border-none rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <option value="" disabled>+ Add Question from Bank</option>
              {availableQuestions.map((q) => (
                <option key={q.id} value={q.id} className="text-slate-900 bg-white">
                  {q.title} ({q.difficulty}, {q.marks}m)
                </option>
              ))}
            </select>
          </div>

          {selectedQuestions.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-950 rounded-lg border border-slate-800">
              No questions attached. Use the dropdown above to add problems.
            </div>
          ) : (
            <div className="space-y-2.5">
              {selectedQuestions.map((sq, idx) => {
                const qDetails = availableQuestions.find((q) => q.id === sq.questionId);
                return (
                  <div
                    key={sq.questionId}
                    className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 rounded bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-slate-400">
                        {idx + 1}
                      </span>
                      <div>
                        <span className="font-bold text-white">{qDetails?.title || 'Question'}</span>
                        <span className="text-slate-500 text-[11px] ml-2">({qDetails?.category}, {qDetails?.difficulty})</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-slate-400">Marks:</span>
                        <input
                          type="number"
                          value={sq.marks}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10) || 0;
                            setSelectedQuestions((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, marks: val } : item))
                            );
                          }}
                          className="w-16 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 text-center font-mono"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => removeQuestionFromAssessment(sq.questionId)}
                        className="p-1 rounded hover:bg-rose-950/40 text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Cohort & Batch Assignment */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 pb-2 border-b border-slate-800">
          Assign to Academic Batches
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {availableBatches.map((b) => (
            <label
              key={b.id}
              className={`p-3 rounded-lg border text-xs flex items-center space-x-2.5 cursor-pointer transition ${
                selectedBatchIds.includes(b.id)
                  ? 'bg-indigo-950/40 border-indigo-600 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedBatchIds.includes(b.id)}
                onChange={() => toggleBatchAssignment(b.id)}
                className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <div>
                <span className="font-bold block text-slate-200">{b.name}</span>
                <span className="text-[10px] text-slate-500">{b.code}</span>
              </div>
            </label>
          ))}
        </div>
      </div>
    </form>
  );
};
