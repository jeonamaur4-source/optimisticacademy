import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, generateAccountNo } from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const name = String(body?.name || '').trim()
    const email = String(body?.email || '').trim().toLowerCase()
    const password = String(body?.password || '')
    const role = body?.role === 'TEACHER' ? 'TEACHER' : 'STUDENT'
    const fatherName = String(body?.fatherName || '').trim()
    const mobile = String(body?.mobile || '').trim() || '0000000000'

    if (!name || !email || !password) return Response.json({ error: 'Name, email, and password are required' }, { status: 400 })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: 'Please enter a valid email address' }, { status: 400 })
    if (password.length < 4) return Response.json({ error: 'Password must be at least 4 characters' }, { status: 400 })

    const existing = await db.user.findUnique({ where: { email } })
    if (existing) return Response.json({ error: 'Email already registered. Please login or use another email.' }, { status: 409 })

    const result = await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, password: hashPassword(password), name, role },
        select: { id: true, email: true, name: true, role: true },
      })

      let student = null
      if (role === 'STUDENT') {
        student = await tx.student.create({
          data: {
            userId: user.id,
            accountNo: generateAccountNo(),
            studentName: name,
            fatherName: fatherName || 'Not Provided',
            motherName: 'Not Provided',
            dob: 'Not Provided',
            mobile,
            email,
            aadhaar: 'Not Provided',
            address: 'Not Provided',
            admissionDate: new Date().toLocaleDateString('en-IN'),
            status: 'ACTIVE',
          },
        })
      }
      return { user, student }
    })

    return Response.json({ ...result, message: `${role === 'TEACHER' ? 'Teacher' : 'Student'} account created successfully! Please login.` }, { status: 201 })
  } catch (err: any) {
    console.error('POST /api/auth/signup error:', err)
    if (err?.code === 'P2002') return Response.json({ error: 'This email or account number is already registered.' }, { status: 409 })
    return Response.json({ error: err?.message || 'Failed to create account' }, { status: 500 })
  }
}
