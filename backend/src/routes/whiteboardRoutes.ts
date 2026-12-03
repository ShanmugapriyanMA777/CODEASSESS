/**
 * Express Proxy Router for CodeAssess-SLM AI Whiteboard Video Learning (`/api/v1/*`).
 *
 * Bridges authenticated CodeAssess students & admins to the FastAPI Whiteboard Engine
 * (`SLM_SERVICE_URL`, default http://127.0.0.1:8000) and streams HMAC-signed private
 * media assets (1080p MP4 with HTTP Byte-Range seeking + WebVTT subtitles) without
 * ever exposing SUPABASE_SERVICE_ROLE_KEY or Python internal endpoints directly.
 */

import { Router, Request, Response } from 'express';
import { Readable } from 'node:stream';
import { AuthRequest, requireAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { getSlmInternalKey, isOriginAllowed } from '../config/securityConfig.js';

const SLM_URL = (process.env.SLM_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const router = Router();

async function forwardJson(req: AuthRequest, res: Response, method: string, targetPath: string) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    const url = `${SLM_URL}/api/v1${targetPath}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-internal-key': getSlmInternalKey(),
      'x-user-id': req.user!.id,
      'x-user-role': req.user!.role,
      ...(req.headers.authorization ? { Authorization: req.headers.authorization } : {}),
    };

    const init: RequestInit = {
      method,
      headers,
      signal: controller.signal,
    };
    if (method !== 'GET' && method !== 'HEAD') {
      init.body = JSON.stringify(req.body ?? {});
    }

    const upstream = await fetch(url, init);
    clearTimeout(timer);
    const text = await upstream.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { success: upstream.ok, message: text };
    }
    return res.status(upstream.status).json(parsed);
  } catch (err: any) {
    const isAbort = err?.name === 'AbortError';
    return res.status(isAbort ? 504 : 503).json({
      success: false,
      message: isAbort
        ? 'Whiteboard engine timed out.'
        : 'Whiteboard AI video service is currently unavailable.',
    });
  }
}

// HMAC-signed private media proxy (MP4 Byte-Range seeking + WebVTT captions)
router.get('/media/signed', async (req: Request, res: Response) => {
  try {
    const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    const upstreamHeaders: Record<string, string> = {};
    if (req.headers.range) {
      upstreamHeaders['Range'] = String(req.headers.range);
    }
    const upstream = await fetch(`${SLM_URL}/api/v1/media/signed${qs}`, {
      method: 'GET',
      headers: upstreamHeaders,
    });

    res.status(upstream.status);
    for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'cache-control']) {
      const v = upstream.headers.get(h);
      if (v) res.setHeader(h, v);
    }
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
    if (reqOrigin && isOriginAllowed(reqOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin);
      res.setHeader('Vary', 'Origin');
    }

    if (!upstream.body) {
      return res.end();
    }
    const nodeStream = Readable.fromWeb(upstream.body as any);
    nodeStream.pipe(res);
  } catch {
    return res.status(503).json({ success: false, message: 'Whiteboard media service unavailable.' });
  }
});

// Topic catalog
router.get('/topics', requireAuth, (req, res) => forwardJson(req, res, 'GET', '/topics'));

// Video job lifecycle
router.post('/video-jobs', requireAuth, (req, res) => forwardJson(req, res, 'POST', '/video-jobs'));
router.get('/video-jobs/:jobId', requireAuth, (req, res) =>
  forwardJson(req, res, 'GET', `/video-jobs/${encodeURIComponent(req.params.jobId)}`)
);
router.post('/video-jobs/:jobId/retry', requireAuth, (req, res) =>
  forwardJson(req, res, 'POST', `/video-jobs/${encodeURIComponent(req.params.jobId)}/retry`)
);
router.post('/video-jobs/:jobId/cancel', requireAuth, (req, res) =>
  forwardJson(req, res, 'POST', `/video-jobs/${encodeURIComponent(req.params.jobId)}/cancel`)
);

// Topic videos, lesson history, chapters/transcript, progress/mastery & Ask AI
router.get('/lessons/history', requireAuth, (req, res) => {
  const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
  return forwardJson(req, res, 'GET', `/lessons/history${qs}`);
});
router.get('/topics/:topicId/videos', requireAuth, (req, res) =>
  forwardJson(req, res, 'GET', `/topics/${encodeURIComponent(req.params.topicId)}/videos`)
);
router.get('/lessons/:lessonId/chapters', requireAuth, (req, res) =>
  forwardJson(req, res, 'GET', `/lessons/${encodeURIComponent(req.params.lessonId)}/chapters`)
);
router.post('/lessons/:lessonId/progress', requireAuth, (req, res) =>
  forwardJson(req, res, 'POST', `/lessons/${encodeURIComponent(req.params.lessonId)}/progress`)
);
router.post('/lessons/:lessonId/ask-ai', requireAuth, (req, res) =>
  forwardJson(req, res, 'POST', `/lessons/${encodeURIComponent(req.params.lessonId)}/ask-ai`)
);
router.post('/video-feedback', requireAuth, (req, res) => forwardJson(req, res, 'POST', '/video-feedback'));

// Admin Studio: overview, dynamic topic creation, approve/publish/reject
router.get('/admin/whiteboard/overview', requireAuth, requireAdmin, (req, res) =>
  forwardJson(req, res, 'GET', '/admin/whiteboard/overview')
);
router.post('/admin/topics', requireAuth, requireAdmin, (req, res) =>
  forwardJson(req, res, 'POST', '/admin/topics')
);
router.post('/admin/lessons/:lessonId/approve', requireAuth, requireAdmin, (req, res) =>
  forwardJson(req, res, 'POST', `/admin/lessons/${encodeURIComponent(req.params.lessonId)}/approve`)
);
router.post('/admin/lessons/:lessonId/publish', requireAuth, requireAdmin, (req, res) =>
  forwardJson(req, res, 'POST', `/admin/lessons/${encodeURIComponent(req.params.lessonId)}/publish`)
);
router.post('/admin/lessons/:lessonId/reject', requireAuth, requireAdmin, (req, res) =>
  forwardJson(req, res, 'POST', `/admin/lessons/${encodeURIComponent(req.params.lessonId)}/reject`)
);

export default router;
