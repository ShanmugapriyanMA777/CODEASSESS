import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { prisma } from '../prisma.js';
import { supabase } from '../config/supabase.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { getJwtSecret, getPublicErrorMessage, isProductionEnvironment } from '../config/securityConfig.js';
import { logAuditEvent } from '../utils/audit.js';

// Pre-load student metadata map from students_iii_c.json
const studentMetadataMap = new Map<string, { dob: string; name: string; email: string }>();
try {
  const currentDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
  const jsonPath = path.resolve(currentDir, '../scripts/students_iii_c.json');
  const fallbackPath = path.resolve(process.cwd(), 'src/scripts/students_iii_c.json');
  const targetPath = fs.existsSync(jsonPath) ? jsonPath : fallbackPath;
  if (fs.existsSync(targetPath)) {
    const list = JSON.parse(fs.readFileSync(targetPath, 'utf-8'));
    for (const item of list) {
      if (item && item.registerNumber) {
        studentMetadataMap.set(item.registerNumber.trim(), {
          dob: (item.dob || '').trim(),
          name: (item.name || '').trim(),
          email: (item.defaultEmail || '').trim().toLowerCase(),
        });
      }
    }
  }
} catch (e: any) {
  console.warn('Notice: students_iii_c.json fallback not loaded:', e.message);
}

function getPasswordCandidates(input: string): string[] {
  const candidates = [input];
  const cleaned = input.replace(/[\/\.\s]/g, '-').trim();
  if (!candidates.includes(cleaned)) {
    candidates.push(cleaned);
  }
  if (/^\d{8}$/.test(input)) {
    const formatted = `${input.slice(0, 2)}-${input.slice(2, 4)}-${input.slice(4)}`;
    if (!candidates.includes(formatted)) {
      candidates.push(formatted);
    }
  }
  if (/^\d{2}-\d{2}-\d{4}$/.test(input)) {
    const slash = input.replace(/-/g, '/');
    if (!candidates.includes(slash)) {
      candidates.push(slash);
    }
  }
  return candidates;
}

