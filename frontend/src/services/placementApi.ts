import { api } from './api';

export interface PlacementQuestionOption {
  id?: string;
  optionKey: string;
  optionText: string;
  isCorrect?: boolean;
  orderIndex: number;
}

export interface PlacementQuestionItem {
  id: string;
  uniqueCode: string;
  subjectId: string;
  subjectName?: string;
  subject?: { id: string; name: string };
  topicId: string;
  topicName?: string;
  topic?: { id: string; name: string };
  subtopicId?: string | null;
  subtopicName?: string | null;
  questionText: string;
  questionType: string;
  sharedContext?: string | null;
  companyTag: string;
  sourceFilename: string;
  sourcePageNumber: number;
  questionNumberInSource?: string | null;
  formula?: string | null;
  codeSnippet?: string | null;
  media?: Array<{ url: string; page?: number; width?: number; height?: number; ocrText?: string }>;
  verificationStatus: string;
  verificationNotes?: string;
  isDuplicate?: boolean;
  isPublished?: boolean;
  isAnswerAvailable: boolean;
  options: PlacementQuestionOption[];
  attempted?: boolean;
  lastAttempt?: {
    selectedAnswer: string;
    isCorrect: boolean | null;
    attemptedAt: string;
  } | null;
  correctOptionKey?: string | null;
  answerText?: string;
  explanationText?: string;
  formulaUsed?: string | null;
  shortcutMethod?: string | null;
  sampleAnswers?: string[];
  answer?: {
    answerText: string;
    correctOptionKey?: string | null;
    isAnswerAvailable: boolean;
  } | null;
  explanation?: {
    explanationText: string;
    formulaUsed?: string | null;
  } | null;
}

export interface PlacementLearningMaterial {
  id: string;
  title: string;
  materialType: string;
  contentMarkdown: string;
  formulas: string[];
  tables: any[];
  examples: string[];
  media: Array<{ url: string; ocrText?: string }>;
  sourceFilename: string;
  sourcePageNumber: number;
  verificationStatus: string;
  isPublished?: boolean;
  subject?: { id: string; name: string };
  topic?: { id: string; name: string };
}

export interface PlacementPdfSource {
  id: string;
  filename: string;
  fileHash: string;
  fileSizeBytes: number;
  companyTag: string;
  documentType: string;
  totalPages: number;
  pagesProcessed: number;
  questionsIdentified: number;
  questionsDigitized: number;
  questionsVerified: number;
  questionsNeedingManualFix: number;
  questionsMissingAnswer: number;
  duplicateCount: number;
  learningMaterialsCount: number;
  extractionStatus: string;
  createdAt: string;
}

export const placementApi = {
  // Student APIs
  async getDashboard() {
    const res = await api.get('/placement-training/dashboard');
    return res.data;
  },

  async getTopicDetail(
    topicId: string,
    params?: { mode?: 'learning' | 'practice'; company?: string; questionType?: string; search?: string; page?: number; limit?: number }
  ) {
    const res = await api.get(`/placement-training/topics/${encodeURIComponent(topicId)}`, { params });
    return res.data;
  },

  async searchQuestions(params?: {
    mode?: 'learning' | 'practice';
    subjectId?: string;
    topicId?: string;
    company?: string;
    questionType?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const res = await api.get('/placement-training/questions', { params });
    return res.data;
  },

  async submitAnswer(questionId: string, selectedAnswer: string, mode: 'LEARNING' | 'PRACTICE' = 'PRACTICE', timeSpentSeconds = 0) {
    const res = await api.post(`/placement-training/questions/${encodeURIComponent(questionId)}/submit`, {
      selectedAnswer,
      mode,
      timeSpentSeconds,
    });
    return res.data;
  },

  async markLearningComplete(topicId: string) {
    const res = await api.post(`/placement-training/topics/${encodeURIComponent(topicId)}/complete-learning`);
    return res.data;
  },

  async startTest(params: { mode: 'TOPIC_TEST' | 'FULL_ASSESSMENT'; topicId?: string; subjectId?: string; companyTag?: string; count?: number }) {
    const res = await api.post('/placement-training/tests/start', params);
    return res.data;
  },

  async submitTest(payload: {
    title: string;
    mode: 'TOPIC_TEST' | 'FULL_ASSESSMENT';
    subjectId?: string;
    topicId?: string;
    answers: Record<string, string>;
    questionIds: string[];
    timeTakenSeconds: number;
  }) {
    const res = await api.post('/placement-training/tests/submit', payload);
    return res.data;
  },

  async getTestResults() {
    const res = await api.get('/placement-training/results');
    return res.data;
  },

  // Admin APIs
  async adminGetOverview() {
    const res = await api.get('/placement-training/admin/overview');
    return res.data;
  },

  async adminUploadFiles(files: File[]) {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    const res = await api.post('/placement-training/admin/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async adminListQuestions(params?: {
    filter?: string;
    pdfSourceId?: string;
    subjectId?: string;
    topicId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const res = await api.get('/placement-training/admin/questions', { params });
    return res.data;
  },

  async adminUpdateQuestion(id: string, payload: Record<string, any>) {
    const res = await api.put(`/placement-training/admin/questions/${encodeURIComponent(id)}`, payload);
    return res.data;
  },

  async adminReviewQuestion(
    id: string,
    action: 'VERIFY' | 'VERIFY_AND_PUBLISH' | 'PUBLISH' | 'UNPUBLISH' | 'REJECT' | 'MARK_NEEDS_VERIFICATION'
  ) {
    const res = await api.post(`/placement-training/admin/questions/${encodeURIComponent(id)}/review`, { action });
    return res.data;
  },

  async adminBulkReview(
    ids: string[],
    action: 'VERIFY_AND_PUBLISH' | 'UNPUBLISH' | 'REJECT' | 'DELETE_DUPLICATES'
  ) {
    const res = await api.post('/placement-training/admin/questions/bulk-action', { ids, action });
    return res.data;
  },

  async adminListMaterials(pdfSourceId?: string) {
    const res = await api.get('/placement-training/admin/materials', {
      params: pdfSourceId ? { pdfSourceId } : undefined,
    });
    return res.data;
  },

  async adminUpdateMaterial(id: string, payload: Record<string, any>) {
    const res = await api.put(`/placement-training/admin/materials/${encodeURIComponent(id)}`, payload);
    return res.data;
  },

  async adminDeletePdfSource(id: string) {
    const res = await api.delete(`/placement-training/admin/pdfs/${encodeURIComponent(id)}`);
    return res.data;
  },
};
