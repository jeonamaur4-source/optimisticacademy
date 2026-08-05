import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest, hashPassword } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// GET /api/students/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    // Students can only access their own data
    if (session.role === 'STUDENT' && session.studentId !== id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const student = await db.student.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true, role: true } },
        enrollments: {
          include: { course: true },
          orderBy: { createdAt: 'desc' },
        },
        examResults: {
          include: { exam: { include: { course: true } } },
          orderBy: { takenAt: 'desc' },
        },
        certificates: {
          include: { course: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!student) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    return Response.json({ student })
  } catch (err) {
    console.error('GET /api/students/[id] error:', err)
    return Response.json({ error: 'Failed to fetch student' }, { status: 500 })
  }
}

// PUT /api/students/[id] - admin only
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await req.json()

    const existing = await db.student.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    const {
      studentName,
      fatherName,
      motherName,
      dob,
      mobile,
      email,
      aadhaar,
      address,
      image,
      admissionDate,
      status,
      password,
    } = body

    // Update student
    const updated = await db.student.update({
      where: { id },
      data: {
        ...(studentName !== undefined && { studentName }),
        ...(fatherName !== undefined && { fatherName }),
        ...(motherName !== undefined && { motherName }),
        ...(dob !== undefined && { dob }),
        ...(mobile !== undefined && { mobile }),
        ...(email !== undefined && { email: String(email).toLowerCase().trim() }),
        ...(aadhaar !== undefined && { aadhaar }),
        ...(address !== undefined && { address }),
        ...(image !== undefined && { image }),
        ...(admissionDate !== undefined && { admissionDate }),
        ...(status !== undefined && { status }),
      },
      include: {
        enrollments: { include: { course: true } },
      },
    })

    // Update linked user (email, name, and optionally password)
    const userUpdate: any = {}
    if (email !== undefined) userUpdate.email = String(email).toLowerCase().trim()
    if (studentName !== undefined) userUpdate.name = studentName
    if (password && String(password).trim().length >= 4) {
      userUpdate.password = hashPassword(String(password).trim())
    }
    if (Object.keys(userUpdate).length > 0) {
      await db.user.update({
        where: { id: existing.userId },
        data: userUpdate,
      })
    }

    return Response.json({ student: updated })
  } catch (err) {
    console.error('PUT /api/students/[id] error:', err)
    return Response.json({ error: 'Failed to update student' }, { status: 500 })
  }
}

// DELETE /api/students/[id] - admin only
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await db.student.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    // Cascade: deleting the User will cascade-delete the Student (per schema)
    await db.user.delete({ where: { id: existing.userId } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/students/[id] error:', err)
    return Response.json({ error: 'Failed to delete student' }, { status: 500 })
  }
}
