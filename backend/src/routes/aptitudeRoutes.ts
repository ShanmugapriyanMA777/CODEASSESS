import { Router } from 'express';
import {
  getAptitudeQuestions,
  getAptitudeQuestionById,
  submitPracticeAnswer,
  toggleBookmark,
  getBookmarks,
  getIncorrectReview,
  getAptitudeStats,
  createAptitudeQuestion,
  updateAptitudeQuestion,
  deleteAptitudeQuestion,
  bulkImportAptitudeQuestions,
} from '../controllers/aptitudeController.js';
import { requireAuth, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

// Student practice & question routes
router.get('/questions', requireAuth, getAptitudeQuestions);
router.get('/questions/:id', requireAuth, getAptitudeQuestionById);
router.post('/practice/submit', requireAuth, submitPracticeAnswer);
router.post('/bookmarks', requireAuth, toggleBookmark);
router.get('/bookmarks', requireAuth, getBookmarks);
router.get('/practice/incorrect', requireAuth, getIncorrectReview);
router.get('/stats', requireAuth, getAptitudeStats);

// Admin Question Bank CRUD
router.post('/questions', requireAuth, requireAdmin, createAptitudeQuestion);
router.post('/questions/bulk-import', requireAuth, requireAdmin, bulkImportAptitudeQuestions);
router.put('/questions/:id', requireAuth, requireAdmin, updateAptitudeQuestion);
router.delete('/questions/:id', requireAuth, requireAdmin, deleteAptitudeQuestion);

export default router;
