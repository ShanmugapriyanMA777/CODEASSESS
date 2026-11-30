import { api } from './api';
import { AiPageContext, TeachingMode } from '../contexts/AiContext';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export interface AiCitation {
  chunkId: string;
  documentId: string;
  title: string;
  category: string;
  topic?: string | null;
  pageNumber?: number | null;
  sourceDocument: string;
  score: number;
  snippet: string;
}

export interface ToolBadge {
  toolName: string;
  success: boolean;
  summary: string;
  latencyMs: number;
}

export interface PracticeBlockQuestion {
  id: string;
  category: string;
  subCategory: string;
  difficulty: string;
  question: string;
  options: { id: string; text: string }[];
}

export interface TutorMessageDto {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system' | 'tool';
  content: string;
  mode?: string | null;
  citationsJson?: string | null;
  toolCallsJson?: string | null;
  interactiveBlocksJson?: string | null;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  estimatedCostUsd?: number;
  model?: string | null;
  latencyMs?: number;
  createdAt: string;
  attachments?: any[];
  feedback?: { rating: 'UP' | 'DOWN'; comment?: string | null } | null;
}

export interface TutorConversationDto {
  id: string;
  title: string;
  mode: TeachingMode;
  contextJson?: string | null;
  isPinned: boolean;
  lastMessageAt: string;
  createdAt: string;
  _count?: { messages: number };
  messages?: TutorMessageDto[];
}

export interface StreamHandlers {
  onMeta?: (meta: { intent: any; citations: AiCitation[]; conversationId: string }) => void;
  onToolStart?: (toolName: string) => void;
  onToolDone?: (tool: ToolBadge) => void;
  onToken?: (delta: string) => void;
  onDone?: (payload: {
    conversationId: string;
    message: TutorMessageDto;
    citations: AiCitation[];
    intent: any;
    toolExecutions: ToolBadge[];
    usage: any;
  }) => void;
  onError?: (err: { code?: string; message: string }) => void;
}

