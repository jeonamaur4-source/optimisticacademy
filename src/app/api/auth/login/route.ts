import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  getSessionFromRequest,
  setSessionCookie,
  createSession,
  verifyPassword,
} from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password } = body

    if (!email || !password) {
      return Response.json({ error: 'Email and password are required' }, { status: 400 })
    }

    const user = await db.user.findUnique({
      where: { email: String(email).toLowerCase().trim() },
      include: { student: true },
    })

    if (!user || !verifyPassword(password, user.password)) {
      return Response.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const token = await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as 'ADMIN' | 'STUDENT',
      studentId: user.student?.id,
    })

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        studentId: user.student?.id ?? null,
      },
      token,
    })
    setSessionCookie(res, token)
    return res
  } catch (err) {
    console.error('Login error:', err)
    return Response.json({ error: 'Login failed' }, { status: 500 })
  }
}
