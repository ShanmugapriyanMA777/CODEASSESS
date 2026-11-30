import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { AptitudeQuestion } from '../../types';
import {
  Button,
  Card,
  Badge,
  Modal,
  Tabs,
  EmptyState,
} from '../../components/ui';
import {
  Brain,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Zap,
  FileText,
  Upload,
} from 'lucide-react';

export const AptitudeQuestionList: React.FC = () => {
  const [questions, setQuestions] = useState<AptitudeQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<AptitudeQuestion | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    question: '',
    category: 'QUANTITATIVE',
    subCategory: '',
    difficulty: 'Medium',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A',
    explanation: '',
    shortcutMethod: '',
    marks: 1.0,
    negativeMarks: 0.25,
    isPublished: true,
  });

  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // CSV Bulk Import State
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [importingCsv, setImportingCsv] = useState(false);
  const [csvError, setCsvError] = useState('');

  const handleBulkImportCsv = async () => {
    if (!csvText.trim()) {
      setCsvError('Please paste valid CSV formatted text');
      return;
    }
    setImportingCsv(true);
    setCsvError('');
    try {
      const res = await api.post('/aptitude/questions/bulk-import', { csvText });
      if (res.data.success) {
        setIsCsvModalOpen(false);
        setCsvText('');
        fetchQuestions();
      }
    } catch (err: any) {
      setCsvError(err.response?.data?.message || 'Failed to import CSV');
    } finally {
      setImportingCsv(false);
    }
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const params: any = { limit: 100 };
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (difficultyFilter !== 'All') params.difficulty = difficultyFilter;
      if (searchQuery) params.search = searchQuery;

      const res = await api.get('/aptitude/questions', { params });
      if (res.data.success) {
        setQuestions(res.data.data.questions);
      }
    } catch (err) {
      console.error('Failed to load questions', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [categoryFilter, difficultyFilter]);

  const handleOpenCreateModal = () => {
    setEditingQuestion(null);
    setFormData({
      question: '',
      category: 'QUANTITATIVE',
      subCategory: '',
      difficulty: 'Medium',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctOption: 'A',
      explanation: '',
      shortcutMethod: '',
      marks: 1.0,
      negativeMarks: 0.25,
      isPublished: true,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (q: AptitudeQuestion) => {
    setEditingQuestion(q);
    const optMap: any = {};
    q.options.forEach((o) => {
      optMap[o.id] = o.text;
    });

    setFormData({
      question: q.question,
      category: q.category,
      subCategory: q.subCategory,
      difficulty: q.difficulty,
      optionA: optMap['A'] || '',
      optionB: optMap['B'] || '',
      optionC: optMap['C'] || '',
      optionD: optMap['D'] || '',
      correctOption: q.correctOption || 'A',
      explanation: q.explanation || '',
      shortcutMethod: q.shortcutMethod || '',
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      isPublished: q.isPublished,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validation rules
    if (!formData.question.trim()) {
      setFormError('Please enter a question statement.');
      return;
    }
    if (!formData.subCategory.trim()) {
      setFormError('Please specify a topic / subcategory.');
      return;
    }
    if (
      !formData.optionA.trim() ||
      !formData.optionB.trim() ||
      !formData.optionC.trim() ||
      !formData.optionD.trim()
    ) {
      setFormError('All 4 options (A, B, C, D) are required.');
      return;
    }
    if (!formData.explanation.trim()) {
      setFormError('Step-by-step solution / explanation is required for student learning.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        question: formData.question.trim(),
        category: formData.category,
        subCategory: formData.subCategory.trim(),
        difficulty: formData.difficulty,
        options: [
          { id: 'A', text: formData.optionA.trim() },
          { id: 'B', text: formData.optionB.trim() },
          { id: 'C', text: formData.optionC.trim() },
          { id: 'D', text: formData.optionD.trim() },
        ],
        correctOption: formData.correctOption,
        explanation: formData.explanation.trim(),
        shortcutMethod: formData.shortcutMethod.trim() || undefined,
        marks: Number(formData.marks) || 1.0,
        negativeMarks: Number(formData.negativeMarks) || 0.25,
        isPublished: formData.isPublished,
      };

      if (editingQuestion) {
        await api.put(`/aptitude/questions/${editingQuestion.id}`, payload);
      } else {
        await api.post('/aptitude/questions', payload);
      }

      setIsModalOpen(false);
      fetchQuestions();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save question');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/aptitude/questions/${id}`);
      setDeleteTargetId(null);
      setIsDeleting(false);
      fetchQuestions();
    } catch (err) {
      console.error('Failed to delete question', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Brain className="w-4 h-4" />
            <span>Admin Management</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Aptitude Question Bank
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage Quantitative, Reasoning, Verbal, and Data Interpretation questions with explanations and shortcut tricks.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => {
              setCsvError('');
              setIsCsvModalOpen(true);
            }}
            icon={<Upload className="w-4 h-4" />}
          >
            Import CSV
          </Button>
          <Button
            variant="primary"
            onClick={handleOpenCreateModal}
            icon={<Plus className="w-4 h-4" />}
          >
            Add Aptitude Question
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-medium">Domain:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Domains</option>
              <option value="QUANTITATIVE">Quantitative Aptitude</option>
              <option value="LOGICAL">Logical Reasoning</option>
              <option value="VERBAL">Verbal Ability</option>
              <option value="DATA_INTERPRETATION">Data Interpretation</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-medium">Difficulty:</span>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchQuestions()}
            className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-48 sm:w-64"
          />
        </div>
      </div>

      {/* Questions Table */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500" />
        </div>
      ) : questions.length === 0 ? (
        <EmptyState
          icon={<Brain className="w-8 h-8 text-indigo-400" />}
          title="No Aptitude Questions Found"
          description="Create questions with multiple-choice options, answers, and shortcut techniques."
          action={{
            label: 'Add First Question',
            onClick: handleOpenCreateModal,
          }}
        />
      ) : (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Question Statement</th>
                  <th className="px-4 py-3.5">Domain</th>
                  <th className="px-4 py-3.5">Topic</th>
                  <th className="px-4 py-3.5">Difficulty</th>
                  <th className="px-4 py-3.5">Answer</th>
                  <th className="px-4 py-3.5">Marks</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {questions.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-800/30 transition">
                    <td className="px-5 py-3.5 font-medium text-white max-w-md">
                      <div className="line-clamp-2">{q.question}</div>
                      {q.shortcutMethod && (
                        <div className="flex items-center gap-1 text-[11px] text-amber-400/90 mt-1 font-normal">
                          <Zap className="w-3 h-3 fill-current text-amber-400" />
                          <span>Includes shortcut trick</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant="indigo" size="xs">
                        {q.category.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-300">
                      {q.subCategory}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          q.difficulty === 'Easy'
                            ? 'easy'
                            : q.difficulty === 'Medium'
                            ? 'medium'
                            : 'hard'
                        }
                        size="xs"
                      >
                        {q.difficulty}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-bold font-mono text-emerald-400">
                      Option {q.correctOption || 'N/A'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-400 font-mono">
                      +{q.marks} / -{q.negativeMarks}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(q)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                        title="Edit question"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setDeleteTargetId(q.id);
                          setIsDeleting(true);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition"
                        title="Delete question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Question Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingQuestion ? 'Edit Aptitude Question' : 'Create Aptitude Question'}
        size="lg"
      >
        <form onSubmit={handleSaveQuestion} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Question Statement */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Question Statement *
            </label>
            <textarea
              rows={3}
              required
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
              placeholder="e.g. A fruit seller had some apples..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Domain, SubCategory, Difficulty */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Domain *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="QUANTITATIVE">Quantitative Aptitude</option>
                <option value="LOGICAL">Logical Reasoning</option>
                <option value="VERBAL">Verbal Ability</option>
                <option value="DATA_INTERPRETATION">Data Interpretation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Topic / Subcategory *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Percentages, Blood Relations"
                value={formData.subCategory}
                onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Difficulty Level
              </label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* 4 Options */}
          <div className="space-y-2.5 pt-2">
            <label className="block text-xs font-semibold text-slate-300">
              Multiple Choice Options *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['A', 'B', 'C', 'D'] as const).map((opt) => (
                <div key={opt} className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                      formData.correctOption === opt
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {opt}
                  </span>
                  <input
                    type="text"
                    required
                    placeholder={`Option ${opt} text`}
                    value={
                      opt === 'A'
                        ? formData.optionA
                        : opt === 'B'
                        ? formData.optionB
                        : opt === 'C'
                        ? formData.optionC
                        : formData.optionD
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (opt === 'A') setFormData({ ...formData, optionA: val });
                      if (opt === 'B') setFormData({ ...formData, optionB: val });
                      if (opt === 'C') setFormData({ ...formData, optionC: val });
                      if (opt === 'D') setFormData({ ...formData, optionD: val });
                    }}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Correct Option, Marks, Negative Marks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Correct Answer *
              </label>
              <select
                value={formData.correctOption}
                onChange={(e) => setFormData({ ...formData, correctOption: e.target.value })}
                className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-xs text-emerald-400 font-bold focus:outline-none"
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Marks (+)
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={formData.marks}
                onChange={(e) => setFormData({ ...formData, marks: parseFloat(e.target.value) || 1.0 })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Negative Marks (-)
              </label>
              <input
                type="number"
                step="0.25"
                min="0"
                value={formData.negativeMarks}
                onChange={(e) =>
                  setFormData({ ...formData, negativeMarks: parseFloat(e.target.value) || 0.0 })
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Step-by-Step Explanation *
            </label>
            <textarea
              rows={3}
              required
              value={formData.explanation}
              onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
              placeholder="Detailed logical or mathematical steps..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Shortcut Method */}
          <div>
            <label className="block text-xs font-semibold text-amber-400 mb-1.5 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Shortcut Trick / Fast Mental Formula (Optional)</span>
            </label>
            <textarea
              rows={2}
              value={formData.shortcutMethod}
              onChange={(e) => setFormData({ ...formData, shortcutMethod: e.target.value })}
              placeholder="e.g. Ratio shortcut: 120 / 90 = 4/3 -> 500 * (4/3) = 666.67"
              className="w-full bg-slate-950 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={saving}
            >
              {editingQuestion ? 'Update Question' : 'Publish Question'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleting}
        onClose={() => setIsDeleting(false)}
        title="Confirm Deletion"
        size="sm"
      >
        <p className="text-xs text-slate-400">
          Are you sure you want to delete this aptitude question? This action cannot be undone.
        </p>
        <div className="flex items-center justify-end gap-3 mt-6">
          <Button variant="outline" size="sm" onClick={() => setIsDeleting(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => deleteTargetId && handleDelete(deleteTargetId)}
          >
            Delete Question
          </Button>
        </div>
      </Modal>

      {/* CSV Bulk Import Modal */}
      <Modal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        title="Bulk Import Aptitude Questions (CSV)"
        size="lg"
      >
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 space-y-1">
            <span className="font-bold">CSV Format Specification:</span>
            <p className="font-mono text-[11px] text-slate-400">
              question,category,subCategory,difficulty,optionA,optionB,optionC,optionD,correctOption,explanation,shortcutMethod,marks,negativeMarks
            </p>
          </div>

          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={`Paste CSV content here...\nExample:\n"A fruit seller sells 40% apples...",QUANTITATIVE,Percentages,Easy,588,600,672,700,D,"Remaining 60% is 420...","420/0.6=700",1.0,0.25`}
            rows={10}
            className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono placeholder-slate-600 focus:outline-none focus:border-indigo-500"
          />

          {csvError && (
            <p className="text-xs text-rose-400 font-medium">{csvError}</p>
          )}

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCsvText(
                  `"If 20% of a = b, then b% of 20 is equal to what % of a?",QUANTITATIVE,Percentages,Easy,4% of a,5% of a,20% of a,None,A,"b = 0.2a. b% of 20 = 0.2 * 0.2 * a = 4% of a","Symmetry: x% of y = y% of x",1.0,0.25\n` +
                  `"The price of sugar rises by 25%. What % must consumption reduce?",QUANTITATIVE,Percentages,Intermediate,15%,20%,25%,30%,B,"Product constancy 1/4 -> 1/5","+1/4 = -1/5 = 20%",1.0,0.25`
                );
              }}
            >
              Load Sample CSV
            </Button>

            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => setIsCsvModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleBulkImportCsv}
                loading={importingCsv}
                icon={<Upload className="w-4 h-4" />}
              >
                Import Questions
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
