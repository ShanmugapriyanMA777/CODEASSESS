import { Router } from 'express';
import {
  getCodingCatalog,
  getCodingProblemDetail,
  runCodingPrepCode,
  submitCodingPrepCode,
} from '../controllers/codingPrepController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { executionRateLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.get('/catalog', requireAuth, getCodingCatalog);
router.get('/problems/:problemId', requireAuth, getCodingProblemDetail);
router.post('/run', requireAuth, executionRateLimiter, runCodingPrepCode);
router.post('/submit', requireAuth, executionRateLimiter, submitCodingPrepCode);

export default router;
