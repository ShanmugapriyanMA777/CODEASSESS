import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { aiUploadRateLimiter } from '../middleware/aiRateLimit.js';
import { MAX_UPLOAD_BYTES } from '../services/ai/documentParserService.js';
import {
  getPlacementDashboard,
  getPlacementTopicDetail,
  searchPlacementQuestions,
  submitPlacementAnswer,
  markTopicLearningCompleted,
  startPlacementTest,
  submitPlacementTest,
  getPlacementTestResults,
  adminGetPlacementOverview,
  adminUploadPlacementFiles,
  adminListQuestions,
  adminUpdateQuestion,
  adminReviewQuestion,
  adminBulkReviewQuestions,
  adminListMaterials,
  adminUpdateOrReviewMaterial,
  adminDeletePdfSource,
} from '../controllers/placementController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 10 },
});

const router = Router();

// Student Placement Training routes (authenticated)
router.get('/dashboard', requireAuth, getPlacementDashboard);
router.get('/topics/:topicId', requireAuth, getPlacementTopicDetail);
router.get('/questions', requireAuth, searchPlacementQuestions);
router.post('/questions/:id/submit', requireAuth, submitPlacementAnswer);
router.post('/topics/:topicId/complete-learning', requireAuth, markTopicLearningCompleted);
router.post('/tests/start', requireAuth, startPlacementTest);
router.post('/tests/submit', requireAuth, submitPlacementTest);
router.get('/results', requireAuth, getPlacementTestResults);

// Admin Placement Content Verification, Upload & Extraction Reports
router.get('/admin/overview', requireAuth, requireAdmin, adminGetPlacementOverview);
router.post('/admin/upload', requireAuth, requireAdmin, aiUploadRateLimiter, upload.array('files', 10), adminUploadPlacementFiles);
router.get('/admin/questions', requireAuth, requireAdmin, adminListQuestions);
router.put('/admin/questions/:id', requireAuth, requireAdmin, adminUpdateQuestion);
router.post('/admin/questions/:id/review', requireAuth, requireAdmin, adminReviewQuestion);
router.post('/admin/questions/bulk-action', requireAuth, requireAdmin, adminBulkReviewQuestions);
router.get('/admin/materials', requireAuth, requireAdmin, adminListMaterials);
router.put('/admin/materials/:id', requireAuth, requireAdmin, adminUpdateOrReviewMaterial);
router.delete('/admin/pdfs/:id', requireAuth, requireAdmin, adminDeletePdfSource);

export default router;
