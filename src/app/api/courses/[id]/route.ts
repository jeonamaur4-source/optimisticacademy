import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/courses/[id] - any authenticated user
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const course = await db.course.findUnique({
      where: { id },
      include: {
        enrollments: { include: { student: true } },
        exams: true,
        videos: true,
      },
    })

    if (!course) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }

    return Response.json({ course })
  } catch (err) {
    console.error('GET /api/courses/[id] error:', err)
    return Response.json({ error: 'Failed to fetch course' }, { status: 500 })
  }
}

// PUT /api/courses/[id] - admin only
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

    const existing = await db.course.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }

    const {
      courseGroup,
      courseName,
      duration,
      admissionFee,
      tuitionFee,
      totalFee,
      modules,
    } = body

    // If courseName is changing, check uniqueness
    if (courseName && courseName !== existing.courseName) {
      const conflict = await db.course.findUnique({ where: { courseName } })
      if (conflict) {
        return Response.json({ error: 'Course name already exists' }, { status: 409 })
      }
    }

    const modulesStr =
      modules === undefined
        ? undefined
        : typeof modules === 'string'
        ? modules
        : JSON.stringify(modules)

    const updated = await db.course.update({
      where: { id },
      data: {
        ...(courseGroup !== undefined && { courseGroup }),
        ...(courseName !== undefined && { courseName }),
        ...(duration !== undefined && { duration: Number(duration) }),
        ...(admissionFee !== undefined && { admissionFee: Number(admissionFee) }),
        ...(tuitionFee !== undefined && { tuitionFee: Number(tuitionFee) }),
        ...(totalFee !== undefined && { totalFee: Number(totalFee) }),
        ...(modulesStr !== undefined && { modules: modulesStr }),
      },
    })

    return Response.json({ course: updated })
  } catch (err) {
    console.error('PUT /api/courses/[id] error:', err)
    return Response.json({ error: 'Failed to update course' }, { status: 500 })
  }
}

// DELETE /api/courses/[id] - admin only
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

    const existing = await db.course.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }

    await db.course.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/courses/[id] error:', err)
    return Response.json({ error: 'Failed to delete course' }, { status: 500 })
  }
}
