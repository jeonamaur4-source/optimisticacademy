import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

type ExamQuestion = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  marks: number
}

// Strip correctAnswer from questions for student view
function sanitizeQuestionsForStudent(questionsJson: string) {
  try {
    const arr: ExamQuestion[] = JSON.parse(questionsJson)
    return arr.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      marks: q.marks,
    }))
  } catch {
    return []
  }
}

// GET /api/exams?courseId=&studentId=
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const courseId = searchParams.get('courseId')
    const studentId = searchParams.get('studentId')

    // ✅ FIXED: For students, get exams from their ENROLLED courses
    if (session.role === 'STUDENT') {
      const targetStudentId = studentId || session.studentId
      
      // Get student's enrollments to find their course IDs
      const enrollments = await db.enrollment.findMany({
        where: { studentId: targetStudentId },
        select: { courseId: true }
      })
      
      const enrolledCourseIds = enrollments.map(e => e.courseId)
      
      // Build where clause - only include courses student is enrolled in
      const where: any = {}
      if (enrolledCourseIds.length > 0) {
        if (courseId) {
          // If specific courseId requested, check if student is enrolled in it
          if (enrolledCourseIds.includes(courseId)) {
            where.courseId = courseId
          } else {
            // Student not enrolled in this specific course, return empty
            return Response.json({ exams: [] })
          }
        } else {
          // Return all exams for all enrolled courses
          where.courseId = { in: enrolledCourseIds }
        }
      } else {
        // No enrollments found - return empty array
        return Response.json({ exams: [] })
      }

      const exams = await db.exam.findMany({
        where,
        include: { course: true },
        orderBy: { createdAt: 'desc' },
      })

      // Sanitize questions for student (remove correct answers)
      const sanitized = exams.map((exam) => ({
        ...exam,
        questions: sanitizeQuestionsForStudent(exam.questions),
      }))

      // Attach attempt info for this student
      const attempts = await db.examResult.findMany({
        where: { studentId: targetStudentId },
        select: { examId: true, score: true, status: true, takenAt: true, id: true },
      })
      const attemptMap = new Map(attempts.map((a) => [a.examId, a]))

      const final = sanitized.map((exam) => ({
        ...exam,
        attempt: attemptMap.get(exam.id) || null,
      }))

      return Response.json({ exams: final })
    }

    // For ADMIN/TEACHER - original behavior
    const where: { courseId?: string } = {}
    if (courseId) where.courseId = courseId

    const exams = await db.exam.findMany({
      where,
      include: { course: true },
      orderBy: { createdAt: 'desc' },
    })

    const isAdmin = session.role === 'ADMIN'
    const targetStudentId = studentId

    let results: typeof exams = exams
    if (!isAdmin) {
      results = exams.map((e) => ({ ...e })) as typeof exams
    }

    const sanitized = results.map((exam) => {
      const obj: Record<string, unknown> = {
        ...exam,
        questions: isAdmin
          ? exam.questions
          : sanitizeQuestionsForStudent(exam.questions),
      }
      return obj
    })

    // If studentId provided, attach attempt info
    let final = sanitized
    if (targetStudentId) {
      const attempts = await db.examResult.findMany({
        where: { studentId: targetStudentId },
        select: { examId: true, score: true, status: true, takenAt: true, id: true },
      })
      const attemptMap = new Map(attempts.map((a) => [a.examId, a]))
      final = sanitized.map((exam) => ({
        ...exam,
        attempt: attemptMap.get(exam.id) || null,
      }))
    }

    return Response.json({ exams: final })
  } catch (err) {
    console.error('GET /api/exams error:', err)
    return Response.json({ error: 'Failed to fetch exams' }, { status: 500 })
  }
}

// POST /api/exams - admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { title, courseId, description, duration, totalMarks, questions } = body

    if (!title || !courseId) {
      return Response.json(
        { error: 'title and courseId are required' },
        { status: 400 },
      )
    }

    const course = await db.course.findUnique({ where: { id: courseId } })
    if (!course) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }

    // questions is an array - serialize to JSON string
    const questionsStr =
      typeof questions === 'string' ? questions : JSON.stringify(questions || [])

    const exam = await db.exam.create({
      data: {
        title,
        courseId,
        description: description || null,
        duration: Number(duration) || 60,
        totalMarks: Number(totalMarks) || 100,
        questions: questionsStr,
      },
      include: { course: true },
    })

    return Response.json({ exam }, { status: 201 })
  } catch (err) {
    console.error('POST /api/exams error:', err)
    return Response.json({ error: 'Failed to create exam' }, { status: 500 })
  }
}
