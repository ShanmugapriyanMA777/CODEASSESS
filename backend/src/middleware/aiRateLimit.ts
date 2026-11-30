import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { AuthRequest } from '../middleware/authMiddleware.js';

export const aiChatRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute per user
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authReq = req as AuthRequest;
    return authReq.user?.id || ipKeyGenerator(req.ip || '127.0.0.1');
  },
  message: {
    success: false,
    message: 'Too many AI tutor requests in a short period. Please wait a few seconds and try again.',
    errors: { code: 'RATE_LIMIT_EXCEEDED' },
  },
});

export const aiUploadRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const authReq = req as AuthRequest;
    return authReq.user?.id || ipKeyGenerator(req.ip || '127.0.0.1');
  },
  message: {
    success: false,
    message: 'Upload rate limit reached. Please wait a few minutes before uploading additional files.',
    errors: { code: 'UPLOAD_RATE_LIMIT' },
  },
});
