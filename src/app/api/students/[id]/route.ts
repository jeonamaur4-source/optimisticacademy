import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest, hashPassword } from '@/lib/auth'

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
        user: {
          select: { id: true, email: true, name: true, role: true },
        },
      },
    })

    if (!student) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    return Response.json({ student })
  } catch (err: any) {
    console.error('GET /api/students/[id] error:', err)
    return Response.json(
      { error: `Failed to fetch student: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    )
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

    const existing = await db.student.findUnique({
      where: { id },
      select: { id: true, userId: true },
    })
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
      address,
      admissionDate,
      status,
      password,
    } = body

    const updated = await db.student.update({
      where: { id },
      data: {
        ...(studentName !== undefined && { studentName }),
        ...(fatherName !== undefined && { fatherName }),
        ...(motherName !== undefined && { motherName }),
        ...(dob !== undefined && { dob }),
        ...(mobile !== undefined && { mobile }),
        ...(email !== undefined && { email: String(email).toLowerCase().trim() }),
        ...(address !== undefined && { address }),
        ...(admissionDate !== undefined && { admissionDate }),
        ...(status !== undefined && { status }),
      },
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
      },
    })

    const userUpdate: any = {}
    if (email !== undefined) userUpdate.email = String(email).toLowerCase().trim()
    if (studentName !== undefined) userUpdate.name = studentName
    if (password && String(password).trim().length >= 4) {
      userUpdate.password = hashPassword(String(password).trim())
    }
    if (Object.keys(userUpdate).length > 0 && existing.userId) {
      await db.user.update({
        where: { id: existing.userId },
        data: userUpdate,
      })
    }

    return Response.json({ student: updated })
  } catch (err: any) {
    console.error('PUT /api/students/[id] error:', err)
    return Response.json(
      { error: `Failed to update student: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    )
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
    const existing = await db.student.findUnique({
      where: { id },
      select: { id: true, userId: true },
    })
    if (!existing) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    if (existing.userId) {
      await db.user.delete({ where: { id: existing.userId } })
    } else {
      await db.student.delete({ where: { id } })
    }

    return Response.json({ success: true })
  } catch (err: any) {
    console.error('DELETE /api/students/[id] error:', err)
    return Response.json(
      { error: `Failed to delete student: ${err?.message || 'Unknown error'}` },
      { status: 500 }
    )
  }
}
