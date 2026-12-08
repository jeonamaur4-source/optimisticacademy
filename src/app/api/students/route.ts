import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import {
  getSessionFromRequest,
  hashPassword,
  generateAccountNo,
} from '@/lib/auth'

// GET /api/students - admin only - list all students
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1', 10)
    const limit = parseInt(searchParams.get('limit') || '20', 10)

    const where = search
      ? {
          OR: [
            { studentName: { contains: search } },
            { email: { contains: search } },
            { mobile: { contains: search } },
            { accountNo: { contains: search } },
            { fatherName: { contains: search } },
          ],
        }
      : {}

    const [students, total] = await Promise.all([
      db.student.findMany({
        where,
        select: {
          id: true,
          userId: true,
          accountNo: true,
          studentName: true,
          fatherName: true,
          motherName: true,
          dob: true,
          mobile: true,
          email: true,
          address: true,
          admissionDate: true,
          status: true,
          createdAt: true,
          enrollments: {
            select: {
              id: true,
              studentId: true,
              courseId: true,
              course: {
                select: {
                  id: true,
                  courseName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.student.count({ where }),
    ])

    return Response.json({
      students,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    })
  } catch (err: any) {
    console.error('GET /api/students error:', err)
    return Response.json(
      { error: `Failed to fetch students: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    )
  }
}

// POST /api/students - admin only - create student + user account
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const {
      studentName,
      fatherName,
      motherName,
      dob,
      mobile,
      email,
      address,
      admissionDate,
      password,
    } = body

    if (!studentName || !email || !mobile) {
      return Response.json(
        { error: 'studentName, email, and mobile are required' },
        { status: 400 },
      )
    }

    const normalizedEmail = String(email).toLowerCase().trim()
    const finalPassword =
      password && String(password).trim().length >= 4
        ? String(password).trim()
        : 'student123'

    const existingUser = await db.user.findUnique({ where: { email: normalizedEmail } })
    if (existingUser) {
      return Response.json({ error: 'Email already registered' }, { status: 409 })
    }

    const hashedPassword = hashPassword(finalPassword)

    let accountNo = generateAccountNo()
    let attempts = 0
    while (attempts < 10) {
      const existing = await db.student.findUnique({ where: { accountNo } })
      if (!existing) break
      accountNo = generateAccountNo()
      attempts++
    }

    const user = await db.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        name: studentName,
        role: 'STUDENT',
        student: {
          create: {
            accountNo,
            studentName,
            fatherName: fatherName || '',
            motherName: motherName || '',
            dob: dob || '',
            mobile,
            email: normalizedEmail,
            address: address || '',
            admissionDate: admissionDate || new Date().toISOString().slice(0, 10),
          },
        },
      },
      include: { student: { select: { id: true, accountNo: true, studentName: true } } },
    })

    return Response.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        student: user.student,
      },
      { status: 201 },
    )
  } catch (err: any) {
    console.error('POST /api/students error:', err)
    return Response.json(
      { error: `Failed to create student: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    )
  }
}
