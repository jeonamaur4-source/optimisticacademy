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

// GET /api/exams/[id] - get exam with questions parsed
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const exam = await db.exam.findUnique({
      where: { id },
      include: { course: true },
    })

    if (!exam) {
      return Response.json({ error: 'Exam not found' }, { status: 404 })
    }

    const isAdmin = session.role === 'ADMIN'

    let parsedQuestions: unknown
    try {
      const raw: ExamQuestion[] = JSON.parse(exam.questions)
      parsedQuestions = isAdmin
        ? raw
        : raw.map((q) => ({
            id: q.id,
            question: q.question,
            options: q.options,
            marks: q.marks,
          }))
    } catch {
      parsedQuestions = []
    }

    return Response.json({
      exam: {
        ...exam,
        questions: parsedQuestions,
        questionsRaw: undefined,
      },
    })
  } catch (err) {
    console.error('GET /api/exams/[id] error:', err)
    return Response.json({ error: 'Failed to fetch exam' }, { status: 500 })
  }
}

// PUT /api/exams/[id] - admin only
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

    const existing = await db.exam.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Exam not found' }, { status: 404 })
    }

    const { title, courseId, description, duration, totalMarks, questions } = body

    if (courseId) {
      const course = await db.course.findUnique({ where: { id: courseId } })
      if (!course) {
        return Response.json({ error: 'Course not found' }, { status: 404 })
      }
    }

    const questionsStr =
      questions === undefined
        ? undefined
        : typeof questions === 'string'
        ? questions
        : JSON.stringify(questions)

    const updated = await db.exam.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(courseId !== undefined && { courseId }),
        ...(description !== undefined && { description }),
        ...(duration !== undefined && { duration: Number(duration) }),
        ...(totalMarks !== undefined && { totalMarks: Number(totalMarks) }),
        ...(questionsStr !== undefined && { questions: questionsStr }),
      },
      include: { course: true },
    })

    return Response.json({ exam: updated })
  } catch (err) {
    console.error('PUT /api/exams/[id] error:', err)
    return Response.json({ error: 'Failed to update exam' }, { status: 500 })
  }
}

// DELETE /api/exams/[id] - admin only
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

    const existing = await db.exam.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Exam not found' }, { status: 404 })
    }

    await db.exam.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/exams/[id] error:', err)
    return Response.json({ error: 'Failed to delete exam' }, { status: 500 })
  }
}

// Helper export for sanitization (not a route)
export { sanitizeQuestionsForStudent }
