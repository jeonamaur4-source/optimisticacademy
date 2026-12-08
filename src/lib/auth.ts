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

// Simple hash function (not crypto-secure but sufficient for demo)
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

export function verifyPassword(password: string, hashed: string): boolean {
  return hashPassword(password) === hashed
}

const SESSION_COOKIE = 'toa_session'
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000 // 7 days

function getSessionModel(): any {
  return (db as any)?.session
}

export async function createSession(user: SessionUser): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex')
  const sessionModel = getSessionModel()
  if (sessionModel?.create) {
    await sessionModel
      .create({
        data: {
          token,
          userId: user.id,
          role: user.role,
          studentId: user.studentId || null,
          expiresAt: new Date(Date.now() + SESSION_DURATION),
        },
      })
      .catch(() => {})
  }
  return token
}

export async function getSession(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null
  const sessionModel = getSessionModel()
  if (!sessionModel?.findUnique) return null

  const session = await sessionModel
    .findUnique({
      where: { token },
      include: { user: true },
    })
    .catch(() => null)

  if (!session || !session.user) return null
  if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
    if (sessionModel?.delete) {
      await sessionModel.delete({ where: { id: session.id } }).catch(() => {})
    }
    return null
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    role: session.user.role as 'ADMIN' | 'STUDENT',
    studentId: session.studentId || undefined,
  }
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return
  const sessionModel = getSessionModel()
  if (sessionModel?.deleteMany) {
    await sessionModel.deleteMany({ where: { token } }).catch(() => {})
  }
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
