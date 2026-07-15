import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

// POST /api/auth/signup - public route for self-registration
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, password, role } = body

    if (!name || !email || !password) {
      return Response.json(
        { error: 'Name, email, and password are required' },
        { status: 400 },
      )
    }

    if (password.length < 4) {
      return Response.json(
        { error: 'Password must be at least 4 characters' },
        { status: 400 },
      )
    }

    // Only STUDENT and TEACHER can self-register (not ADMIN)
    const finalRole = role === 'TEACHER' ? 'TEACHER' : 'STUDENT'

    const normalizedEmail = String(email).toLowerCase().trim()

    // Check if email already exists
    const existingUser = await db.user.findUnique({ where: { email: normalizedEmail } })
    if (existingUser) {
      return Response.json({ error: 'Email already registered' }, { status: 409 })
    }

    const hashedPassword = hashPassword(String(password))

    const user = await db.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        name: String(name).trim(),
        role: finalRole,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    })

    return Response.json(
      {
        user,
        message: `${finalRole === 'TEACHER' ? 'Teacher' : 'Student'} account created successfully! Please login.`,
      },
      { status: 201 },
    )
  } catch (err) {
    console.error('POST /api/auth/signup error:', err)
    return Response.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
