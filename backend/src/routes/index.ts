import { Router } from 'express';
import { globalApiLimiter } from '../middleware/rateLimiters.js';
import authRoutes from './authRoutes.js';
import questionRoutes from './questionRoutes.js';
import aptitudeRoutes from './aptitudeRoutes.js';
import assessmentRoutes from './assessmentRoutes.js';
import submissionRoutes from './submissionRoutes.js';
import resultRoutes from './resultRoutes.js';
import analyticsRoutes from './analyticsRoutes.js';
import reportRoutes from './reportRoutes.js';
import studentRoutes from './studentRoutes.js';
import batchRoutes from './batchRoutes.js';
import auditRoutes from './auditRoutes.js';
import aiRoutes from './aiRoutes.js';
import whiteboardRoutes from './whiteboardRoutes.js';
import placementRoutes from './placementRoutes.js';
import codingPrepRoutes from './codingPrepRoutes.js';

const router = Router();

router.use(globalApiLimiter);

router.use('/auth', authRoutes);
router.use('/questions', questionRoutes);
router.use('/aptitude', aptitudeRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/submissions', submissionRoutes);
router.use('/results', resultRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/reports', reportRoutes);
router.use('/students', studentRoutes);
router.use('/batches', batchRoutes);
router.use('/audit', auditRoutes);
router.use('/ai', aiRoutes);
router.use('/v1', whiteboardRoutes);
router.use('/placement-training', placementRoutes);
router.use('/coding-prep', codingPrepRoutes);

export default router;
