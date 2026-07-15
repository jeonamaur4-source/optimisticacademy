import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/videos?courseId=&category=
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const courseId = searchParams.get('courseId')
    const category = searchParams.get('category')

    const where: { OR?: any[]; category?: string } = {}
    if (courseId) {
      // Include videos where courseId matches OR additionalCourseIds contains courseId
      where.OR = [
        { courseId },
        { additionalCourseIds: { contains: `"${courseId}"` } },
      ]
    }
    if (category) where.category = category

    const videos = await db.video.findMany({
      where,
      include: { course: true },
      orderBy: { createdAt: 'desc' },
    })

    return Response.json({ videos })
  } catch (err) {
    console.error('GET /api/videos error:', err)
    return Response.json({ error: 'Failed to fetch videos' }, { status: 500 })
  }
}

// POST /api/videos - admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { title, description, url, thumbnail, duration, courseId, category, additionalCourseIds } = body

    if (!title || !url) {
      return Response.json({ error: 'title and url are required' }, { status: 400 })
    }

    if (courseId) {
      const course = await db.course.findUnique({ where: { id: courseId } })
      if (!course) {
        return Response.json({ error: 'Course not found' }, { status: 404 })
      }
    }

    // Validate additional course IDs if provided
    let additionalIdsJson: string | null = null
    if (Array.isArray(additionalCourseIds) && additionalCourseIds.length > 0) {
      // Filter out the primary courseId and dedupe
      const cleanIds = Array.from(
        new Set(additionalCourseIds.filter((id: string) => id && id !== courseId)),
      )
      if (cleanIds.length > 0) {
        const validCourses = await db.course.findMany({
          where: { id: { in: cleanIds } },
          select: { id: true },
        })
        const validIds = validCourses.map((c) => c.id)
        if (validIds.length > 0) {
          additionalIdsJson = JSON.stringify(validIds)
        }
      }
    }

    const video = await db.video.create({
      data: {
        title,
        description: description || null,
        url,
        thumbnail: thumbnail || null,
        duration: duration || null,
        courseId: courseId || null,
        additionalCourseIds: additionalIdsJson,
        category: category || 'GENERAL',
      },
      include: { course: true },
    })

    return Response.json({ video }, { status: 201 })
  } catch (err) {
    console.error('POST /api/videos error:', err)
    return Response.json({ error: 'Failed to create video' }, { status: 500 })
  }
}
