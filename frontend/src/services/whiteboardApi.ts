import { api, resolveApiBaseUrl } from './api';

export type WhiteboardCategory =
  | 'quantitative_aptitude'
  | 'logical_reasoning'
  | 'verbal_ability'
  | 'data_interpretation'
  | 'programming'
  | 'general';

export type WhiteboardLevel = 'beginner' | 'intermediate' | 'advanced';
export type WhiteboardMode = 'standard' | 'personalized';
export type WhiteboardRenderEngine = 'auto' | 'fast_hd' | 'manim';

export interface WhiteboardStudentProgress {
  watched_seconds: number;
  last_position_sec: number;
  is_completed: boolean;
  completed_chapters: number[];
}

export interface WhiteboardLessonHistoryItem {
  lesson_id: string;
  lesson_type: 'standard' | 'personalized';
  topic_id: string;
  topic: string;
  category: WhiteboardCategory;
  level: WhiteboardLevel;
  title: string;
  video_url: string | null;
  subtitle_url: string | null;
  duration_seconds: number;
  watched_seconds: number;
  last_position_sec: number;
  completion_pct: number;
  is_completed: boolean;
  updated_at?: string;
}

export interface WhiteboardTopicCatalogItem {
  topic_id: string;
  topic: string;
  category: WhiteboardCategory;
  published_videos: number;
  rag_chunks: number;
}

export interface WhiteboardChapter {
  id: string;
  lesson_id: string;
  lesson_type: string;
  step_index: number;
  heading: string;
  visual_kind: string;
  start_time_sec: number;
  end_time_sec: number;
}

export interface WhiteboardTranscriptSegment {
  step_index: number;
  heading: string;
  start: number;
  end: number;
  text: string;
}

export interface WhiteboardPracticeQuestion {
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

export interface WhiteboardLessonRecord {
  id: string;
  topic_id: string;
  topic?: string;
  topic_key?: string;
  category: WhiteboardCategory;
  level: WhiteboardLevel;
  language: string;
  title: string;
  status?: string;
  lesson_type: 'standard' | 'personalized';
  knowledge_gap_summary?: string;
  video_url: string | null;
  subtitle_url: string | null;
  duration_seconds: number;
  file_size_bytes: number;
  learning_objectives: string[];
  prerequisites: string[];
  student_progress?: WhiteboardStudentProgress | null;
  lesson_plan?: {
    title?: string;
    prerequisites?: string[];
    learning_objectives?: string[];
    common_misconceptions?: string[];
    practice_questions?: WhiteboardPracticeQuestion[];
    revision_summary?: string[];
    sources?: string[];
    steps?: Array<{
      heading: string;
      narration: string;
      visual_text: string;
      visual_kind: string;
      scene_template: string;
      highlight_terms?: string[];
      actual_duration_sec?: number;
    }>;
  };
  created_at?: string;
  published_at?: string;
}

export interface WhiteboardJobRecord {
  id: string;
  user_id: string;
  topic_id: string;
  topic: string;
  category: WhiteboardCategory;
  level: WhiteboardLevel;
  mode: WhiteboardMode;
  status: string;
  progress: number;
  lesson_id?: string | null;
  video_url?: string | null;
  subtitle_url?: string | null;
  render_time_ms?: number;
  estimated_remaining_sec?: number;
  error_message?: string | null;
  cached?: boolean;
  deduplicated?: boolean;
  dispatch_backend?: string;
  created_at?: string;
}

export interface WhiteboardTopicMastery {
  user_id: string;
  topic_id: string;
  category: string;
  videos_watched: number;
  practice_attempts: number;
  practice_correct: number;
  assessment_score: number;
  repeated_mistakes: number;
  mastery_score: number;
  needs_revision: number | boolean;
  recommended_prerequisite?: string | null;
}

export function resolveWhiteboardMediaUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  const apiBase = resolveApiBaseUrl();
  if (/^https?:\/\//i.test(apiBase)) {
    const origin = new URL(apiBase).origin;
    return `${origin}${url.startsWith('/') ? url : `/${url}`}`;
  }
  return url;
}

