import React, { useEffect, useState } from 'react';
import { Card, Button, Badge, StatCard, Modal } from '../../components/ui';
import {
  placementApi,
  PlacementLearningMaterial,
  PlacementPdfSource,
  PlacementQuestionItem,
} from '../../services/placementApi';
import { PlacementMathText } from '../../components/placement/PlacementMathText';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Copy,
  Edit3,
  FileText,
  FileUp,
  Layers,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';

type AdminTab = 'SOURCES' | 'QUESTIONS' | 'MATERIALS';

const QUESTION_FILTERS = [
  { key: 'PENDING_REVIEW', label: 'Pending Review' },
  { key: 'NEEDS_VERIFICATION', label: 'Needs Manual Verification' },
  { key: 'MISSING_ANSWER', label: 'Missing Answer' },
  { key: 'DUPLICATES', label: 'Duplicates' },
  { key: 'UNPUBLISHED', label: 'All Unpublished' },
  { key: 'PUBLISHED', label: 'Published' },
  { key: 'REJECTED', label: 'Rejected' },
  { key: 'ALL', label: 'All Questions' },
];

export const PlacementTrainingAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('SOURCES');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>(null);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Upload state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadReport, setUploadReport] = useState<any[] | null>(null);

  // Questions queue state
  const [qFilter, setQFilter] = useState('NEEDS_VERIFICATION');
  const [qSourceId, setQSourceId] = useState('ALL');
  const [qSearch, setQSearch] = useState('');
  const [qPage, setQPage] = useState(1);
  const [questions, setQuestions] = useState<PlacementQuestionItem[]>([]);
  const [qPagination, setQPagination] = useState({ total: 0, page: 1, totalPages: 1, limit: 25 });
  const [qLoading, setQLoading] = useState(false);
  const [selectedQIds, setSelectedQIds] = useState<string[]>([]);

  // Question Edit Modal state
  const [editingQ, setEditingQ] = useState<PlacementQuestionItem | null>(null);
  const [editDraft, setEditDraft] = useState<any>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Learning materials queue state
  const [materials, setMaterials] = useState<PlacementLearningMaterial[]>([]);
  const [matLoading, setMatLoading] = useState(false);
  const [editingMat, setEditingMat] = useState<PlacementLearningMaterial | null>(null);
  const [matDraft, setMatDraft] = useState<{ title: string; contentMarkdown: string }>({ title: '', contentMarkdown: '' });

  const showToast = (type: 'ok' | 'err', text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 6000);
  };

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const res = await placementApi.adminGetOverview();
      if (res.success) setOverview(res.data);
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Failed to load Placement Admin overview.');
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async (opts?: { filter?: string; sourceId?: string; search?: string; page?: number }) => {
    setQLoading(true);
    try {
      const f = opts?.filter ?? qFilter;
      const src = opts?.sourceId ?? qSourceId;
      const s = opts?.search ?? qSearch;
      const p = opts?.page ?? qPage;
      const res = await placementApi.adminListQuestions({
        filter: f,
        pdfSourceId: src !== 'ALL' ? src : undefined,
        search: s.trim() || undefined,
        page: p,
        limit: 25,
      });
      if (res.success) {
        setQuestions(res.data.questions || []);
        setQPagination(res.data.pagination || { total: 0, page: 1, totalPages: 1, limit: 25 });
        setSelectedQIds([]);
      }
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Failed to load question review queue.');
    } finally {
      setQLoading(false);
    }
  };

  const fetchMaterials = async (sourceId?: string) => {
    setMatLoading(true);
    try {
      const res = await placementApi.adminListMaterials(sourceId && sourceId !== 'ALL' ? sourceId : undefined);
      if (res.success) setMaterials(res.data || []);
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Failed to load study materials.');
    } finally {
      setMatLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    if (activeTab === 'QUESTIONS') fetchQuestions();
    if (activeTab === 'MATERIALS') fetchMaterials(qSourceId);
  }, [activeTab]);

  const handleUpload = async () => {
    if (!selectedFiles.length || uploading) return;
    setUploading(true);
    try {
      const res = await placementApi.adminUploadFiles(selectedFiles);
      if (res.success) {
        setUploadReport(res.data?.results || []);
        setSelectedFiles([]);
        showToast('ok', res.message || 'Files extracted into verification queue (unpublished until approved).');
        await fetchOverview();
      } else {
        showToast('err', res.message || 'Upload processing failed.');
      }
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Failed to process uploaded PDFs.');
    } finally {
      setUploading(false);
    }
  };

  const openEditQuestion = (q: PlacementQuestionItem) => {
    setEditingQ(q);
    setEditDraft({
      subjectName: q.subject?.name || q.subjectName || '',
      topicName: q.topic?.name || q.topicName || '',
      questionType: q.questionType || 'MCQ',
      sharedContext: q.sharedContext || '',
      questionText: q.questionText || '',
      options: (q.options || []).map((o) => ({ ...o })),
      correctOptionKey: q.answer?.correctOptionKey ?? q.correctOptionKey ?? '',
      answerText: q.answer?.answerText ?? q.answerText ?? 'Answer Not Available',
      isAnswerAvailable: q.answer?.isAnswerAvailable ?? q.isAnswerAvailable ?? false,
      explanationText: q.explanation?.explanationText ?? q.explanationText ?? '',
      formulaUsed: q.explanation?.formulaUsed ?? q.formula ?? '',
      codeSnippet: q.codeSnippet || '',
      verificationNotes: q.verificationNotes || '',
      verificationStatus: q.verificationStatus || 'PENDING_REVIEW',
      isPublished: Boolean(q.isPublished),
    });
  };

  const handleSaveQuestionEdit = async () => {
    if (!editingQ || !editDraft || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await placementApi.adminUpdateQuestion(editingQ.id, editDraft);
      if (res.success) {
        showToast('ok', `Updated ${editingQ.uniqueCode}`);
        setEditingQ(null);
        await fetchQuestions();
        await fetchOverview();
      }
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Failed to update question.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleQuickReview = async (
    id: string,
    action: 'VERIFY' | 'VERIFY_AND_PUBLISH' | 'PUBLISH' | 'UNPUBLISH' | 'REJECT' | 'MARK_NEEDS_VERIFICATION'
  ) => {
    try {
      const res = await placementApi.adminReviewQuestion(id, action);
      if (res.success) {
        showToast('ok', res.message || `Question updated (${action})`);
        await fetchQuestions();
        await fetchOverview();
      }
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Review action failed.');
    }
  };

  const handleBulkAction = async (
    action: 'VERIFY_AND_PUBLISH' | 'UNPUBLISH' | 'REJECT' | 'DELETE_DUPLICATES'
  ) => {
    if (!selectedQIds.length) return;
    try {
      const res = await placementApi.adminBulkReview(selectedQIds, action);
      if (res.success) {
        showToast('ok', res.message || 'Bulk action completed.');
        await fetchQuestions();
        await fetchOverview();
      }
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Bulk action failed.');
    }
  };

  const handleDeleteSource = async (src: PlacementPdfSource) => {
    if (!window.confirm(`Delete "${src.filename}" and ALL its extracted questions and learning materials?`)) return;
    try {
      await placementApi.adminDeletePdfSource(src.id);
      showToast('ok', `Removed source "${src.filename}".`);
      await fetchOverview();
    } catch (err: any) {
      showToast('err', err.response?.data?.message || 'Failed to delete source.');
    }
  };

  const stats = overview?.stats || {
    totalPdfs: 0,
    totalQuestions: 0,
    publishedQuestions: 0,
    pendingReview: 0,
    needsVerification: 0,
    missingAnswers: 0,
    duplicates: 0,
    rejectedQuestions: 0,
    totalMaterials: 0,
    publishedMaterials: 0,
  };
  const pdfSources: PlacementPdfSource[] = overview?.pdfSources || [];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-blue-600" />
            Placement Training Content Manager
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Upload placement PDFs, inspect OCR/extraction accuracy reports, fix formulas/answers, detect duplicates, and publish verified questions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={activeTab === 'SOURCES' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('SOURCES')}
          >
            <FileUp className="w-4 h-4" />
            PDFs & Upload ({stats.totalPdfs})
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'QUESTIONS' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('QUESTIONS')}
          >
            <Layers className="w-4 h-4" />
            Question Queue ({stats.needsVerification + stats.pendingReview})
          </Button>
          <Button
            size="sm"
            variant={activeTab === 'MATERIALS' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('MATERIALS')}
          >
            <BookOpen className="w-4 h-4" />
            Study Materials ({stats.totalMaterials})
          </Button>
        </div>
      </div>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center justify-between ${
            banner.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{banner.text}</span>
          <button type="button" onClick={() => setBanner(null)} className="underline ml-3 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Admin Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Digitized PDF Sources"
          value={stats.totalPdfs}
          subtitle={`${stats.publishedMaterials}/${stats.totalMaterials} study materials live`}
          icon={<FileText className="w-5 h-5" />}
          accentColor="blue"
        />
        <StatCard
          title="Published / Total Questions"
          value={`${stats.publishedQuestions.toLocaleString()} / ${stats.totalQuestions.toLocaleString()}`}
          subtitle={`${stats.rejectedQuestions} rejected`}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentColor="emerald"
        />
        <StatCard
          title="Needs Manual Review"
          value={stats.needsVerification + stats.pendingReview}
          subtitle={`${stats.needsVerification} OCR/image flagged · ${stats.pendingReview} pending`}
          icon={<AlertTriangle className="w-5 h-5" />}
          accentColor="amber"
        />
        <StatCard
          title="Missing Keys & Duplicates"
          value={`${stats.missingAnswers} / ${stats.duplicates}`}
          subtitle="Answer Not Available / Content Duplicates"
          icon={<Copy className="w-5 h-5" />}
          accentColor="rose"
        />
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: UPLOAD & PDF EXTRACTION REPORTS                               */}
      {/* ==================================================================== */}
      {activeTab === 'SOURCES' && (
        <div className="space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Upload className="w-4 h-4 text-blue-600" />
                  Upload New Placement Training PDFs / DOCX
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Safety rule: newly uploaded documents NEVER auto-publish. Every extracted item enters Pending Review / Needs Verification until an Admin approves it.
                </p>
              </div>
              <Button size="sm" variant="secondary" onClick={fetchOverview} loading={loading}>
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 rounded-xl border-2 border-dashed border-sky-300 dark:border-slate-700 bg-sky-50/50 dark:bg-slate-900/50">
              <input
                type="file"
                multiple
                accept=".pdf,.docx"
                onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                className="flex-1 text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
              />
              <Button
                onClick={handleUpload}
                disabled={selectedFiles.length === 0}
                loading={uploading}
              >
                <FileUp className="w-4 h-4" />
                Extract & Stage ({selectedFiles.length})
              </Button>
            </div>

            {uploadReport && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2">
                <p className="text-xs font-bold text-indigo-800 uppercase">Latest Extraction Results</p>
                {uploadReport.map((item, idx) => (
                  <div key={idx} className="text-xs text-slate-800 bg-white rounded-lg p-2.5 border border-indigo-100">
                    {item.duplicateFile ? (
                      <span className="text-amber-700 font-semibold">{item.message}</span>
                    ) : (
                      <span>
                        <strong>{item.summary?.filename}</strong> — Pages: {item.summary?.pagesProcessed}/{item.summary?.totalPages} · Digitized Qs: {item.summary?.questionsDigitized} · Materials: {item.summary?.learningMaterialsCount} · Duplicates: {item.summary?.duplicateQuestionsDetected} · Published: <strong>0 (Staged for Review)</strong>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Uploaded PDFs Extraction Report Table */}
          <Card className="p-5 space-y-3 overflow-hidden">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Uploaded PDF Collection & Extraction Accuracy Reports
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-sky-200 dark:border-slate-700 bg-sky-50/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    <th className="p-2.5 font-bold">Filename</th>
                    <th className="p-2.5 font-bold">Company / Type</th>
                    <th className="p-2.5 font-bold text-center">Pages</th>
                    <th className="p-2.5 font-bold text-center">Digitized Qs</th>
                    <th className="p-2.5 font-bold text-center">Needs Fix</th>
                    <th className="p-2.5 font-bold text-center">Missing Ans</th>
                    <th className="p-2.5 font-bold text-center">Duplicates</th>
                    <th className="p-2.5 font-bold text-center">Guides</th>
                    <th className="p-2.5 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100 dark:divide-slate-800">
                  {pdfSources.map((src) => (
                    <tr key={src.id} className="hover:bg-sky-50/40 dark:hover:bg-slate-800/40">
                      <td className="p-2.5 font-semibold text-slate-900 dark:text-white max-w-[260px] truncate" title={src.filename}>
                        {src.filename}
                      </td>
                      <td className="p-2.5">
                        <Badge variant="primary">{src.companyTag}</Badge>{' '}
                        <span className="text-[11px] text-slate-500">{src.documentType}</span>
                      </td>
                      <td className="p-2.5 text-center font-mono">
                        {src.pagesProcessed}/{src.totalPages}
                      </td>
                      <td className="p-2.5 text-center font-bold">{src.questionsDigitized}</td>
                      <td className="p-2.5 text-center">
                        {src.questionsNeedingManualFix > 0 ? (
                          <Badge variant="warning">{src.questionsNeedingManualFix}</Badge>
                        ) : (
                          <span className="text-emerald-600 font-bold">0</span>
                        )}
                      </td>
                      <td className="p-2.5 text-center text-slate-600">{src.questionsMissingAnswer}</td>
                      <td className="p-2.5 text-center text-slate-600">{src.duplicateCount}</td>
                      <td className="p-2.5 text-center">{src.learningMaterialsCount}</td>
                      <td className="p-2.5 text-right whitespace-nowrap space-x-1.5">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setQSourceId(src.id);
                            setQFilter('ALL');
                            setQPage(1);
                            setActiveTab('QUESTIONS');
                            fetchQuestions({ filter: 'ALL', sourceId: src.id, page: 1 });
                          }}
                        >
                          Inspect
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleDeleteSource(src)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: QUESTION REVIEW, EDITING, OCR VERIFICATION & PUBLISHING       */}
      {/* ==================================================================== */}
      {activeTab === 'QUESTIONS' && (
        <div className="space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {QUESTION_FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => {
                    setQFilter(f.key);
                    setQPage(1);
                    fetchQuestions({ filter: f.key, page: 1 });
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    qFilter === f.key
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-sky-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-sky-200 dark:border-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={qSourceId}
                onChange={(e) => {
                  setQSourceId(e.target.value);
                  setQPage(1);
                  fetchQuestions({ sourceId: e.target.value, page: 1 });
                }}
                className="px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold max-w-xs"
              >
                <option value="ALL">All Source PDFs</option>
                {pdfSources.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.filename}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={qSearch}
                onChange={(e) => setQSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setQPage(1);
                    fetchQuestions({ page: 1 });
                  }
                }}
                placeholder="Search unique code, question wording, PDF name..."
                className="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
              <Button
                size="sm"
                onClick={() => {
                  setQPage(1);
                  fetchQuestions({ page: 1 });
                }}
              >
                Search
              </Button>
            </div>

            {selectedQIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-sky-100">
                <span className="text-xs font-bold text-blue-700">
                  {selectedQIds.length} question(s) selected
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="success" onClick={() => handleBulkAction('VERIFY_AND_PUBLISH')}>
                    Verify & Publish Selected
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => handleBulkAction('UNPUBLISH')}>
                    Unpublish
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleBulkAction('REJECT')}>
                    Reject
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleBulkAction('DELETE_DUPLICATES')}>
                    Delete Duplicates
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {qLoading ? (
            <Card className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              Loading question verification queue...
            </Card>
          ) : (
            <div className="space-y-3">
              {questions.map((q) => {
                const checked = selectedQIds.includes(q.id);
                return (
                  <Card key={q.id} className="p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSelectedQIds((prev) =>
                              e.target.checked ? [...prev, q.id] : prev.filter((id) => id !== q.id)
                            )
                          }
                          className="w-4 h-4 accent-blue-600 cursor-pointer"
                        />
                        <Badge variant="indigo">{q.uniqueCode}</Badge>
                        <Badge variant={q.isPublished ? 'success' : 'warning'}>
                          {q.isPublished ? 'PUBLISHED' : 'UNPUBLISHED'}
                        </Badge>
                        <Badge
                          variant={
                            q.verificationStatus === 'VERIFIED'
                              ? 'success'
                              : q.verificationStatus === 'REJECTED'
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {q.verificationStatus}
                        </Badge>
                        {q.isDuplicate && <Badge variant="danger">DUPLICATE</Badge>}
                        {!q.answer?.isAnswerAvailable && (
                          <Badge variant="warning">Missing Answer</Badge>
                        )}
                      </div>

                      <span className="text-[11px] font-medium text-slate-500">
                        {q.subject?.name} / {q.topic?.name} · {q.sourceFilename} p.{q.sourcePageNumber}
                      </span>
                    </div>

                    {q.verificationNotes && (
                      <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                        Flag note: {q.verificationNotes}
                      </p>
                    )}

                    <div className="text-xs text-slate-800 dark:text-slate-200">
                      <PlacementMathText content={q.questionText} />
                    </div>

                    {q.media && q.media.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {q.media.map((m, idx) => (
                          <img
                            key={idx}
                            src={m.url}
                            alt="Extracted PDF figure"
                            className="max-h-40 rounded-lg border border-sky-200"
                            loading="lazy"
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-sky-100 dark:border-slate-800 text-xs">
                      <div>
                        <span className="font-bold text-slate-600 dark:text-slate-400">Stored Answer: </span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {q.answer?.answerText || 'Answer Not Available'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <Button size="sm" variant="secondary" onClick={() => openEditQuestion(q)}>
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit / Fix OCR
                        </Button>
                        {!q.isPublished ? (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => handleQuickReview(q.id, 'VERIFY_AND_PUBLISH')}
                          >
                            Verify & Publish
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleQuickReview(q.id, 'UNPUBLISH')}
                          >
                            Unpublish
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => handleQuickReview(q.id, 'REJECT')}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}

              {qPagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-500">
                    Page {qPagination.page} of {qPagination.totalPages} ({qPagination.total} total)
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={qPage <= 1}
                      onClick={() => {
                        const next = qPage - 1;
                        setQPage(next);
                        fetchQuestions({ page: next });
                      }}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={qPage >= qPagination.totalPages}
                      onClick={() => {
                        const next = qPage + 1;
                        setQPage(next);
                        fetchQuestions({ page: next });
                      }}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: LEARNING MATERIALS REVIEW                                     */}
      {/* ==================================================================== */}
      {activeTab === 'MATERIALS' && (
        <div className="space-y-3">
          {matLoading ? (
            <Card className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              Loading study materials...
            </Card>
          ) : (
            materials.map((m) => (
              <Card key={m.id} className="p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="indigo">{m.materialType}</Badge>
                    <Badge variant={m.isPublished ? 'success' : 'warning'}>
                      {m.isPublished ? 'PUBLISHED' : 'UNPUBLISHED'}
                    </Badge>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.title}</h3>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {m.subject?.name} / {m.topic?.name} · {m.sourceFilename} p.{m.sourcePageNumber}
                  </span>
                </div>

                <div className="max-h-40 overflow-y-auto rounded-lg bg-sky-50/40 dark:bg-slate-900 p-3 border border-sky-100 dark:border-slate-800">
                  <PlacementMathText content={m.contentMarkdown} />
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditingMat(m);
                      setMatDraft({ title: m.title, contentMarkdown: m.contentMarkdown });
                    }}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Content
                  </Button>
                  <Button
                    size="sm"
                    variant={m.isPublished ? 'secondary' : 'success'}
                    onClick={async () => {
                      await placementApi.adminUpdateMaterial(m.id, {
                        action: m.isPublished ? 'UNPUBLISH' : 'VERIFY_AND_PUBLISH',
                      });
                      await fetchMaterials(qSourceId);
                      await fetchOverview();
                    }}
                  >
                    {m.isPublished ? 'Unpublish' : 'Verify & Publish'}
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Question Edit & OCR Verification Modal */}
      <Modal
        isOpen={Boolean(editingQ && editDraft)}
        onClose={() => setEditingQ(null)}
        title={editingQ ? `Edit & Verify ${editingQ.uniqueCode}` : ''}
        description={editingQ ? `${editingQ.sourceFilename} · Page ${editingQ.sourcePageNumber}` : ''}
        size="xl"
      >
        {editingQ && editDraft && (
          <div className="space-y-4">
            {editingQ.media && editingQ.media.length > 0 && (
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
                <p className="text-xs font-bold text-blue-800">Original PDF Image Reference:</p>
                <div className="flex flex-wrap gap-3">
                  {editingQ.media.map((m, idx) => (
                    <img key={idx} src={m.url} alt="PDF reference" className="max-h-52 rounded border bg-white" />
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Subject</label>
                <input
                  value={editDraft.subjectName}
                  onChange={(e) => setEditDraft({ ...editDraft, subjectName: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-sky-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Topic</label>
                <input
                  value={editDraft.topicName}
                  onChange={(e) => setEditDraft({ ...editDraft, topicName: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-sky-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Question Type</label>
                <input
                  value={editDraft.questionType}
                  onChange={(e) => setEditDraft({ ...editDraft, questionType: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-sky-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Question Text</label>
              <textarea
                rows={4}
                value={editDraft.questionText}
                onChange={(e) => setEditDraft({ ...editDraft, questionText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-sky-200 text-xs font-mono"
              />
            </div>

            {editDraft.options?.length > 0 && (
              <div className="space-y-2">
                <label className="block text-xs font-bold">Options</label>
                {editDraft.options.map((o: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-7 text-xs font-bold">{o.optionKey}</span>
                    <input
                      value={o.optionText}
                      onChange={(e) => {
                        const next = [...editDraft.options];
                        next[idx] = { ...next[idx], optionText: e.target.value };
                        setEditDraft({ ...editDraft, options: next });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-sky-200 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold mb-1">Correct Option Key (if MCQ)</label>
                <input
                  value={editDraft.correctOptionKey}
                  onChange={(e) => setEditDraft({ ...editDraft, correctOptionKey: e.target.value })}
                  placeholder="A / B / C / D"
                  className="w-full px-3 py-1.5 rounded-lg border border-sky-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Verified Answer Text</label>
                <input
                  value={editDraft.answerText}
                  onChange={(e) => setEditDraft({ ...editDraft, answerText: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-sky-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Explanation / Step-by-Step Solution</label>
              <textarea
                rows={4}
                value={editDraft.explanationText}
                onChange={(e) => setEditDraft({ ...editDraft, explanationText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-sky-200 text-xs font-mono"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-4 text-xs font-semibold">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editDraft.isAnswerAvailable}
                    onChange={(e) => setEditDraft({ ...editDraft, isAnswerAvailable: e.target.checked })}
                  />
                  Answer Available
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editDraft.isPublished}
                    onChange={(e) =>
                      setEditDraft({
                        ...editDraft,
                        isPublished: e.target.checked,
                        verificationStatus: e.target.checked ? 'VERIFIED' : editDraft.verificationStatus,
                      })
                    }
                  />
                  Verified & Published
                </label>
              </div>

              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setEditingQ(null)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveQuestionEdit} loading={savingEdit}>
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Learning Material Modal */}
      <Modal
        isOpen={Boolean(editingMat)}
        onClose={() => setEditingMat(null)}
        title={editingMat ? `Edit Study Material` : ''}
        size="xl"
      >
        {editingMat && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold mb-1">Title</label>
              <input
                value={matDraft.title}
                onChange={(e) => setMatDraft({ ...matDraft, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-sky-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Markdown / KaTeX Content</label>
              <textarea
                rows={10}
                value={matDraft.contentMarkdown}
                onChange={(e) => setMatDraft({ ...matDraft, contentMarkdown: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-sky-200 text-xs font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setEditingMat(null)}>
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  await placementApi.adminUpdateMaterial(editingMat.id, {
                    title: matDraft.title,
                    contentMarkdown: matDraft.contentMarkdown,
                    action: 'VERIFY_AND_PUBLISH',
                  });
                  setEditingMat(null);
                  await fetchMaterials(qSourceId);
                  await fetchOverview();
                }}
              >
                Save & Publish
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
