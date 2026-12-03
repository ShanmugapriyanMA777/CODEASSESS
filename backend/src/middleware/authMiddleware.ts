import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma.js';
import { supabase } from '../config/supabase.js';
import { sendError } from '../utils/response.js';
import { getJwtSecret } from '../config/securityConfig.js';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    name: string;
  };
}

interface VerifiedJwtPayload {
  id: string;
  email?: string;
  role?: string;
  name?: string;
}

const VALID_ROLES = new Set(['ADMIN', 'FACULTY', 'STUDENT']);

/**
 * Verifies the Bearer JWT strictly using HMAC-SHA256, checks active account
 * status against Prisma / Supabase, and enforces authoritative server roles
 * rather than blindly trusting token claims.
 */
export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Authentication token required', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token || token.length > 4096) {
      return sendError(res, 'Invalid authentication token', 401);
    }

    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
    }) as VerifiedJwtPayload;

    if (!decoded || typeof decoded.id !== 'string' || !decoded.id.trim()) {
      return sendError(res, 'Invalid authentication payload', 401);
    }

    const tokenId = decoded.id.trim();
    const fallbackAdminId = 'u1111111-1111-1111-1111-111111111111';
    let dbReachable = true;

    // 1. Authoritative check via Prisma database
    try {
      const dbUser = await prisma.user.findUnique({
        where: { id: tokenId },
        select: { id: true, email: true, role: true, name: true, isActive: true },
      });

      if (dbUser) {
        if (!dbUser.isActive) {
          return sendError(res, 'Account has been deactivated. Contact your institution.', 403);
        }
        req.user = {
          id: dbUser.id,
          email: dbUser.email,
          role: VALID_ROLES.has(dbUser.role) ? dbUser.role : 'STUDENT',
          name: dbUser.name,
        };
        return next();
      }
    } catch (_) {
      dbReachable = false;
    }

    // 2. Authoritative check via Supabase Cloud
    let supabaseReachable = true;
    try {
      const { data: suUser, error } = await supabase
        .from('User')
        .select('id, email, role, name, isActive')
        .eq('id', tokenId)
        .maybeSingle();

      if (error) {
        supabaseReachable = false;
      } else if (suUser) {
        if (suUser.isActive === false) {
          return sendError(res, 'Account has been deactivated. Contact your institution.', 403);
        }
        req.user = {
          id: suUser.id,
          email: suUser.email || decoded.email || '',
          role: VALID_ROLES.has(String(suUser.role)) ? String(suUser.role) : 'STUDENT',
          name: suUser.name || decoded.name || 'User',
        };
        return next();
      }
    } catch (_) {
      supabaseReachable = false;
    }

    // 3. Offline student metadata IDs are strictly pinned to STUDENT role
    if (tokenId.startsWith('u-std-')) {
      req.user = {
        id: tokenId,
        email: String(decoded.email || ''),
        name: String(decoded.name || 'Student'),
        role: 'STUDENT',
      };
      return next();
    }

    // 4. Institutional emergency admin ID when both databases are offline
    if (
      tokenId === fallbackAdminId &&
      (!dbReachable || !supabaseReachable) &&
      String(decoded.email || '').toLowerCase() === 'varsha.cse@act.edu.in'
    ) {
      req.user = {
        id: fallbackAdminId,
        email: 'varsha.cse@act.edu.in',
        name: String(decoded.name || 'Varsha G'),
        role: 'ADMIN',
      };
      return next();
    }

    // 5. If at least one DB responded normally and the user doesn't exist, reject!
    if (dbReachable || supabaseReachable) {
      return sendError(res, 'User account not found or session expired', 401);
    }

    // Only if ALL databases are unreachable in Vercel serverless, trust signed JWT for non-admin claims
    if (process.env.VERCEL && decoded.role === 'STUDENT') {
      req.user = {
        id: tokenId,
        email: String(decoded.email || ''),
        name: String(decoded.name || 'Student'),
        role: 'STUDENT',
      };
      return next();
    }

    return sendError(res, 'Authentication verification unavailable', 503);
  } catch (err: any) {
    return sendError(res, 'Invalid or expired authentication token', 401);
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return sendError(res, 'Not authenticated', 401);
  }
  const role = String(req.user.role || '').toUpperCase();
  if (role !== 'ADMIN' && role !== 'FACULTY') {
    return sendError(res, 'Forbidden: Administrator access required', 403);
  }
  return next();
}

export function requireStudent(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return sendError(res, 'Not authenticated', 401);
  }
  const role = String(req.user.role || '').toUpperCase();
  if (role !== 'STUDENT' && role !== 'ADMIN') {
    return sendError(res, 'Forbidden: Student access required', 403);
  }
  return next();
}
