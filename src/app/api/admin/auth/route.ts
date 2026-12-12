import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, verifySessionToken, verifyTotpCode } from '@/lib/totp';

const SESSION_COOKIE = 'admin_session';
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60_000;

const attemptMap = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local'
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attemptMap.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptMap.set(ip, { count: 0, resetAt: now + WINDOW_MS });
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(ip: string): void {
  const now = Date.now();
  const entry = attemptMap.get(ip);
  if (!entry || now > entry.resetAt) {
    attemptMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function GET(req: NextRequest) {
  const secret = process.env.ADMIN_TOTP_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ authenticated: false, configured: false });
  }
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const authenticated = verifySessionToken(token, secret);
  return NextResponse.json({ authenticated, configured: true });
}

export async function POST(req: NextRequest) {
  const secret = process.env.ADMIN_TOTP_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: 'ADMIN_TOTP_SECRET is not configured on the server.' },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many verification attempts. Wait 60 seconds and try again.' },
      { status: 429 }
    );
  }

  let body: { code?: string };
  try {
    body = (await req.json()) as { code?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const code = String(body.code ?? '').trim();
  if (!verifyTotpCode(secret, code)) {
    recordFailure(ip);
    return NextResponse.json({ error: 'Invalid 6-digit TOTP code.' }, { status: 401 });
  }

  attemptMap.delete(ip);
  const token = createSessionToken(secret);
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
