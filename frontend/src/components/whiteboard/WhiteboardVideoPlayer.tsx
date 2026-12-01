import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  HelpCircle,
  Loader2,
  Maximize2,
  MessageSquare,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  Star,
  Subtitles,
  Video,
  AlertCircle,
  History,
  RotateCcw,
  Square,
} from 'lucide-react';
import {
  whiteboardApi,
  resolveWhiteboardMediaUrl,
  getTerminalJobPollError,
  WhiteboardCategory,
  WhiteboardChapter,
  WhiteboardJobRecord,
  WhiteboardLessonHistoryItem,
  WhiteboardLessonRecord,
  WhiteboardLevel,
  WhiteboardRenderEngine,
  WhiteboardTopicMastery,
  WhiteboardTranscriptSegment,
} from '../../services/whiteboardApi';
import { AiMessageRenderer } from '../ai/AiMessageRenderer';
import { aiApi } from '../../services/aiApi';

interface WhiteboardVideoPlayerProps {
  topicId: string;
  topic: string;
  category: WhiteboardCategory;
  initialLevel?: WhiteboardLevel;
  studentContext?: string;
  onPracticeTopic?: () => void;
  compact?: boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

const STAGE_LABELS: Record<string, string> = {
  queued: 'Queued in worker...',
  retrieving: 'Retrieving approved curriculum (RAG)...',
  generating_script: 'Generating whiteboard lesson script...',
  validating: 'Validating schema & math calculations...',
  rendering: 'Rendering Fast HD animated whiteboard & English narration...',
  uploading: 'Securing video & WebVTT captions...',
  completed: 'Video ready!',
  failed: 'Render failed',
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${ss.toString().padStart(2, '0')}`;
}

export const WhiteboardVideoPlayer: React.FC<WhiteboardVideoPlayerProps> = ({
  topicId,
  topic,
  category,
  initialLevel = 'beginner',
  studentContext = '',
  onPracticeTopic,
  compact = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [level, setLevel] = useState<WhiteboardLevel>(initialLevel);
  const [renderEngine, setRenderEngine] = useState<WhiteboardRenderEngine>('auto');
  const [customGap, setCustomGap] = useState<string>(studentContext);
  const [customQuestion, setCustomQuestion] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [standardLessons, setStandardLessons] = useState<WhiteboardLessonRecord[]>([]);
  const [personalizedLessons, setPersonalizedLessons] = useState<WhiteboardLessonRecord[]>([]);
  const [lessonHistory, setLessonHistory] = useState<WhiteboardLessonHistoryItem[]>([]);
  const [activeLesson, setActiveLesson] = useState<WhiteboardLessonRecord | null>(null);
  const [chapters, setChapters] = useState<WhiteboardChapter[]>([]);
  const [segments, setSegments] = useState<WhiteboardTranscriptSegment[]>([]);
  const [mastery, setMastery] = useState<WhiteboardTopicMastery | null>(null);

  const [activeJob, setActiveJob] = useState<WhiteboardJobRecord | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [resumePositionSec, setResumePositionSec] = useState<number | null>(null);
  const lastSavedPosRef = useRef<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [activePanel, setActivePanel] = useState<'chapters' | 'transcript' | 'notes' | 'ask' | 'history'>('chapters');

  // Contextual Ask AI
  const [askQuestion, setAskQuestion] = useState('');
  const [askLoading, setAskLoading] = useState(false);
  const [askHistory, setAskHistory] = useState<
    Array<{ question: string; timestamp_sec: number; answer: string; chapterHeading?: string; sources?: string[] }>
  >([]);

  // Practice micro-check & feedback
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [progressMsg, setProgressMsg] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [clarityOk, setClarityOk] = useState(true);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const loadLessonDetail = useCallback(async (lesson: { id: string }) => {
    try {
      const detail = await whiteboardApi.getLessonChapters(lesson.id);
      setActiveLesson(detail.lesson);
      setChapters(detail.chapters || []);
      setSegments(detail.transcript?.segments || []);
      setFeedbackSent(false);
      lastSavedPosRef.current = 0;
      const savedPos = Number(detail.lesson?.student_progress?.last_position_sec || 0);
      if (savedPos > 3 && !detail.lesson?.student_progress?.is_completed) {
        setResumePositionSec(savedPos);
      } else {
        setResumePositionSec(null);
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.response?.data?.message || 'Failed to load lesson chapters.');
    }
  }, []);

  const refreshHistory = useCallback(async () => {
    try {
      const hist = await whiteboardApi.getLessonHistory(15);
      setLessonHistory(hist);
    } catch {
      // non-blocking
    }
  }, []);

  const fetchTopicVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await whiteboardApi.getTopicVideos(topicId);
      const std = data.published_standard || [];
      const pers = data.personalized || [];
      setStandardLessons(std);
      setPersonalizedLessons(pers);
      setMastery(data.mastery || null);
      void refreshHistory();

      const runningJob = (data.recent_jobs || []).find((j) =>
        ['queued', 'retrieving', 'generating_script', 'validating', 'rendering', 'uploading'].includes(j.status)
      );
      if (runningJob) {
        setActiveJob(runningJob);
        setIsGenerating(true);
      }

      const preferred = std[0] || pers[0] || null;
      if (preferred) {
        await loadLessonDetail(preferred);
      } else {
        setActiveLesson(null);
        setChapters([]);
        setSegments([]);
        setResumePositionSec(null);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to connect to Whiteboard Video Service.');
    } finally {
      setLoading(false);
    }
  }, [topicId, loadLessonDetail, refreshHistory]);

  useEffect(() => {
    fetchTopicVideos();
  }, [fetchTopicVideos]);

  // Poll active video generation job until completed, failed, or unreachable
  useEffect(() => {
    if (!activeJob || !['queued', 'retrieving', 'generating_script', 'validating', 'rendering', 'uploading'].includes(activeJob.status)) {
      return;
    }
    let consecutiveErrors = 0;
    const timer = window.setInterval(async () => {
      try {
        const updated = await whiteboardApi.getVideoJob(activeJob.id);
        consecutiveErrors = 0;
        setActiveJob(updated);
        if (updated.status === 'completed') {
          window.clearInterval(timer);
          setIsGenerating(false);
          if (updated.lesson_id) {
            try {
              const detail = await whiteboardApi.getLessonChapters(updated.lesson_id);
              setActiveLesson(detail.lesson);
              setChapters(detail.chapters || []);
              setSegments(detail.transcript?.segments || []);
            } catch {
              await fetchTopicVideos();
            }
          }
        } else if (updated.status === 'failed' || updated.status === 'cancelled') {
          window.clearInterval(timer);
          setIsGenerating(false);
          if (updated.status === 'failed') {
            setError(updated.error_message || 'Video generation failed.');
          } else {
            setError(updated.error_message || 'Video generation cancelled.');
          }
        }
      } catch (err: any) {
        consecutiveErrors += 1;
        const terminal = getTerminalJobPollError(err, consecutiveErrors);
        if (terminal) {
          window.clearInterval(timer);
          setIsGenerating(false);
          setError(terminal);
        }
      }
    }, 1300);
    return () => window.clearInterval(timer);
  }, [activeJob, fetchTopicVideos]);

  // Sync playback speed & subtitle track mode
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = playbackSpeed;
    if (vid.textTracks && vid.textTracks.length > 0) {
      vid.textTracks[0].mode = subtitlesOn ? 'showing' : 'hidden';
    }
  }, [playbackSpeed, subtitlesOn, activeLesson]);

  const activeChapterIndex = useMemo(() => {
    for (let i = 0; i < chapters.length; i++) {
      if (currentTime >= chapters[i].start_time_sec && currentTime <= chapters[i].end_time_sec) {
        return chapters[i].step_index;
      }
    }
    return 0;
  }, [chapters, currentTime]);

  const handleGenerate = async (mode: 'standard' | 'personalized') => {
    setError(null);
    setIsGenerating(true);
    try {
      const job = await whiteboardApi.createVideoJob({
        topic_id: topicId,
        topic,
        category,
        level,
        mode,
        render_engine: renderEngine,
        student_context: mode === 'personalized' ? customGap || `Need clear intuition and examples for ${topic}` : undefined,
      });
      setActiveJob(job);
      if (job.status === 'completed' && job.lesson_id) {
        setIsGenerating(false);
        await fetchTopicVideos();
      }
    } catch (err: any) {
      setIsGenerating(false);
      setError(err?.response?.data?.detail || err?.response?.data?.message || 'Failed to queue video generation.');
    }
  };

  const handleCustomQuestionGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = customQuestion.trim();
    if (q.length < 2 || isGenerating) return;
    setError(null);
    setIsGenerating(true);
    try {
      const res = await aiApi.createVideoExplain({
        question: q,
        category,
        level,
        renderEngine,
      });
      const job: WhiteboardJobRecord | undefined = res?.data?.job || res?.job;
      if (!job) throw new Error('Unexpected video response');
      setActiveJob(job);
      if (job.status === 'completed' && job.lesson_id) {
        setIsGenerating(false);
        const detail = await whiteboardApi.getLessonChapters(job.lesson_id);
        setActiveLesson(detail.lesson);
        setChapters(detail.chapters || []);
        setSegments(detail.transcript?.segments || []);
      }
    } catch (err: any) {
      setIsGenerating(false);
      setError(err?.response?.data?.message || err?.response?.data?.detail || 'Failed to generate video for question.');
    }
  };

  const handleCancelJob = async () => {
    if (!activeJob) return;
    try {
      const cancelled = await whiteboardApi.cancelVideoJob(activeJob.id);
      setActiveJob(cancelled);
      setIsGenerating(false);
      setError('Video generation cancelled.');
    } catch {
      // non-blocking
    }
  };

  const persistResumeCheckpoint = useCallback(
    async (posSec: number, completed = false) => {
      if (!activeLesson) return;
      try {
        await whiteboardApi.recordProgress(activeLesson.id, {
          topic_id: activeLesson.topic_id || topicId,
          watched_seconds: Math.max(posSec, completed ? activeLesson.duration_seconds : posSec),
          duration_seconds: activeLesson.duration_seconds || 60,
          last_position_sec: posSec,
          completed_chapters: chapters.filter((c) => posSec >= c.start_time_sec).map((c) => c.step_index),
          is_completed: completed,
        });
        void refreshHistory();
      } catch {
        // silent background checkpoint
      }
    },
    [activeLesson, chapters, refreshHistory, topicId]
  );

  const handleRetryJob = async () => {
    if (!activeJob) return;
    setError(null);
    setIsGenerating(true);
    try {
      const retried = await whiteboardApi.retryVideoJob(activeJob.id);
      setActiveJob(retried);
    } catch (err: any) {
      setIsGenerating(false);
      setError(err?.response?.data?.detail || 'Retry failed.');
    }
  };

  const seekTo = (sec: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = Math.max(0, sec);
    vid.play().catch(() => {});
  };

  const handleRecordProgress = async (completed: boolean, practiceCorrect?: boolean) => {
    if (!activeLesson) return;
    try {
      const res = await whiteboardApi.recordProgress(activeLesson.id, {
        topic_id: topicId,
        watched_seconds: Math.max(currentTime, completed ? activeLesson.duration_seconds : currentTime),
        duration_seconds: activeLesson.duration_seconds || 60,
        last_position_sec: currentTime,
        completed_chapters: chapters.filter((c) => currentTime >= c.start_time_sec).map((c) => c.step_index),
        is_completed: completed,
        practice_correct: practiceCorrect,
      });
      setMastery(res.mastery);
      setProgressMsg(res.note);
    } catch {
      // non-blocking
    }
  };

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson || !askQuestion.trim() || askLoading) return;
    const q = askQuestion.trim();
    const ts = videoRef.current ? videoRef.current.currentTime : currentTime;
    videoRef.current?.pause();
    setAskLoading(true);
    try {
      const res = await whiteboardApi.askAiAboutVideo(activeLesson.id, {
        question: q,
        timestamp_sec: ts,
      });
      setAskHistory((prev) => [
        ...prev,
        {
          question: q,
          timestamp_sec: ts,
          answer: res.answer,
          chapterHeading: res.chapter?.heading,
          sources: res.sources,
        },
      ]);
      setAskQuestion('');
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not reach AI Tutor for doubt clarification.');
    } finally {
      setAskLoading(false);
    }
  };

  const handleDownloadNotes = () => {
    if (!activeLesson) return;
    const p = activeLesson.lesson_plan;
    const lines = [
      `# ${activeLesson.title}`,
      `Subject: ${activeLesson.category} | Level: ${activeLesson.level}`,
      '',
      '## Prerequisites',
      ...(activeLesson.prerequisites || []).map((x) => `- ${x}`),
      '',
      '## Learning Objectives',
      ...(activeLesson.learning_objectives || []).map((x) => `- ${x}`),
      '',
      '## Step-by-Step Whiteboard Script',
      ...(p?.steps || []).flatMap((s, idx) => [
        `### Step ${idx + 1}: ${s.heading}`,
        '```',
        s.visual_text,
        '```',
        s.narration,
        '',
      ]),
      '## Common Misconceptions',
      ...(p?.common_misconceptions || []).map((x) => `- ${x}`),
      '',
      '## Revision Summary',
      ...(p?.revision_summary || []).map((x) => `- ${x}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${topicId}_whiteboard_notes.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendFeedback = async () => {
    if (!activeLesson) return;
    try {
      await whiteboardApi.submitFeedback({
        lesson_id: activeLesson.id,
        rating,
        clarity_ok: clarityOk,
        comment: feedbackComment.trim() || undefined,
      });
      setFeedbackSent(true);
    } catch {
      // ignore
    }
  };

  const videoSrc = resolveWhiteboardMediaUrl(activeLesson?.video_url);
  const subtitleSrc = resolveWhiteboardMediaUrl(activeLesson?.subtitle_url);

  return (
    <div className="rounded-2xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#f0f7ff] via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border-b border-sky-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                AI Whiteboard Video Lesson: {topic}
              </h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200">
                Fast HD Whiteboard + English AI Narration
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {standardLessons.length > 0
                ? `${standardLessons.length} approved standard lesson cached`
                : 'Request an on-demand personalized whiteboard video or watch published lessons'}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as WhiteboardLevel)}
            aria-label="Difficulty level"
            className="text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-slate-700 dark:text-slate-200"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            value={renderEngine}
            onChange={(e) => setRenderEngine(e.target.value as WhiteboardRenderEngine)}
            aria-label="Render engine"
            className="text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-slate-700 dark:text-slate-200"
            title="Select hybrid rendering mode"
          >
            <option value="auto">Engine: Auto (Hybrid)</option>
            <option value="fast_hd">Fast HD (1280×720)</option>
            <option value="manim">Manim Math (1080p)</option>
          </select>

          <button
            type="button"
            onClick={() => handleGenerate('standard')}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-100 hover:bg-sky-200 text-blue-800 border border-sky-200 disabled:opacity-50 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            {standardLessons.length > 0 ? 'Watch Standard Lesson' : 'Generate Standard Lesson'}
          </button>

          <button
            type="button"
            onClick={() => handleGenerate('personalized')}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Generate Personalized Lesson
          </button>
        </div>
      </div>

      {/* Custom Question Any-Topic Video Generator + Focus Strip */}
      <div className="px-5 py-3 bg-sky-50/70 dark:bg-slate-950/60 border-b border-sky-100 dark:border-slate-800 space-y-2.5 text-xs">
        <form onSubmit={handleCustomQuestionGenerate} className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-blue-800 whitespace-nowrap">
            Ask Any Question for Video:
          </span>
          <input
            type="text"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            placeholder="Type any question (e.g. Solve 20% of 450, Explain Two Sum, What is Normalization in DBMS...)"
            className="flex-1 min-w-[220px] rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
          />
          <button
            type="submit"
            disabled={isGenerating || customQuestion.trim().length < 2}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold disabled:opacity-50 cursor-pointer transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Explain Question in Video</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <span className="font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
              Your Focus Area:
            </span>
            <input
              type="text"
              value={customGap}
              onChange={(e) => setCustomGap(e.target.value)}
              placeholder={`Optional: e.g. struggle with word problems or recursion in ${topic}`}
              className="flex-1 rounded-md border border-sky-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

        <div className="flex items-center gap-3">
          {mastery && (
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-semibold">
              <span>Topic Mastery: {mastery.mastery_score}%</span>
              {mastery.needs_revision ? (
                <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 text-[10px]">
                  Needs Revision
                </span>
              ) : null}
            </div>
          )}
          {onPracticeTopic && (
            <button
              type="button"
              onClick={onPracticeTopic}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-200 font-semibold border border-indigo-200 dark:border-indigo-800"
            >
              Practice This Topic →
            </button>
          )}
        </div>
        </div>
      </div>

      {/* Active Job / Error Banner */}
      {activeJob && ['queued', 'retrieving', 'generating_script', 'validating', 'rendering', 'uploading'].includes(activeJob.status) && (
        <div className="px-5 py-3 bg-blue-50 dark:bg-blue-950/40 border-b border-blue-200 dark:border-blue-900 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Loader2 className="w-4 h-4 text-blue-600 animate-spin shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between text-xs font-semibold text-blue-900 dark:text-blue-200 mb-1">
                <span>{STAGE_LABELS[activeJob.status] || activeJob.status}</span>
                <span>
                  {activeJob.progress}%
                  {typeof activeJob.estimated_remaining_sec === 'number' && activeJob.estimated_remaining_sec > 0
                    ? ` · ETA ~${activeJob.estimated_remaining_sec}s`
                    : ''}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-blue-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${Math.max(8, activeJob.progress)}%` }}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[11px] font-mono text-blue-700 dark:text-blue-300">
              Job {activeJob.id.slice(0, 8)}
            </span>
            <button
              type="button"
              onClick={handleCancelJob}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold"
              title="Cancel background render job"
            >
              <Square className="w-3 h-3" /> Cancel
            </button>
          </div>
        </div>
      )}

      {activeJob?.status === 'completed' && activeJob.mode === 'standard' && standardLessons.length === 0 && (
        <div className="px-5 py-2.5 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between">
          <span>
            Standard lesson draft rendered successfully and queued in <strong>Admin Whiteboard Studio</strong> for quality approval & publication. Click <strong>Generate Personalized Lesson</strong> to watch immediately!
          </span>
          <button
            type="button"
            onClick={() => handleGenerate('personalized')}
            className="ml-3 px-2.5 py-1 rounded bg-amber-600 text-white font-semibold whitespace-nowrap"
          >
            Watch Personalized Now
          </button>
        </div>
      )}

      {error && (
        <div className="px-5 py-2.5 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          {activeJob?.status === 'failed' || activeJob?.status === 'cancelled' ? (
            <button
              type="button"
              onClick={handleRetryJob}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-600 text-white font-semibold"
            >
              <RefreshCw className="w-3 h-3" /> Retry Render
            </button>
          ) : null}
        </div>
      )}

      {/* Available Lesson Selector Pills (if multiple versions exist) */}
      {(standardLessons.length > 0 || personalizedLessons.length > 0) && (
        <div className="px-5 py-2 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="font-semibold text-slate-500 whitespace-nowrap">Available Videos:</span>
          {standardLessons.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => loadLessonDetail(l)}
              className={`px-2.5 py-1 rounded-full font-medium whitespace-nowrap border transition ${
                activeLesson?.id === l.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              Standard ({l.level}) · {fmtTime(l.duration_seconds)}
            </button>
          ))}
          {personalizedLessons.map((l, idx) => (
            <button
              key={l.id}
              type="button"
              onClick={() => loadLessonDetail(l)}
              className={`px-2.5 py-1 rounded-full font-medium whitespace-nowrap border transition ${
                activeLesson?.id === l.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800'
              }`}
            >
              Personalized #{personalizedLessons.length - idx} ({l.level})
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          Loading whiteboard video workspace...
        </div>
      ) : !activeLesson ? (
        <div className="p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 mx-auto flex items-center justify-center">
            <Video className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            No Published Whiteboard Video Yet for {topic}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            Click <strong>Generate Personalized Lesson</strong> or type any question above to synthesize an animated HD whiteboard explanation with English narration in seconds.
          </p>
          <div className="pt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => handleGenerate('personalized')}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              Create My Personalized Whiteboard Video
            </button>
          </div>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'} gap-0`}>
          {/* Left: Video Player + Controls + Feedback */}
          <div className="lg:col-span-7 p-4 space-y-3 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800">
            <div className="relative rounded-xl overflow-hidden bg-[#eff6ff] border border-sky-200 aspect-video shadow-xs">
              {videoSrc ? (
                <video
                  ref={videoRef}
                  key={videoSrc}
                  src={videoSrc}
                  controls
                  crossOrigin="anonymous"
                  className="w-full h-full object-contain"
                  onTimeUpdate={(e) => {
                    const t = e.currentTarget.currentTime;
                    setCurrentTime(t);
                    if (Math.abs(t - lastSavedPosRef.current) >= 10) {
                      lastSavedPosRef.current = t;
                      void persistResumeCheckpoint(t, false);
                    }
                  }}
                  onPause={(e) => {
                    const t = e.currentTarget.currentTime;
                    lastSavedPosRef.current = t;
                    void persistResumeCheckpoint(t, false);
                  }}
                  onEnded={() => handleRecordProgress(true)}
                >
                  {subtitleSrc && (
                    <track
                      kind="subtitles"
                      src={subtitleSrc}
                      srcLang="en"
                      label="English"
                      default
                    />
                  )}
                </video>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                  Signed playback URL unavailable.
                </div>
              )}
            </div>

              {resumePositionSec !== null && resumePositionSec > 3 && currentTime < 3 && (
                <button
                  type="button"
                  onClick={() => {
                    seekTo(resumePositionSec);
                    setResumePositionSec(null);
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-semibold flex items-center justify-between transition"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" /> Resume watching from {fmtTime(resumePositionSec)}
                  </span>
                  <span className="text-[11px] font-bold">Jump →</span>
                </button>
              )}

            {/* Player Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSubtitlesOn((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-medium ${
                    subtitlesOn
                      ? 'bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/60 dark:border-blue-700 dark:text-blue-200'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600'
                  }`}
                >
                  <Subtitles className="w-3.5 h-3.5" />
                  CC {subtitlesOn ? 'On' : 'Off'}
                </button>

                <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden">
                  {SPEED_OPTIONS.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`px-2 py-1 text-[11px] font-semibold ${
                        playbackSpeed === spd
                          ? 'bg-blue-600 text-white'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => videoRef.current?.requestFullscreen?.()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  title="Fullscreen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadNotes}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium"
                >
                  <Download className="w-3.5 h-3.5" /> Study Notes
                </button>

                <button
                  type="button"
                  onClick={() => handleRecordProgress(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark Watched
                </button>
              </div>
            </div>

            {progressMsg && (
              <div className="text-[11px] px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800">
                {progressMsg}
              </div>
            )}

            {/* Quick Lesson Rating & Clarity Feedback */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">Rate Explanation:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={star <= rating ? 'text-amber-500' : 'text-slate-300 dark:text-slate-600'}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                ))}
                <label className="ml-2 inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={clarityOk}
                    onChange={(e) => setClarityOk(e.target.checked)}
                    className="rounded"
                  />
                  Clear pacing
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Optional feedback..."
                  className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={handleSendFeedback}
                  disabled={feedbackSent}
                  className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
                >
                  {feedbackSent ? 'Thank you!' : 'Send'}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Chapters / Synced Transcript / Notes & Micro-Check / Ask AI / History */}
          <div className="lg:col-span-5 flex flex-col max-h-[540px]">
            <div className="grid grid-cols-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActivePanel('chapters')}
                className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
                  activePanel === 'chapters'
                    ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Chapters
              </button>
              <button
                type="button"
                onClick={() => setActivePanel('transcript')}
                className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
                  activePanel === 'transcript'
                    ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Transcript
              </button>
              <button
                type="button"
                onClick={() => setActivePanel('notes')}
                className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
                  activePanel === 'notes'
                    ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Practice
              </button>
              <button
                type="button"
                onClick={() => setActivePanel('ask')}
                className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
                  activePanel === 'ask'
                    ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" /> Ask AI
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePanel('history');
                  void refreshHistory();
                }}
                className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition ${
                  activePanel === 'history'
                    ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-600 dark:text-slate-400'
                }`}
              >
                <History className="w-3.5 h-3.5" /> History
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-xs">
              {activePanel === 'chapters' && (
                <div className="space-y-2">
                  {chapters.map((ch) => {
                    const isCur = activeChapterIndex === ch.step_index;
                    return (
                      <button
                        key={ch.id || ch.step_index}
                        type="button"
                        onClick={() => seekTo(ch.start_time_sec)}
                        className={`w-full text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                          isCur
                            ? 'bg-sky-50 dark:bg-blue-950/50 border-blue-400 text-blue-900 dark:text-blue-100'
                            : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="font-semibold">
                            {ch.step_index + 1}. {ch.heading}
                          </div>
                          <div className="text-[10px] uppercase tracking-wider opacity-70">{ch.visual_kind}</div>
                        </div>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700">
                          {fmtTime(ch.start_time_sec)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activePanel === 'transcript' && (
                <div className="space-y-2">
                  {segments.map((seg, i) => {
                    const isCur = currentTime >= seg.start && currentTime <= seg.end;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => seekTo(seg.start)}
                        className={`w-full text-left p-2.5 rounded-lg border transition ${
                          isCur
                            ? 'bg-sky-50 dark:bg-blue-950/40 border-blue-400'
                            : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex justify-between text-[10px] font-mono text-blue-600 mb-0.5">
                          <span>{seg.heading}</span>
                          <span>{fmtTime(seg.start)}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{seg.text}</p>
                      </button>
                    );
                  })}
                </div>
              )}

              {activePanel === 'notes' && (
                <div className="space-y-3">
                  {activeLesson.prerequisites?.length > 0 && (
                    <div>
                      <h5 className="font-bold text-slate-800 dark:text-slate-100 mb-1">Prerequisites</h5>
                      <div className="flex flex-wrap gap-1.5">
                        {activeLesson.prerequisites.map((p, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeLesson.lesson_plan?.common_misconceptions?.length ? (
                    <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                      <h5 className="font-bold text-amber-900 dark:text-amber-200 mb-1">Common Mistakes to Avoid</h5>
                      <ul className="list-disc pl-4 space-y-1 text-amber-800 dark:text-amber-300">
                        {activeLesson.lesson_plan.common_misconceptions.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {activeLesson.lesson_plan?.practice_questions?.map((pq, qIdx) => {
                    const chosen = selectedAnswers[qIdx];
                    const isCorrect = chosen && chosen === pq.correct_answer;
                    return (
                      <div key={qIdx} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 space-y-2">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-start gap-1.5">
                          <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                          <span>{pq.question}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {pq.options.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setSelectedAnswers((prev) => ({ ...prev, [qIdx]: opt }));
                                handleRecordProgress(true, opt === pq.correct_answer);
                              }}
                              className={`px-2 py-1.5 rounded-lg border text-left font-medium transition ${
                                chosen === opt
                                  ? opt === pq.correct_answer
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-rose-600 text-white border-rose-600'
                                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {chosen && (
                          <div className={`text-[11px] p-2 rounded-lg ${isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
                            <strong>{isCorrect ? 'Correct!' : `Answer: ${pq.correct_answer}.`}</strong> {pq.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activePanel === 'ask' && (
                <div className="flex flex-col h-full justify-between gap-3">
                  <div className="space-y-2.5">
                    {askHistory.length === 0 ? (
                      <div className="p-3 rounded-xl bg-sky-50 dark:bg-slate-800/60 border border-sky-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                        Pause at any moment and ask a doubt — CodeAssess-SLM automatically reads the whiteboard diagram and spoken narration at <strong>{fmtTime(currentTime)}</strong>!
                      </div>
                    ) : (
                      askHistory.map((item, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="p-2 rounded-lg bg-blue-600 text-white text-right font-medium">
                            <span className="text-[10px] opacity-80 block">
                              Paused at {fmtTime(item.timestamp_sec)} {item.chapterHeading ? `· ${item.chapterHeading}` : ''}
                            </span>
                            {item.question}
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            <AiMessageRenderer content={item.answer} compact />
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleAskAi} className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <input
                      type="text"
                      value={askQuestion}
                      onChange={(e) => setAskQuestion(e.target.value)}
                      placeholder={`Ask a question about this step (${fmtTime(currentTime)})...`}
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={askLoading || !askQuestion.trim()}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50 inline-flex items-center gap-1"
                    >
                      {askLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    </button>
                  </form>
                </div>
              )}

              {activePanel === 'history' && (
                <div className="space-y-2">
                  {lessonHistory.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-500 text-center">
                      No watched or generated whiteboard lessons yet. Generate a lesson to start building your study library.
                    </div>
                  ) : (
                    lessonHistory.map((item) => (
                      <button
                        key={item.lesson_id}
                        type="button"
                        onClick={() => void loadLessonDetail({ id: item.lesson_id })}
                        className={`w-full text-left p-2.5 rounded-xl border transition space-y-1.5 ${
                          activeLesson?.id === item.lesson_id
                            ? 'bg-sky-50 dark:bg-blue-950/50 border-blue-400'
                            : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white truncate">{item.title}</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 shrink-0">
                            {item.is_completed ? 'Completed' : item.last_position_sec > 3 ? `Resume ${fmtTime(item.last_position_sec)}` : `${item.completion_pct}%`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span>{item.category.replace('_', ' ')} · {item.level}</span>
                          <span>{fmtTime(item.duration_seconds)}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(item.is_completed ? 100 : 4, item.completion_pct))}%` }}
                          />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