export const aiApi = {
  getStatus: async () => (await api.get('/ai/status')).data,

  streamChat: async (
    params: {
      conversationId?: string | null;
      message: string;
      mode?: TeachingMode;
      pageContext?: AiPageContext | null;
      attachmentIds?: string[];
    },
    handlers: StreamHandlers,
    signal?: AbortSignal
  ) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        conversationId: params.conversationId || undefined,
        message: params.message,
        mode: params.mode || 'EXPLAIN',
        pageContext: params.pageContext || undefined,
        attachmentIds: params.attachmentIds || [],
        stream: true,
      }),
      signal,
    });

    if (!response.ok) {
      let msg = `Server returned HTTP ${response.status}`;
      try {
        const j = await response.json();
        msg = j.message || msg;
      } catch (_) {}
      handlers.onError?.({ code: 'HTTP_ERROR', message: msg });
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      handlers.onError?.({ code: 'STREAM_UNAVAILABLE', message: 'Readable stream not available.' });
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split('\n\n');
      buffer = frames.pop() || '';

      for (const frame of frames) {
        const lines = frame.split('\n');
        let eventName = 'message';
        let dataLine = '';
        for (const l of lines) {
          if (l.startsWith('event:')) eventName = l.slice(6).trim();
          else if (l.startsWith('data:')) dataLine += l.slice(5).trim();
        }
        if (!dataLine) continue;
        try {
          const payload = JSON.parse(dataLine);
          if (eventName === 'meta') handlers.onMeta?.(payload);
          else if (eventName === 'tool_start') handlers.onToolStart?.(payload.toolName);
          else if (eventName === 'tool_done') handlers.onToolDone?.(payload);
          else if (eventName === 'token') handlers.onToken?.(payload.delta || '');
          else if (eventName === 'done') handlers.onDone?.(payload);
          else if (eventName === 'error') handlers.onError?.(payload);
        } catch (_) {}
      }
    }
  },

  listConversations: async (search = '') =>
    (await api.get('/ai/conversations', { params: search ? { search } : {} })).data,

  getConversation: async (id: string) => (await api.get(`/ai/conversations/${id}`)).data,

  updateConversation: async (id: string, body: { title?: string; isPinned?: boolean; mode?: TeachingMode }) =>
    (await api.put(`/ai/conversations/${id}`, body)).data,

  deleteConversation: async (id: string) => (await api.delete(`/ai/conversations/${id}`)).data,

  uploadFile: async (file: File, conversationId?: string | null, category?: string) => {
    const fd = new FormData();
    fd.append('file', file);
    if (conversationId) fd.append('conversationId', conversationId);
    if (category) fd.append('category', category);
    return (
      await api.post('/ai/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ).data;
  },

  submitFeedback: async (messageId: string, rating: 'UP' | 'DOWN', category?: string, comment?: string) =>
    (await api.post('/ai/feedback', { messageId, rating, category, comment })).data,

  getStudentContext: async () => (await api.get('/ai/student-context')).data,

  updateMemory: async (body: {
    preferredDifficulty?: string;
    preferredStyle?: string;
    learningGoals?: string[];
    targetCompanies?: string[];
    dailyStudyMinutes?: number;
  }) => (await api.put('/ai/memory', body)).data,

  getRecommendations: async () => (await api.get('/ai/recommendations')).data,

  updateRecommendation: async (id: string, body: { isDismissed?: boolean; isCompleted?: boolean }) =>
    (await api.put(`/ai/recommendations/${id}`, body)).data,

  evaluatePractice: async (questionId: string, selectedOption: string) =>
    (await api.post('/ai/practice/evaluate', { questionId, selectedOption })).data,

  listNotes: async () => (await api.get('/ai/notes')).data,
  createNote: async (body: { title: string; content: string; category?: string; topic?: string; sourceMessageId?: string }) =>
    (await api.post('/ai/notes', body)).data,
  deleteNote: async (id: string) => (await api.delete(`/ai/notes/${id}`)).data,

  listBookmarks: async () => (await api.get('/ai/bookmarks')).data,
  toggleBookmark: async (body: {
    itemType: 'QUESTION' | 'APTITUDE' | 'AI_ANSWER' | 'LESSON' | 'FORMULA';
    referenceId: string;
    title: string;
    content?: string;
    category?: string;
    topic?: string;
  }) => (await api.post('/ai/bookmarks', body)).data,

  // Admin AI Management
  adminListDocuments: async () => (await api.get('/ai/admin/documents')).data,
  adminUploadDocument: async (formData: FormData) =>
    (
      await api.post('/ai/admin/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ).data,
  adminSyncPlatform: async () => (await api.post('/ai/admin/documents/sync-platform')).data,
  adminReindexDocument: async (id: string) => (await api.post(`/ai/admin/documents/${id}/reindex`)).data,
  adminDeleteDocument: async (id: string) => (await api.delete(`/ai/admin/documents/${id}`)).data,
  adminInspectRetrieval: async (body: { query: string; category?: string; difficulty?: string; topK?: number; minScore?: number }) =>
    (await api.post('/ai/admin/search-inspect', body)).data,
  adminGetUsage: async () => (await api.get('/ai/admin/usage')).data,
  adminGetCategories: async () => (await api.get('/ai/admin/categories')).data,
  adminAddCategory: async (body: { name: string; description?: string }) =>
    (await api.post('/ai/admin/categories', body)).data,
  adminUpdateCategory: async (id: string, body: { name?: string; description?: string; isEnabled?: boolean }) =>
    (await api.put(`/ai/admin/categories/${id}`, body)).data,
  adminDeleteCategory: async (id: string) => (await api.delete(`/ai/admin/categories/${id}`)).data,

  // CodeAssess-SLM Specialized Endpoints
  getSlmHealth: async () => (await api.get('/ai/health')).data,
  getSlmModelInfo: async () => (await api.get('/ai/model-info')).data,
  explainCode: async (body: { code: string; language?: string; question?: string }) =>
    (await api.post('/ai/explain-code', body)).data,
  debugCode: async (body: { code: string; language?: string; error_message?: string; stdin?: string }) =>
    (await api.post('/ai/debug-code', body)).data,
  generateCode: async (body: { prompt: string; language?: string }) =>
    (await api.post('/ai/generate-code', body)).data,
  solveAptitude: async (body: { question: string; category?: string }) =>
    (await api.post('/ai/solve-aptitude', body)).data,
  generatePractice: async (body: { domain?: string; topic?: string; difficulty?: string; count?: number }) =>
    (await api.post('/ai/generate-practice', body)).data,
  evaluateAnswer: async (body: {
    question: string;
    student_answer: string;
    expected_answer?: string;
    question_id?: string;
    domain?: string;
    topic?: string;
  }) => (await api.post('/ai/evaluate-answer', body)).data,
  evaluateCode: async (body: {
    language: string;
    code: string;
    test_cases?: { input?: string; expected_output?: string }[];
    topic?: string;
  }) => (await api.post('/ai/evaluate-code', body)).data,
  getLearningProgress: async () => (await api.get('/ai/analytics/progress')).data,
  listSavedExplanations: async () => (await api.get('/ai/saved-explanations')).data,
  saveExplanation: async (body: { title: string; domain?: string; topic?: string; content: string }) =>
    (await api.post('/ai/saved-explanations', body)).data,
  createVideoExplain: async (body: {
    question: string;
    answerMarkdown?: string;
    category?: string;
    level?: 'beginner' | 'intermediate' | 'advanced';
    renderEngine?: 'auto' | 'fast_hd' | 'manim';
  }) => (await api.post('/ai/video-explain', body)).data,

  // Week 4 Learning Intelligence, Adaptive Practice & Study Planner
  getLearningIntelligence: async (studentId?: string) =>
    (await api.get('/ai/learning/intelligence', { params: studentId ? { studentId } : undefined })).data,

  generateAdaptivePracticeSession: async (body: { count?: number; focusTopicId?: string } = {}) =>
    (await api.post('/ai/learning/practice/session', body)).data,

  getPersonalizedStudyPlan: async (dailyMinutes?: number) =>
    (
      await api.get('/ai/learning/study-plan', {
        params: dailyMinutes ? { dailyMinutes } : undefined,
      })
    ).data,
};