export const whiteboardApi = {
  async listTopics(): Promise<WhiteboardTopicCatalogItem[]> {
    const res = await api.get('/v1/topics');
    return res.data?.data || [];
  },

  async createVideoJob(payload: {
    topic_id: string;
    topic: string;
    category: WhiteboardCategory;
    level: WhiteboardLevel;
    language?: 'English';
    mode: WhiteboardMode;
    render_engine?: WhiteboardRenderEngine;
    student_context?: string;
    question?: string;
    answer_markdown?: string;
  }): Promise<WhiteboardJobRecord> {
    const res = await api.post('/v1/video-jobs', { language: 'English', ...payload });
    return res.data?.data;
  },

  async getVideoJob(jobId: string): Promise<WhiteboardJobRecord> {
    const res = await api.get(`/v1/video-jobs/${encodeURIComponent(jobId)}`);
    return res.data?.data;
  },

  async retryVideoJob(jobId: string): Promise<WhiteboardJobRecord> {
    const res = await api.post(`/v1/video-jobs/${encodeURIComponent(jobId)}/retry`);
    return res.data?.data;
  },

  async cancelVideoJob(jobId: string): Promise<WhiteboardJobRecord> {
    const res = await api.post(`/v1/video-jobs/${encodeURIComponent(jobId)}/cancel`);
    return res.data?.data;
  },

  async getLessonHistory(limit = 25): Promise<WhiteboardLessonHistoryItem[]> {
    const res = await api.get('/v1/lessons/history', { params: { limit } });
    return res.data?.data || [];
  },

  async getTopicVideos(topicId: string): Promise<{
    topic_id: string;
    published_standard: WhiteboardLessonRecord[];
    personalized: WhiteboardLessonRecord[];
    admin_drafts: WhiteboardLessonRecord[];
    recent_jobs: WhiteboardJobRecord[];
    mastery: WhiteboardTopicMastery | null;
  }> {
    const res = await api.get(`/v1/topics/${encodeURIComponent(topicId)}/videos`);
    return res.data?.data;
  },

  async getLessonChapters(lessonId: string): Promise<{
    lesson: WhiteboardLessonRecord;
    chapters: WhiteboardChapter[];
    transcript: {
      full_transcript: string;
      segments: WhiteboardTranscriptSegment[];
      vtt_content: string;
    };
  }> {
    const res = await api.get(`/v1/lessons/${encodeURIComponent(lessonId)}/chapters`);
    return res.data?.data;
  },

  async recordProgress(
    lessonId: string,
    payload: {
      topic_id: string;
      watched_seconds: number;
      duration_seconds: number;
      last_position_sec: number;
      completed_chapters: number[];
      is_completed: boolean;
      assessment_score?: number;
      practice_correct?: boolean;
    }
  ): Promise<{ lesson_id: string; mastery: WhiteboardTopicMastery; note: string }> {
    const res = await api.post(`/v1/lessons/${encodeURIComponent(lessonId)}/progress`, payload);
    return res.data?.data;
  },

  async askAiAboutVideo(
    lessonId: string,
    payload: { question: string; timestamp_sec: number }
  ): Promise<{
    lesson_id: string;
    topic: string;
    timestamp_sec: number;
    chapter: WhiteboardChapter | null;
    transcript_excerpt: string;
    answer: string;
    verified_by: string;
    sources: string[];
  }> {
    const res = await api.post(`/v1/lessons/${encodeURIComponent(lessonId)}/ask-ai`, payload);
    return res.data?.data;
  },

  async submitFeedback(payload: {
    lesson_id: string;
    rating: number;
    clarity_ok: boolean;
    comment?: string;
  }) {
    const res = await api.post('/v1/video-feedback', payload);
    return res.data?.data;
  },

  async getAdminOverview(): Promise<{
    stats: {
      total_jobs: number;
      completed_jobs: number;
      failed_jobs: number;
      avg_render_time_ms: number;
      storage_bytes: number;
      approved_rag_chunks: number;
      student_engagements: number;
      storage_backend: string;
    };
    standard_lessons: WhiteboardLessonRecord[];
    jobs: WhiteboardJobRecord[];
  }> {
    const res = await api.get('/v1/admin/whiteboard/overview');
    return res.data?.data;
  },

  async adminCreateTopic(payload: {
    topic_id: string;
    topic: string;
    category: WhiteboardCategory;
    level: WhiteboardLevel;
    content: string;
    prerequisites: string[];
    source?: string;
  }) {
    const res = await api.post('/v1/admin/topics', payload);
    return res.data?.data;
  },

  async adminApproveLesson(lessonId: string) {
    const res = await api.post(`/v1/admin/lessons/${encodeURIComponent(lessonId)}/approve`, {});
    return res.data?.data;
  },

  async adminPublishLesson(lessonId: string) {
    const res = await api.post(`/v1/admin/lessons/${encodeURIComponent(lessonId)}/publish`, {});
    return res.data?.data;
  },

  async adminRejectLesson(lessonId: string) {
    const res = await api.post(`/v1/admin/lessons/${encodeURIComponent(lessonId)}/reject`, {});
    return res.data?.data;
  },
};

export function getTerminalJobPollError(err: any, consecutiveErrors: number): string | null {
  const status = err?.response?.status;
  if (status === 404) {
    return 'Video render job expired or worker restarted. Please click Generate Video again.';
  }
  if (consecutiveErrors >= 5) {
    return (
      err?.response?.data?.message ||
      err?.response?.data?.detail ||
      'Whiteboard worker became unreachable while rendering. Please retry.'
    );
  }
  return null;
}
