import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getDb } from './db';

const COOKIE_NAME = 'admin_session';
const AUTH_SECRET = process.env.AUTH_SECRET || 'mira-gems-haute-joaillerie-secret-key-2026';
const DEFAULT_ADMIN_USER = process.env.ADMIN_USERNAME || 'admin';
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASSWORD || 'mira_admin_2026';

export interface AdminSession {
  username: string;
  role: 'admin';
  exp: number;
}

// Hash password with salt
export function hashPassword(password: string, salt = 'mira_salt_88'): string {
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}

// Sign session token
export function signToken(payload: AdminSession): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  return `${data}.${signature}`;
}

// Verify session token
export function verifyToken(token: string): AdminSession | null {
  try {
    const [data, signature] = token.split('.');
    if (!data || !signature) return null;

    const expectedSignature = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }

    const payload: AdminSession = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// Ensure admin_users table exists and has at least one admin account
export async function ensureAdminUser(): Promise<void> {
  const sql = getDb();
  if (!sql) return;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    const existing = await sql`
      SELECT id FROM admin_users WHERE username = ${DEFAULT_ADMIN_USER} LIMIT 1;
    `;

    if (!existing || existing.length === 0) {
      const hashed = hashPassword(DEFAULT_ADMIN_PASS);
      await sql`
        INSERT INTO admin_users (username, password_hash)
        VALUES (${DEFAULT_ADMIN_USER}, ${hashed})
        ON CONFLICT (username) DO NOTHING;
      `;
    }
  } catch (error) {
    console.warn('Could not verify/create admin_users table in DB:', error);
  }
}

// Verify credentials against DB (with fallback to default configured credentials)
export async function verifyAdminCredentials(username: string, pass: string): Promise<boolean> {
  const cleanUser = username.trim();
  const cleanPass = pass.trim();

  // Quick fallback check against environment configuration
  if (cleanUser === DEFAULT_ADMIN_USER && cleanPass === DEFAULT_ADMIN_PASS) {
    return true;
  }

  const sql = getDb();
  if (!sql) {
    return cleanUser === DEFAULT_ADMIN_USER && cleanPass === DEFAULT_ADMIN_PASS;
  }

  try {
    await ensureAdminUser();
    const rows = await sql`
      SELECT username, password_hash FROM admin_users
      WHERE username = ${cleanUser}
      LIMIT 1;
    `;

    if (rows && rows.length > 0) {
      const user = rows[0] as { username: string; password_hash: string };
      const hashed = hashPassword(cleanPass);
      return user.password_hash === hashed;
    }

    return false;
  } catch (error) {
    console.warn('DB error during admin authentication, checking env fallback:', error);
    return cleanUser === DEFAULT_ADMIN_USER && cleanPass === DEFAULT_ADMIN_PASS;
  }
}

// Get current admin session from incoming cookies (async in Next.js 15+)
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}

// Create admin session cookie
export async function setAdminSession(username: string): Promise<string> {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const token = signToken({ username, role: 'admin', exp });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });

  return token;
}

// Clear admin session cookie
export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
