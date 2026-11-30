import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { aiChatRateLimiter, aiUploadRateLimiter } from '../middleware/aiRateLimit.js';
import { MAX_UPLOAD_BYTES } from '../services/ai/documentParserService.js';
import {
  getAiStatus,
  chatWithTutor,
  listConversations,
  getConversationById,
  updateConversation,
  deleteConversation,
  uploadTutorFile,
  submitTutorFeedback,
  getStudentAiContext,
  updateStudentLearningMemory,
  getRecommendations,
  updateRecommendationStatus,
  generateOrFetchPractice,
  evaluatePracticeOption,
  listStudentNotes,
  createStudentNote,
  deleteStudentNote,
  listStudentBookmarks,
  toggleUniversalBookmark,
  adminListDocuments,
  adminUploadDocument,
  adminSyncPlatformKnowledge,
  adminReindexDocument,
  adminDeleteDocument,
  adminInspectRetrieval,
  adminGetAiUsageAndLogs,
  adminManageCategories,
  slmHealth,
  slmModelInfo,
  slmExplainCode,
  slmDebugCode,
  slmGenerateCode,
  slmSolveAptitude,
  slmGeneratePractice,
  slmEvaluateAnswer,
  slmEvaluateCode,
  slmGetLearningProgress,
  slmListSavedExplanations,
  slmSaveExplanation,
  explainQuestionAsVideo,
  orchestrateAiRequest,
  listOrchestratorTools,
  getLearningIntelligence,
  createAdaptivePracticeSession,
  getPersonalizedStudyPlanEndpoint,
} from '../controllers/aiController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

const router = Router();

// AI Provider Health/Config (authenticated)
router.get('/status', requireAuth, getAiStatus);
router.get('/health', slmHealth);
router.get('/model-info', requireAuth, slmModelInfo);

// Specialized CodeAssess-SLM Endpoints (FastAPI + Fallback)
router.post('/explain-code', requireAuth, aiChatRateLimiter, slmExplainCode);
router.post('/debug-code', requireAuth, aiChatRateLimiter, slmDebugCode);
router.post('/generate-code', requireAuth, aiChatRateLimiter, slmGenerateCode);
router.post('/solve-aptitude', requireAuth, aiChatRateLimiter, slmSolveAptitude);
router.post('/generate-practice', requireAuth, aiChatRateLimiter, slmGeneratePractice);
router.post('/evaluate-answer', requireAuth, aiChatRateLimiter, slmEvaluateAnswer);
router.post('/evaluate-code', requireAuth, aiChatRateLimiter, slmEvaluateCode);
router.get('/analytics/progress', requireAuth, slmGetLearningProgress);
router.get('/saved-explanations', requireAuth, slmListSavedExplanations);
router.post('/saved-explanations', requireAuth, slmSaveExplanation);

// Universal AI Tutor Chat (SSE streaming + JSON) & Week 2 Orchestrator
router.post('/chat', requireAuth, aiChatRateLimiter, chatWithTutor);
router.post('/orchestrate', requireAuth, aiChatRateLimiter, orchestrateAiRequest);
router.get('/tools', requireAuth, listOrchestratorTools);
router.post('/video-explain', requireAuth, aiChatRateLimiter, explainQuestionAsVideo);

// Short-Term Conversation Memory
router.get('/conversations', requireAuth, listConversations);
router.get('/conversations/:id', requireAuth, getConversationById);
router.put('/conversations/:id', requireAuth, updateConversation);
router.patch('/conversations/:id', requireAuth, updateConversation);
router.delete('/conversations/:id', requireAuth, deleteConversation);

// File & Image Uploads (PDF, DOCX, TXT, MD, Images)
router.post('/upload', requireAuth, aiUploadRateLimiter, upload.single('file'), uploadTutorFile);

// Feedback
router.post('/feedback', requireAuth, submitTutorFeedback);

// Long-Term Student Context, Adaptive Recommendations, Week 4 Intelligence & Editable Memory
router.get('/student-context', requireAuth, getStudentAiContext);
router.get('/learning/intelligence', requireAuth, getLearningIntelligence);
router.post('/learning/practice/session', requireAuth, aiChatRateLimiter, createAdaptivePracticeSession);
router.get('/learning/study-plan', requireAuth, getPersonalizedStudyPlanEndpoint);
router.put('/memory', requireAuth, updateStudentLearningMemory);
router.get('/recommendations', requireAuth, getRecommendations);
router.put('/recommendations/:id', requireAuth, updateRecommendationStatus);

// Interactive Practice Generation & Answer Verification
router.post('/practice', requireAuth, generateOrFetchPractice);
router.post('/practice/evaluate', requireAuth, evaluatePracticeOption);

// Student Learning Notes & Universal Bookmarks
router.get('/notes', requireAuth, listStudentNotes);
router.post('/notes', requireAuth, createStudentNote);
router.delete('/notes/:id', requireAuth, deleteStudentNote);
router.get('/bookmarks', requireAuth, listStudentBookmarks);
router.post('/bookmarks', requireAuth, toggleUniversalBookmark);

// Admin AI Knowledge Base, RAG Ingestion, Retrieval Inspector & Usage Analytics
router.get('/admin/documents', requireAuth, requireAdmin, adminListDocuments);
router.post('/admin/documents/upload', requireAuth, requireAdmin, upload.single('file'), adminUploadDocument);
router.post('/admin/documents/sync-platform', requireAuth, requireAdmin, adminSyncPlatformKnowledge);
router.post('/admin/documents/:id/reindex', requireAuth, requireAdmin, adminReindexDocument);
router.delete('/admin/documents/:id', requireAuth, requireAdmin, adminDeleteDocument);
router.post('/admin/search-inspect', requireAuth, requireAdmin, adminInspectRetrieval);
router.get('/admin/usage', requireAuth, requireAdmin, adminGetAiUsageAndLogs);

router.get('/admin/categories', requireAuth, adminManageCategories);
router.post('/admin/categories', requireAuth, requireAdmin, adminManageCategories);
router.put('/admin/categories/:id', requireAuth, requireAdmin, adminManageCategories);
router.delete('/admin/categories/:id', requireAuth, requireAdmin, adminManageCategories);

export default router;