export async function login(req: Request, res: Response) {
  try {
    const identifier = (req.body.identifier || req.body.email || '').trim();
    const password = (req.body.password || '').trim();

    if (!identifier || !password) {
      return sendError(res, 'Register number / email and password are required', 400);
    }

    let user: any = null;

    if (identifier.length > 150 || password.length > 200) {
      return sendError(res, 'Invalid credentials', 401);
    }

    try {
      if (identifier.includes('@')) {
        user = await prisma.user.findUnique({
          where: { email: identifier.toLowerCase() },
          include: {
            studentProfile: { include: { batch: true } },
            adminProfile: true,
          },
        });
      } else {
        // 1. Check student by exact register number (rollNumber)
        const profile = await prisma.studentProfile.findFirst({
          where: { rollNumber: identifier },
          include: {
            user: {
              include: {
                studentProfile: { include: { batch: true } },
                adminProfile: true,
              },
            },
          },
        });

        if (profile && profile.user) {
          user = profile.user;
        } else {
          // 2. Check by exact normalized email local-part or full name (>=4 chars, NO substring wildcard hijack)
          user = await prisma.user.findUnique({
            where: { email: identifier.toLowerCase() },
            include: {
              studentProfile: { include: { batch: true } },
              adminProfile: true,
            },
          });

          const normId = identifier.toLowerCase().replace(/[\s\.\-_]/g, '');
          if (!user && normId.length >= 4) {
            const matchedUser = await prisma.user.findFirst({
              where: {
                OR: [
                  { name: identifier },
                  { email: `${identifier.toLowerCase()}@act.edu.in` },
                ],
              },
              include: {
                studentProfile: { include: { batch: true } },
                adminProfile: true,
              },
            });
            user = matchedUser;
          }
        }
      }
    } catch (prismaErr: any) {
      console.warn('Prisma DB query failed, falling back to Supabase Cloud:', prismaErr.message);
    }

    // Supabase Cloud fallback for cloud / Vercel deployments (targeted queries only, no full-table dump)
    if (!user) {
      try {
        if (/^\d+$/.test(identifier)) {
          const { data: spMatch } = await supabase
            .from('StudentProfile')
            .select('*')
            .eq('rollNumber', identifier)
            .maybeSingle();

          if (spMatch && spMatch.userId) {
            const { data: uMatch } = await supabase
              .from('User')
              .select('*')
              .eq('id', spMatch.userId)
              .maybeSingle();

            if (uMatch) {
              user = {
                ...uMatch,
                studentProfile: spMatch,
                adminProfile: null,
              };
            }
          }
        }

        if (!user && identifier.includes('@')) {
          const { data: uByEmail } = await supabase
            .from('User')
            .select('*')
            .eq('email', identifier.toLowerCase())
            .maybeSingle();

          if (uByEmail) {
            const { data: sp } = await supabase.from('StudentProfile').select('*').eq('userId', uByEmail.id).maybeSingle();
            const { data: ap } = await supabase.from('AdminProfile').select('*').eq('userId', uByEmail.id).maybeSingle();
            user = {
              ...uByEmail,
              studentProfile: sp || null,
              adminProfile: ap || null,
            };
          }
        }
      } catch (suErr: any) {
        console.warn('Supabase fallback error:', suErr.message);
      }
    }

    // 3. Offline fallback from preloaded student metadata for batch III CSE C
    let isOfflineStudentFallback = false;
    if (!user && studentMetadataMap.has(identifier)) {
      isOfflineStudentFallback = true;
      const meta = studentMetadataMap.get(identifier)!;
      user = {
        id: `u-std-${identifier}`,
        name: meta.name,
        email: meta.email,
        role: 'STUDENT',
        isActive: true,
        studentProfile: {
          rollNumber: identifier,
          dob: meta.dob,
          department: 'Computer Science & Engineering',
          semester: 6,
          batchId: '652cb70f-6122-4711-85ab-0a40db7086b4',
        },
        adminProfile: null,
      };
    }

    // 4. Non-production offline emergency admin fallback (never bypasses DB passwordHash in production)
    let isOfflineAdminFallback = false;
    if (
      !user &&
      !isProductionEnvironment() &&
      process.env.ADMIN_FALLBACK_PASSWORD_HASH &&
      identifier.toLowerCase() === 'varsha.cse@act.edu.in'
    ) {
      isOfflineAdminFallback = true;
      user = {
        id: 'u1111111-1111-1111-1111-111111111111',
        name: 'Varsha G',
        email: 'varsha.cse@act.edu.in',
        passwordHash: process.env.ADMIN_FALLBACK_PASSWORD_HASH,
        role: 'ADMIN',
        isActive: true,
        studentProfile: null,
        adminProfile: {
          designation: 'Assistant Professor & Head of Assessment',
          department: 'Computer Science & Engineering',
        },
      };
    }

    if (!user) {
      return sendError(res, 'Invalid credentials', 401);
    }

    // Strictly verify bcrypt hash when a database record exists (never bypass changed passwords with backdoors)
    let isMatch = false;

    if (user.passwordHash) {
      const candidates = getPasswordCandidates(password);
      for (const cand of candidates) {
        if (await bcrypt.compare(cand, user.passwordHash)) {
          isMatch = true;
          break;
        }
      }
    } else if (isOfflineStudentFallback && user.role === 'STUDENT') {
      const regNo = user.studentProfile?.rollNumber || identifier;
      const jsonMeta = studentMetadataMap.get(regNo);
      const recordedDob = (user.studentProfile?.dob || jsonMeta?.dob || '').trim();
      if (recordedDob) {
        const normInput = Buffer.from(password.replace(/[\/\.\s\-]/g, ''));
        const normRecorded = Buffer.from(recordedDob.replace(/[\/\.\s\-]/g, ''));
        if (normInput.length === normRecorded.length && normRecorded.length > 0 && crypto.timingSafeEqual(normInput, normRecorded)) {
          isMatch = true;
        }
      }
    } else if (isOfflineAdminFallback) {
      isMatch = false;
    }

    if (!isMatch) {
      await logAuditEvent({
        userId: user.id && !String(user.id).startsWith('u-std-') ? user.id : undefined,
        action: 'LOGIN_FAILED',
        entityType: 'AUTH',
        details: `Failed login attempt for identifier "${identifier.slice(0, 60)}"`,
        ipAddress: req.ip,
      }).catch(() => {});
      return sendError(res, 'Invalid credentials', 401);
    }

    if (!user.isActive) {
      return sendError(res, 'Account has been deactivated. Contact your institution.', 403);
    }

    const secret = getJwtSecret();
    const expiresIn = process.env.JWT_EXPIRES_IN || '1d';

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      secret as jwt.Secret,
      { algorithm: 'HS256', expiresIn: expiresIn as any }
    );

    await logAuditEvent({
      userId: !isOfflineStudentFallback ? user.id : undefined,
      action: 'LOGIN_SUCCESS',
      entityType: 'AUTH',
      details: `Authenticated ${user.role} (${user.email})`,
      ipAddress: req.ip,
    }).catch(() => {});

    const { passwordHash, ...safeUser } = user;

    return sendSuccess(res, {
      user: safeUser,
      token,
    }, 'Login successful');
  } catch (err: any) {
    console.error('Login error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Login failed'), 500);
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return sendError(res, 'Not authenticated', 401);
    }

    const { email, name, phone } = req.body;

    if (!email || typeof email !== 'string') {
      return sendError(res, 'A valid email address is required', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return sendError(res, 'Invalid email address format', 400);
    }

    // Check if another user already has this email
    const duplicate = await prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        NOT: { id: req.user.id },
      },
    });

    if (duplicate) {
      return sendError(res, 'This email address is already associated with another account', 400);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        email: normalizedEmail,
        ...(name && typeof name === 'string' ? { name: name.trim() } : {}),
      },
      include: {
        studentProfile: { include: { batch: true } },
        adminProfile: true,
      },
    });

    if (phone && updatedUser.studentProfile) {
      await prisma.studentProfile.update({
        where: { id: updatedUser.studentProfile.id },
        data: { phone: String(phone).trim() },
      });
    }

    const { passwordHash, ...safeUser } = updatedUser;
    return sendSuccess(res, safeUser, 'Profile updated successfully');
  } catch (err: any) {
    console.error('Update profile error:', err);
    return sendError(res, err.message || 'Failed to update profile', 500);
  }
}

