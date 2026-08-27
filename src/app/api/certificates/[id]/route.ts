import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// GET /api/certificates/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const certificate = await db.certificate.findUnique({
      where: { id },
      include: { student: true, course: true },
    })

    if (!certificate) {
      return Response.json({ error: 'Certificate not found' }, { status: 404 })
    }

    // Students can only view their own
    if (session.role === 'STUDENT' && certificate.studentId !== session.studentId) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    return Response.json({ certificate })
  } catch (err) {
    console.error('GET /api/certificates/[id] error:', err)
    return Response.json({ error: 'Failed to fetch certificate' }, { status: 500 })
  }
}

// PUT /api/certificates/[id] - admin only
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

    const existing = await db.certificate.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Certificate not found' }, { status: 404 })
    }

    const { studentId, courseId, grade, issueDate, status, template } = body

    if (courseId && courseId !== existing.courseId) {
      const course = await db.course.findUnique({ where: { id: courseId } })
      if (!course) {
        return Response.json({ error: 'Course not found' }, { status: 404 })
      }
    }

    if (studentId && studentId !== existing.studentId) {
      const student = await db.student.findUnique({ where: { id: studentId } })
      if (!student) {
        return Response.json({ error: 'Student not found' }, { status: 404 })
      }
    }

    const updated = await db.certificate.update({
      where: { id },
      data: {
        ...(studentId !== undefined && { studentId }),
        ...(courseId !== undefined && { courseId }),
        ...(grade !== undefined && { grade }),
        ...(issueDate !== undefined && { issueDate }),
        ...(status !== undefined && { status }),
        ...(template !== undefined && { template }),
      },
      include: { student: true, course: true },
    })

    return Response.json({ certificate: updated })
  } catch (err) {
    console.error('PUT /api/certificates/[id] error:', err)
    return Response.json({ error: 'Failed to update certificate' }, { status: 500 })
  }
}

// DELETE /api/certificates/[id] - admin only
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

    const existing = await db.certificate.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Certificate not found' }, { status: 404 })
    }

    await db.certificate.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/certificates/[id] error:', err)
    return Response.json({ error: 'Failed to delete certificate' }, { status: 500 })
  }
}
