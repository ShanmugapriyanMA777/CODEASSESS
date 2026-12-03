import crypto from 'crypto';

const TRIVIAL_JWT_SECRETS = new Set([
  '',
  'fallback-secret',
  'replace-with-a-secure-random-secret-key',
  'secret',
  'changeme',
  'dev-secret',
]);

const TRIVIAL_INTERNAL_KEYS = new Set([
  '',
  'codeassess-local-dev-key',
  'changeme',
]);

// Ephemeral per-process CSPRNG key only used if zero environment secrets exist
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
let warnedJwtSecret = false;
let warnedInternalKey = false;

export function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
}

/**
 * Resolves the HMAC-SHA256 JWT signing secret safely.
 * Never returns hardcoded weak strings like "fallback-secret".
 * If JWT_SECRET is unset or trivial, derives a domain-separated key from private
 * server credentials (or an ephemeral CSPRNG secret) so attackers reading source
 * code cannot forge tokens.
 */
export function getJwtSecret(): string {
  const configured = (process.env.JWT_SECRET || '').trim();
  if (configured && !TRIVIAL_JWT_SECRETS.has(configured) && configured.length >= 16) {
    return configured;
  }

  if (!warnedJwtSecret) {
    warnedJwtSecret = true;
    console.warn(
      '[SECURITY] JWT_SECRET is missing or weak. Set a >=32-character random JWT_SECRET in environment variables.'
    );
  }

  const serverSeed =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.DATABASE_URL ||
    process.env.DIRECT_URL ||
    '';
  if (serverSeed) {
    return crypto
      .createHmac('sha256', serverSeed)
      .update('codeassess-jwt-derived-v1')
      .digest('hex');
  }

  return EPHEMERAL_FALLBACK_SECRET;
}

/**
 * Resolves the shared internal service key for Express <-> FastAPI SLM calls.
 * Preserves local-dev compatibility only when not in production.
 */
export function getSlmInternalKey(): string {
  const configured = (process.env.SLM_INTERNAL_KEY || '').trim();
  if (configured && !TRIVIAL_INTERNAL_KEYS.has(configured)) {
    return configured;
  }

  if (!isProductionEnvironment()) {
    return configured || 'codeassess-local-dev-key';
  }

  if (!warnedInternalKey) {
    warnedInternalKey = true;
    console.warn('[SECURITY] SLM_INTERNAL_KEY missing in production; deriving isolated key.');
  }

  const serverSeed =
    process.env.JWT_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.DATABASE_URL ||
    '';
  if (serverSeed) {
    return crypto
      .createHmac('sha256', serverSeed)
      .update('codeassess-slm-internal-v1')
      .digest('hex');
  }

  return EPHEMERAL_FALLBACK_SECRET;
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://codeassess-st77.vercel.app',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
];

const VERCEL_PREVIEW_REGEX = /^https:\/\/codeassess(-[a-z0-9-]+)?\.vercel\.app$/i;

export function getAllowedCorsOrigins(): string[] {
  const raw = [
    process.env.CORS_ORIGIN || '',
    process.env.FRONTEND_URL || '',
  ]
    .join(',')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== '*');

  return Array.from(new Set([...DEFAULT_ALLOWED_ORIGINS, ...raw]));
}

export function isOriginAllowed(origin: string | undefined): boolean {
  // Server-to-server, curl, health probes, and same-origin requests omit Origin
  if (!origin) return true;
  if (getAllowedCorsOrigins().includes(origin)) return true;
  if (VERCEL_PREVIEW_REGEX.test(origin)) return true;
  if (!isProductionEnvironment() && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return true;
  }
  return false;
}

/**
 * Prevents database schema, internal file path, or stack trace leaks in HTTP 5xx replies.
 */
export function getPublicErrorMessage(err: any, fallbackMessage = 'Internal server error'): string {
  if (!isProductionEnvironment() && err?.message && typeof err.message === 'string') {
    return err.message;
  }
  return fallbackMessage;
}

/**
 * Escapes a single CSV cell safely and mitigates spreadsheet formula injection
 * (=, +, -, @, leading tab/CR) for Excel/LibreOffice/Google Sheets exports.
 */
export function escapeCsvCell(value: unknown, alwaysQuote = false): string {
  let str = value === null || value === undefined ? '' : String(value);
  str = str.replace(/[\r\n]+/g, ' ').trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (alwaysQuote || /[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Strips all sensitive host environment variables before spawning untrusted student code.
 */
export function buildSandboxedProcessEnv(sandboxTempDir: string): NodeJS.ProcessEnv {
  const safe: NodeJS.ProcessEnv = {
    PATH: process.env.PATH || '',
    TEMP: sandboxTempDir,
    TMP: sandboxTempDir,
    TMPDIR: sandboxTempDir,
    HOME: sandboxTempDir,
    LANG: 'C.UTF-8',
  };
  for (const key of ['SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT', 'SystemDrive']) {
    if (process.env[key]) {
      safe[key] = process.env[key];
    }
  }
  return safe;
}
