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

    const where: { courseId?: string; category?: string } = {}
    if (courseId) where.courseId = courseId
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
    const { title, description, url, thumbnail, duration, courseId, category } = body

    if (!title || !url) {
      return Response.json({ error: 'title and url are required' }, { status: 400 })
    }

    if (courseId) {
      const course = await db.course.findUnique({ where: { id: courseId } })
      if (!course) {
        return Response.json({ error: 'Course not found' }, { status: 404 })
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
