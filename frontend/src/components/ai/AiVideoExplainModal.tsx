import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Video,
  X,
  Sparkles,
  Loader2,
  Play,
  Download,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  FileText,
  Square,
  Subtitles,
} from 'lucide-react';
import { aiApi } from '../../services/aiApi';
import {
  whiteboardApi,
  resolveWhiteboardMediaUrl,
  getTerminalJobPollError,
  WhiteboardChapter,
  WhiteboardJobRecord,
  WhiteboardLessonRecord,
  WhiteboardLevel,
  WhiteboardRenderEngine,
} from '../../services/whiteboardApi';

interface AiVideoExplainModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuestion?: string;
  initialAnswerMarkdown?: string;
  initialCategory?: string;
  autoStart?: boolean;
}

const STAGE_LABELS: Record<string, string> = {
  queued: 'Queued in fast video worker...',
  retrieving: 'Gathering curriculum formulas & context...',
  generating_script: 'Structuring animated whiteboard steps...',
  validating: 'Verifying math & code logic...',
  rendering: 'Rendering HD whiteboard & English voiceover...',
  uploading: 'Finalizing stream & WebVTT subtitles...',
  completed: 'Whiteboard video ready!',
  failed: 'Generation failed',
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${ss.toString().padStart(2, '0')}`;
}

export const AiVideoExplainModal: React.FC<AiVideoExplainModalProps> = ({
  isOpen,
  onClose,
  initialQuestion = '',
  initialAnswerMarkdown = '',
  initialCategory = '',
  autoStart = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const autoTriggeredRef = useRef(false);
  const prevOpenRef = useRef(false);

  const [question, setQuestion] = useState(initialQuestion);
  const [level, setLevel] = useState<WhiteboardLevel>('beginner');
  const [renderEngine, setRenderEngine] = useState<WhiteboardRenderEngine>('auto');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [subtitlesOn, setSubtitlesOn] = useState<boolean>(true);
  const [answerMarkdown, setAnswerMarkdown] = useState(initialAnswerMarkdown);
  const [job, setJob] = useState<WhiteboardJobRecord | null>(null);
  const [lesson, setLesson] = useState<WhiteboardLessonRecord | null>(null);
  const [chapters, setChapters] = useState<WhiteboardChapter[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = playbackSpeed;
    if (vid.textTracks && vid.textTracks.length > 0) {
      vid.textTracks[0].mode = subtitlesOn ? 'showing' : 'hidden';
    }
  }, [playbackSpeed, subtitlesOn, lesson]);

  const loadCompletedLesson = useCallback(async (lessonId: string) => {
    try {
      const detail = await whiteboardApi.getLessonChapters(lessonId);
      setLesson(detail.lesson);
      setChapters(detail.chapters || []);
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.response?.data?.message || 'Failed to load rendered video.');
    }
  }, []);

  const startVideoGeneration = useCallback(
    async (qOverride?: string, ansOverride?: string) => {
      const cleanQ = (qOverride ?? question).trim();
      if (cleanQ.length < 2) {
        setError('Please enter any question or topic (at least 2 characters).');
        return;
      }
      setError(null);
      setLesson(null);
      setChapters([]);
      setIsGenerating(true);

      try {
        const res = await aiApi.createVideoExplain({
          question: cleanQ,
          answerMarkdown: (ansOverride ?? answerMarkdown) || undefined,
          category: initialCategory || undefined,
          level,
          renderEngine,
        });
        const createdJob: WhiteboardJobRecord | undefined = res?.data?.job || res?.job;
        if (!createdJob) {
          throw new Error('Unexpected response from video explainer endpoint');
        }
        setJob(createdJob);
        if (createdJob.status === 'completed' && createdJob.lesson_id) {
          setIsGenerating(false);
          await loadCompletedLesson(createdJob.lesson_id);
        }
      } catch (err: any) {
        setIsGenerating(false);
        setError(err?.response?.data?.message || err?.response?.data?.detail || err?.message || 'Unable to generate video.');
      }
    },
    [question, answerMarkdown, initialCategory, level, renderEngine, loadCompletedLesson]
  );

  const handleCancelJob = async () => {
    if (!job) return;
    try {
      const cancelled = await whiteboardApi.cancelVideoJob(job.id);
      setJob(cancelled);
      setIsGenerating(false);
      setError('Video generation cancelled.');
    } catch {
      // non-blocking
    }
  };

  const startGenRef = useRef(startVideoGeneration);
  startGenRef.current = startVideoGeneration;

  // Sync props ONLY when modal opens so user typing is never wiped
  useEffect(() => {
    if (!isOpen) {
      prevOpenRef.current = false;
      autoTriggeredRef.current = false;
      return;
    }
    if (!prevOpenRef.current) {
      prevOpenRef.current = true;
      setQuestion(initialQuestion || '');
      setAnswerMarkdown(initialAnswerMarkdown || '');
      setError(null);
      window.setTimeout(() => textareaRef.current?.focus(), 40);
      if (autoStart && (initialQuestion || '').trim().length >= 2 && !autoTriggeredRef.current) {
        autoTriggeredRef.current = true;
        void startGenRef.current(initialQuestion, initialAnswerMarkdown);
      }
    }
  }, [isOpen, initialQuestion, initialAnswerMarkdown, autoStart]);

  // Fast polling while active job finishes, failing cleanly if job is lost or worker restarts
  useEffect(() => {
    if (
      !isOpen ||
      !job ||
      !['queued', 'retrieving', 'generating_script', 'validating', 'rendering', 'uploading'].includes(job.status)
    ) {
      return;
    }
    let consecutiveErrors = 0;
    const timer = window.setInterval(async () => {
      try {
        const updated = await whiteboardApi.getVideoJob(job.id);
        consecutiveErrors = 0;
        setJob(updated);
        if (updated.status === 'completed') {
          window.clearInterval(timer);
          setIsGenerating(false);
          if (updated.lesson_id) {
            await loadCompletedLesson(updated.lesson_id);
          }
        } else if (updated.status === 'failed' || updated.status === 'cancelled') {
          window.clearInterval(timer);
          setIsGenerating(false);
          setError(updated.error_message || (updated.status === 'cancelled' ? 'Video generation cancelled.' : 'Video generation failed.'));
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
  }, [isOpen, job, loadCompletedLesson]);

  if (!isOpen) return null;

  const videoSrc = resolveWhiteboardMediaUrl(lesson?.video_url);
  const subtitleSrc = resolveWhiteboardMediaUrl(lesson?.subtitle_url);

  const handleDownloadNotes = () => {
    if (!lesson) return;
    const plan = lesson.lesson_plan;
    const lines = [
      `# ${lesson.title || lesson.topic}`,
      `Question: ${question}`,
      '',
      '## Key Takeaways',
      ...(plan?.revision_summary || []).map((r: string) => `- ${r}`),
      '',
      '## Step-by-Step Breakdown',
      ...(plan?.steps || []).map((s, idx: number) => `### Step ${idx + 1}: ${s.heading}\n${s.visual_text}\n\nNarration: ${s.narration}\n`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whiteboard-notes-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-sky-950/35 backdrop-blur-xs">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-slate-700 shadow-2xl shadow-blue-900/20 overflow-hidden animate-popover-inside-out">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#eff6ff] via-white to-sky-50 border-b border-sky-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Video className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  AI Whiteboard Video Generator
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                  Fast HD + English Voiceover
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                Generate a step-by-step narrated whiteboard video for any question across Aptitude, Coding, CS & more.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-sky-100/70 transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Question & Level Controls */}
          <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-3">
            <label className="block text-[11px] font-black uppercase tracking-wider text-blue-800">
              Question or Topic to Explain Visually
            </label>
            <textarea
              ref={textareaRef}
              autoFocus
              rows={2}
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                if (answerMarkdown) setAnswerMarkdown('');
              }}
              placeholder="Enter any question (e.g. Solve 3x + 7 = 22, Explain Binary Search in Python, DBMS Normalization 1NF to 3NF, Subject-Verb Agreement rules...)"
              className="w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600">Level:</span>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as WhiteboardLevel)}
                  className="text-xs font-semibold rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-slate-700"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
                <select
                  value={renderEngine}
                  onChange={(e) => setRenderEngine(e.target.value as WhiteboardRenderEngine)}
                  className="text-xs font-semibold rounded-xl border border-sky-200 bg-white px-3 py-1.5 text-slate-700"
                  title="Hybrid rendering engine"
                >
                  <option value="auto">Engine: Auto (Hybrid)</option>
                  <option value="fast_hd">Fast HD (1280×720)</option>
                  <option value="manim">Manim Math (1080p)</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => void startVideoGeneration()}
                disabled={isGenerating || question.trim().length < 2}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-sm disabled:opacity-50 transition cursor-pointer"
              >
                {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{isGenerating ? 'Generating Video...' : lesson ? 'Regenerate Video' : 'Generate Whiteboard Video'}</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Active Render Progress */}
          {isGenerating && job && (
            <div className="p-4 rounded-2xl bg-blue-50/70 border border-sky-200 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-blue-900">
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  {STAGE_LABELS[job.status] || job.status}
                </span>
                <div className="flex items-center gap-2">
                  <span>
                    {job.progress}%
                    {typeof job.estimated_remaining_sec === 'number' && job.estimated_remaining_sec > 0
                      ? ` · ETA ~${job.estimated_remaining_sec}s`
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCancelJob()}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold"
                  >
                    <Square className="w-3 h-3" /> Cancel
                  </button>
                </div>
              </div>
              <div className="w-full h-2 rounded-full bg-sky-200 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300"
                  style={{ width: `${Math.max(8, job.progress)}%` }}
                />
              </div>
            </div>
          )}

          {/* Rendered Video Player + Chapters */}
          {lesson && videoSrc && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
              <div className="lg:col-span-8 space-y-2.5">
                <div className="rounded-2xl overflow-hidden border border-sky-200 bg-sky-50 aspect-video shadow-sm">
                  <video
                    ref={videoRef}
                    key={videoSrc}
                    src={videoSrc}
                    controls
                    autoPlay
                    crossOrigin="anonymous"
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    className="w-full h-full object-contain"
                  >
                    {subtitleSrc && (
                      <track kind="subtitles" src={subtitleSrc} srcLang="en" label="English" default />
                    )}
                  </video>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{fmtTime(lesson.duration_seconds)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubtitlesOn((v) => !v)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold ${
                        subtitlesOn ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-slate-300 text-slate-600'
                      }`}
                    >
                      <Subtitles className="w-3.5 h-3.5" /> CC {subtitlesOn ? 'On' : 'Off'}
                    </button>
                    <div className="inline-flex items-center rounded-lg border border-sky-200 overflow-hidden">
                      {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setPlaybackSpeed(spd)}
                          className={`px-2 py-1 text-[11px] font-bold ${
                            playbackSpeed === spd ? 'bg-blue-600 text-white' : 'bg-white text-slate-600'
                          }`}
                        >
                          {spd}x
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadNotes}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-blue-700 border border-sky-200 font-bold cursor-pointer transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Study Notes</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-2xl border border-sky-100 bg-sky-50/40 p-3 flex flex-col max-h-[340px]">
                <div className="flex items-center gap-1.5 text-xs font-black text-blue-900 pb-2 border-b border-sky-100">
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  <span>Whiteboard Chapters ({chapters.length})</span>
                </div>
                <div className="flex-1 overflow-y-auto pt-2 space-y-1.5">
                  {chapters.map((ch) => {
                    const active = currentTime >= ch.start_time_sec && currentTime <= ch.end_time_sec;
                    return (
                      <button
                        key={ch.step_index}
                        type="button"
                        onClick={() => {
                          if (!videoRef.current) return;
                          videoRef.current.currentTime = ch.start_time_sec;
                          void videoRef.current.play().catch(() => {});
                        }}
                        className={`w-full text-left p-2.5 rounded-xl border text-xs transition cursor-pointer ${
                          active
                            ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                            : 'bg-white border-sky-100 text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span className="truncate">
                            {ch.step_index + 1}. {ch.heading}
                          </span>
                          <span className={`text-[10px] shrink-0 ${active ? 'text-sky-100' : 'text-blue-600'}`}>
                            {fmtTime(ch.start_time_sec)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {chapters.length === 0 && (
                    <div className="p-3 text-xs text-slate-500 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span>Chapters loaded with video timeline.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!lesson && !isGenerating && (
            <div className="p-6 rounded-2xl border border-dashed border-sky-200 bg-sky-50/30 text-center space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-sky-100 text-blue-600 mx-auto flex items-center justify-center">
                <Play className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-700">
                Type any question above and click Generate Whiteboard Video
              </p>
              <p className="text-[11px] text-slate-500">
                Works offline/locally for equations, word problems, algorithms, DBMS, OS, networking, grammar, and general concepts.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
