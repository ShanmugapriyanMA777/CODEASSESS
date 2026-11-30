import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Film,
  Loader2,
  Plus,
  RefreshCw,
  Rocket,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  HardDrive,
  Activity,
} from 'lucide-react';
import {
  whiteboardApi,
  resolveWhiteboardMediaUrl,
  WhiteboardCategory,
  WhiteboardJobRecord,
  WhiteboardLessonRecord,
  WhiteboardLevel,
  WhiteboardTopicCatalogItem,
} from '../../services/whiteboardApi';

const CATEGORIES: Array<{ value: WhiteboardCategory; label: string }> = [
  { value: 'quantitative_aptitude', label: 'Quantitative Aptitude' },
  { value: 'logical_reasoning', label: 'Logical Reasoning' },
  { value: 'verbal_ability', label: 'Verbal Ability' },
  { value: 'data_interpretation', label: 'Data Interpretation' },
  { value: 'programming', label: 'Programming' },
];

export const WhiteboardAdminPanel: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [stats, setStats] = useState<any>(null);
  const [lessons, setLessons] = useState<WhiteboardLessonRecord[]>([]);
  const [jobs, setJobs] = useState<WhiteboardJobRecord[]>([]);
  const [topics, setTopics] = useState<WhiteboardTopicCatalogItem[]>([]);

  const [previewLesson, setPreviewLesson] = useState<WhiteboardLessonRecord | null>(null);

  // Trigger standard lesson form
  const [selectedTopicId, setSelectedTopicId] = useState('percentage');
  const [selectedLevel, setSelectedLevel] = useState<WhiteboardLevel>('beginner');
  const [triggering, setTriggering] = useState(false);

  // Dynamic Topic / RAG creator
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newCategory, setNewCategory] = useState<WhiteboardCategory>('quantitative_aptitude');
  const [newLevel, setNewLevel] = useState<WhiteboardLevel>('beginner');
  const [newPrereqs, setNewPrereqs] = useState('');
  const [newContent, setNewContent] = useState('');
  const [creatingTopic, setCreatingTopic] = useState(false);

  const refreshAll = useCallback(async () => {
    try {
      const [overview, topicList] = await Promise.all([
        whiteboardApi.getAdminOverview(),
        whiteboardApi.listTopics(),
      ]);
      setStats(overview.stats);
      setLessons(overview.standard_lessons || []);
      setJobs(overview.jobs || []);
      setTopics(topicList || []);
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.response?.data?.message || 'Unable to load Whiteboard Admin Studio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Auto-refresh while any job is rendering
  useEffect(() => {
    const active = jobs.some((j) =>
      ['queued', 'retrieving', 'generating_script', 'validating', 'rendering', 'uploading'].includes(j.status)
    );
    if (!active) return;
    const timer = window.setInterval(refreshAll, 3000);
    return () => window.clearInterval(timer);
  }, [jobs, refreshAll]);

  const handleGenerateStandard = async () => {
    const found = topics.find((t) => t.topic_id === selectedTopicId);
    if (!found) return;
    setTriggering(true);
    setToast(null);
    try {
      const job = await whiteboardApi.createVideoJob({
        topic_id: found.topic_id,
        topic: found.topic,
        category: found.category,
        level: selectedLevel,
        mode: 'standard',
      });
      setToast(`Standard video job ${job.id.slice(0, 8)} (${job.status}) queued for ${found.topic}.`);
      await refreshAll();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to trigger standard generation.');
    } finally {
      setTriggering(false);
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || newContent.trim().length < 20) return;
    setCreatingTopic(true);
    setError(null);
    try {
      const slug = newTopicTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      await whiteboardApi.adminCreateTopic({
        topic_id: slug || 'custom-topic',
        topic: newTopicTitle.trim(),
        category: newCategory,
        level: newLevel,
        prerequisites: newPrereqs
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        content: newContent.trim(),
      });
      setToast(`Added dynamic topic "${newTopicTitle.trim()}" to RAG knowledge base!`);
      setSelectedTopicId(slug || 'custom-topic');
      setNewTopicTitle('');
      setNewPrereqs('');
      setNewContent('');
      await refreshAll();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to add dynamic topic.');
    } finally {
      setCreatingTopic(false);
    }
  };

  const handleReviewAction = async (lessonId: string, action: 'approve' | 'publish' | 'reject') => {
    setError(null);
    try {
      if (action === 'approve') await whiteboardApi.adminApproveLesson(lessonId);
      if (action === 'publish') await whiteboardApi.adminPublishLesson(lessonId);
      if (action === 'reject') await whiteboardApi.adminRejectLesson(lessonId);
      setToast(`Lesson ${lessonId.slice(0, 8)} marked ${action}d.`);
      await refreshAll();
    } catch (err: any) {
      setError(err?.response?.data?.detail || `Failed to ${action} lesson.`);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    try {
      await whiteboardApi.retryVideoJob(jobId);
      setToast(`Retried job ${jobId.slice(0, 8)}.`);
      await refreshAll();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Retry failed.');
    }
  };

  if (loading) {
    return (
      <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" /> Loading Whiteboard Studio...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {toast && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} className="font-bold">×</button>
        </div>
      )}

      {/* Metrics Strip */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-blue-600" /> Render Jobs
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {stats.completed_jobs} / {stats.total_jobs}
            </div>
            <div className="text-[11px] text-slate-500">{stats.failed_jobs} failed</div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-600" /> Avg Render Time
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {(stats.avg_render_time_ms / 1000).toFixed(1)}s
            </div>
            <div className="text-[11px] text-slate-500">{stats.approved_rag_chunks} approved RAG chunks</div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-indigo-600" /> Video Storage
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {(stats.storage_bytes / (1024 * 1024)).toFixed(2)} MB
            </div>
            <div className="text-[11px] text-slate-500">Backend: {stats.storage_backend}</div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" /> Student Views
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {stats.student_engagements}
            </div>
            <button
              type="button"
              onClick={refreshAll}
              className="mt-1 inline-flex items-center gap-1 text-[11px] text-blue-600 font-semibold"
            >
              <RefreshCw className="w-3 h-3" /> Refresh Queue
            </button>
          </div>
        </div>
      )}

      {/* Generate Standard Video + Dynamic Subject/Topic Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Generate Standard Pre-Cached Lesson
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Generates a reusable 1080p Manim whiteboard video saved as <code>draft</code> until reviewed & published to all students.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Topic</label>
              <select
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              >
                {topics.map((t) => (
                  <option key={t.topic_id} value={t.topic_id}>
                    {t.topic} ({t.category.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Level</label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as WhiteboardLevel)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGenerateStandard}
            disabled={triggering}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50"
          >
            {triggering ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
            Generate Standard Lesson Draft
          </button>
        </div>

        {/* Dynamic Topic Ingestion without modifying engine code */}
        <form
          onSubmit={handleCreateTopic}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-blue-600" /> Add New Curriculum Topic (Dynamic Engine)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="Topic title (e.g. Dynamic Programming)"
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as WhiteboardCategory)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value as WhiteboardLevel)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Prerequisites (comma separated, e.g. Recursion, Memoization)"
            value={newPrereqs}
            onChange={(e) => setNewPrereqs(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
          />
          <textarea
            required
            rows={2}
            placeholder="Authorized syllabus concepts, formulas, examples & common mistakes..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs"
          />
          <button
            type="submit"
            disabled={creatingTopic}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
          >
            {creatingTopic ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Ingest Topic Into RAG
          </button>
        </form>
      </div>

      {/* Preview Modal / Inline Inspector */}
      {previewLesson && (
        <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold">{previewLesson.title}</h4>
              <span className="text-xs text-slate-400">
                Status: {previewLesson.status} · {previewLesson.duration_seconds}s · {(previewLesson.file_size_bytes / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewLesson(null)}
              className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-semibold"
            >
              Close Preview
            </button>
          </div>
          {previewLesson.video_url && (
            <video
              controls
              crossOrigin="anonymous"
              src={resolveWhiteboardMediaUrl(previewLesson.video_url)}
              className="w-full max-h-[380px] rounded-xl bg-black"
            />
          )}
        </div>
      )}

      {/* Standard Lessons Approval & Publication Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Standard Lessons Review & Cache Governance ({lessons.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-2.5">Lesson</th>
                <th className="px-4 py-2.5">Category / Level</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Duration</th>
                <th className="px-4 py-2.5 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {lessons.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    No standard whiteboard lessons generated yet. Use the generator above!
                  </td>
                </tr>
              ) : (
                lessons.map((l) => (
                  <tr key={l.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{l.title}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {l.category} · {l.level}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          l.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : l.status === 'approved'
                            ? 'bg-blue-100 text-blue-800'
                            : l.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">{l.duration_seconds}s</td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPreviewLesson(l)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 font-medium"
                      >
                        <Eye className="w-3 h-3" /> Preview
                      </button>
                      {l.status !== 'approved' && l.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => handleReviewAction(l.id, 'approve')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-blue-600 text-white font-semibold"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Approve
                        </button>
                      )}
                      {l.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => handleReviewAction(l.id, 'publish')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-600 text-white font-semibold"
                        >
                          <Rocket className="w-3 h-3" /> Publish
                        </button>
                      )}
                      {l.status !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() => handleReviewAction(l.id, 'reject')}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-600 text-white font-semibold"
                        >
                          <XCircle className="w-3 h-3" /> Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Render Queue Monitor */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Recent Background Render Queue ({jobs.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-2">Topic</th>
                <th className="px-4 py-2">Mode</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Progress</th>
                <th className="px-4 py-2">Render Time</th>
                <th className="px-4 py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {jobs.map((j) => (
                <tr key={j.id}>
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">
                    {j.topic} ({j.level})
                  </td>
                  <td className="px-4 py-2.5">{j.mode}</td>
                  <td className="px-4 py-2.5 font-mono">{j.status}</td>
                  <td className="px-4 py-2.5">{j.progress}%</td>
                  <td className="px-4 py-2.5">{j.render_time_ms ? `${(j.render_time_ms / 1000).toFixed(1)}s` : '-'}</td>
                  <td className="px-4 py-2.5 text-right">
                    {j.status === 'failed' && (
                      <button
                        type="button"
                        onClick={() => handleRetryJob(j.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-600 text-white font-semibold"
                      >
                        <RefreshCw className="w-3 h-3" /> Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
