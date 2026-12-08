import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  setSessionCookie,
  createSession,
  verifyPassword,
} from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password } = body

    if (!email || !password) {
      return Response.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const user = await (db as any)?.user?.findUnique?.({
      where: { email: normalizedEmail },
      include: { student: { select: { id: true } } },
    })

    if (!user || !verifyPassword(String(password), user.password)) {
      return Response.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    const token = await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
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
  } catch (err: any) {
    console.error('Login error:', err)
    return Response.json(
      { error: `Login failed: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    )
  }
}