export async function changePassword(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return sendError(res, 'Not authenticated', 401);
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
      return sendError(res, 'Current password and new password are required', 400);
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return sendError(res, 'New password must be between 8 and 128 characters long', 400);
    }

    if (/^(password|12345678|qwerty|admin123|student123)$/i.test(newPassword)) {
      return sendError(res, 'Please choose a stronger password that cannot be easily guessed', 400);
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return sendError(res, 'New password and confirmation do not match', 400);
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { studentProfile: true },
    });

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Verify current password against stored bcrypt hash
    let isMatch = false;
    const candidates = getPasswordCandidates(currentPassword);
    for (const cand of candidates) {
      if (await bcrypt.compare(cand, user.passwordHash)) {
        isMatch = true;
        break;
      }
    }

    if (!isMatch) {
      return sendError(res, 'Current password is incorrect', 400);
    }

    const salt = await bcrypt.genSalt(12);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newPasswordHash },
    });

    return sendSuccess(res, null, 'Password successfully changed! Use your new password for future logins.');
  } catch (err: any) {
    console.error('Change password error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Failed to change password'), 500);
  }
}

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, rollNumber, batchId, department } = req.body;

    if (!name || !email || !password || typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return sendError(res, 'Name, email, and password are required', 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail) || normalizedEmail.length > 120) {
      return sendError(res, 'Please provide a valid email address', 400);
    }

    const cleanName = name.trim().slice(0, 100);
    if (cleanName.length < 2) {
      return sendError(res, 'Full name must be at least 2 characters', 400);
    }

    if (password.length < 8 || password.length > 128) {
      return sendError(res, 'Password must be between 8 and 128 characters', 400);
    }
    if (/^(password|12345678|qwerty|admin123|student123)$/i.test(password)) {
      return sendError(res, 'Please choose a stronger password', 400);
    }

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      return sendError(res, 'An account with this email already exists', 400);
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);
    // Security rule: public registration ALWAYS creates a STUDENT account (ignores req.body.role / email patterns)
    const userRole = 'STUDENT';

    const safeRollNumber = rollNumber && typeof rollNumber === 'string'
      ? rollNumber.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40)
      : '';
    const finalRollNumber = safeRollNumber || `STD-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    let resolvedBatchId = '652cb70f-6122-4711-85ab-0a40db7086b4';
    if (batchId && typeof batchId === 'string') {
      const batchExists = await prisma.batch.findUnique({ where: { id: batchId.trim() }, select: { id: true } });
      if (batchExists) {
        resolvedBatchId = batchExists.id;
      }
    }

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: normalizedEmail,
        passwordHash,
        role: userRole,
        studentProfile: {
          create: {
            rollNumber: finalRollNumber,
            batchId: resolvedBatchId,
            department: (typeof department === 'string' && department.trim())
              ? department.trim().slice(0, 100)
              : 'Computer Science & Engineering',
          },
        },
      },
      include: {
        studentProfile: true,
        adminProfile: true,
      },
    });

    const secret = getJwtSecret();
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      secret as jwt.Secret,
      { algorithm: 'HS256', expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as any }
    );

    const { passwordHash: _, ...safeUser } = user;

    return sendSuccess(res, { user: safeUser, token }, 'Registration successful', 201);
  } catch (err: any) {
    console.error('Register error:', err);
    return sendError(res, getPublicErrorMessage(err, 'Registration failed'), 500);
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return sendError(res, 'Not authenticated', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        studentProfile: { include: { batch: true } },
        adminProfile: true,
      },
    });

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const { passwordHash, ...safeUser } = user;
    return sendSuccess(res, safeUser, 'User profile retrieved');
  } catch (err: any) {
    return sendError(res, getPublicErrorMessage(err, 'Failed to fetch user'), 500);
  }
}
