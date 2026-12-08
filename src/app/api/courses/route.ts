import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/courses - any authenticated user
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const courses = await db.course.findMany({
      orderBy: { courseName: 'asc' },
      include: {
        _count: { select: { enrollments: true, exams: true, videos: true } },
      },
    })
    return Response.json({ courses })
  } catch (err) {
    console.error('GET /api/courses error:', err)
    return Response.json({ error: 'Failed to fetch courses' }, { status: 500 })
  }
}

// POST /api/courses - admin only (auto-creates a default exam for the new course)
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const {
      courseGroup,
      courseName,
      duration,
      admissionFee,
      tuitionFee,
      totalFee,
      modules,
    } = body

    if (!courseGroup || !courseName || duration === undefined) {
      return Response.json(
        { error: 'courseGroup, courseName, and duration are required' },
        { status: 400 },
      )
    }

    // Ensure modules is a JSON string
    const modulesStr = typeof modules === 'string' ? modules : JSON.stringify(modules || [])

    const existing = await db.course.findUnique({ where: { courseName } })
    if (existing) {
      return Response.json({ error: 'Course name already exists' }, { status: 409 })
    }

    const course = await db.course.create({
      data: {
        courseGroup,
        courseName,
        duration: Number(duration),
        admissionFee: Number(admissionFee) || 0,
        tuitionFee: Number(tuitionFee) || 0,
        totalFee: Number(totalFee) || 0,
        modules: modulesStr,
      },
    })

    // Auto-create a default exam for the newly added course so students can immediately appear & get auto-certified
    await db.exam.create({
      data: {
        courseId: course.id,
        title: `${course.courseName} - Final Exam`,
        duration: 30,
        totalMarks: 100,
        questions: '[]',
        isActive: true,
      },
    })

    return Response.json({ course }, { status: 201 })
  } catch (err) {
    console.error('POST /api/courses error:', err)
    return Response.json({ error: 'Failed to create course' }, { status: 500 })
  }
}
