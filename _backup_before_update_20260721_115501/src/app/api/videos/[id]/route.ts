import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/videos/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const video = await db.video.findUnique({
      where: { id },
      include: { course: true },
    })
    if (!video) {
      return Response.json({ error: 'Video not found' }, { status: 404 })
    }

    return Response.json({ video })
  } catch (err) {
    console.error('GET /api/videos/[id] error:', err)
    return Response.json({ error: 'Failed to fetch video' }, { status: 500 })
  }
}

// PUT /api/videos/[id] - admin only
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

    const existing = await db.video.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Video not found' }, { status: 404 })
    }

    const { title, description, url, thumbnail, duration, courseId, category, additionalCourseIds } = body

    if (courseId && courseId !== existing.courseId) {
      const course = await db.course.findUnique({ where: { id: courseId } })
      if (!course) {
        return Response.json({ error: 'Course not found' }, { status: 404 })
      }
    }

    // Process additional course IDs if provided
    let additionalIdsValue: string | null | undefined = undefined
    if (Array.isArray(additionalCourseIds)) {
      const cleanIds = Array.from(
        new Set(additionalCourseIds.filter((id: string) => id && id !== courseId)),
      )
      if (cleanIds.length > 0) {
        const validCourses = await db.course.findMany({
          where: { id: { in: cleanIds } },
          select: { id: true },
        })
        const validIds = validCourses.map((c) => c.id)
        additionalIdsValue = validIds.length > 0 ? JSON.stringify(validIds) : null
      } else {
        additionalIdsValue = null
      }
    }

    const updated = await db.video.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(url !== undefined && { url }),
        ...(thumbnail !== undefined && { thumbnail }),
        ...(duration !== undefined && { duration }),
        ...(courseId !== undefined && { courseId: courseId || null }),
        ...(additionalIdsValue !== undefined && { additionalCourseIds: additionalIdsValue }),
        ...(category !== undefined && { category }),
      },
      include: { course: true },
    })

    return Response.json({ video: updated })
  } catch (err) {
    console.error('PUT /api/videos/[id] error:', err)
    return Response.json({ error: 'Failed to update video' }, { status: 500 })
  }
}

// DELETE /api/videos/[id] - admin only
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

    const existing = await db.video.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Video not found' }, { status: 404 })
    }

    await db.video.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/videos/[id] error:', err)
    return Response.json({ error: 'Failed to delete video' }, { status: 500 })
  }
}
