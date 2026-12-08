import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import crypto from 'crypto'

export type SessionUser = {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'STUDENT'
  studentId?: string
}

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  process.env.NEXTAUTH_SECRET ||
  'optimistic-academy-session-secret'

// Simple hash function (not crypto-secure but sufficient for demo)
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

export function verifyPassword(password: string, hashed: string): boolean {
  return hashPassword(password) === hashed
}

const SESSION_COOKIE = 'toa_session'
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days

function signToken(payloadB64: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('hex')
}

function encodeSessionToken(user: SessionUser): string {
  const payload = {
    ...user,
    exp: Date.now() + SESSION_DURATION,
  }
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = signToken(payloadB64)
  return `${payloadB64}.${sig}`
}

function decodeSessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [payloadB64, sig] = parts
  const expectedSig = signToken(payloadB64)
  if (sig.length !== expectedSig.length) return null
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
    if (!parsed || typeof parsed !== 'object') return null
    if (typeof parsed.exp === 'number' && parsed.exp < Date.now()) return null
    if (!parsed.id || !parsed.email || !parsed.role) return null
    return {
      id: String(parsed.id),
      email: String(parsed.email),
      name: String(parsed.name || parsed.email),
      role: parsed.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
      studentId: parsed.studentId ? String(parsed.studentId) : undefined,
    }
  } catch {
    return null
  }
}

export async function createSession(user: SessionUser): Promise<string> {
  return encodeSessionToken(user)
}

export async function getSession(token: string | undefined): Promise<SessionUser | null> {
  const decoded = decodeSessionToken(token)
  if (!decoded) return null

  // If user exists in DB, refresh basic fields safely; if DB lookup fails, still allow valid signed token
  try {
    if ((db as any)?.user?.findUnique) {
      const dbUser = await (db as any).user.findUnique({ where: { id: decoded.id } })
      if (dbUser) {
        return {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name || decoded.name,
          role: dbUser.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
          studentId: decoded.studentId,
        }
      }
    }
  } catch {
    // ignore transient DB errors so session doesn't break
  }

  return decoded
}

export async function destroySession(_token: string | undefined): Promise<void> {
  // Stateless signed cookie session is cleared via clearSessionCookie
}

export async function getSessionFromRequest(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value
  return getSession(token)
}

export function setSessionCookie(res: NextResponse, token: string) {
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  })
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.delete(SESSION_COOKIE)
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE

// Generate account number
export function generateAccountNo(): string {
  const part = Date.now().toString().slice(-7)
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `${part}${rand}`
}

// Generate certificate number - just digits (like sample: 20260547245606)
export function generateCertificateNo(): string {
  const year = new Date().getFullYear()
  const month = String(new Date().getMonth() + 1).padStart(2, '0')
  const rand = Math.floor(10000000 + Math.random() * 89999999)
  return `${year}${month}${rand}`
}

// Generate room ID for live sessions
export function generateRoomId(): string {
  return `room-${Math.random().toString(36).substring(2, 10)}`
}
