import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/exam-results?studentId=&examId=
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')
    const examId = searchParams.get('examId')

    // Students can only view their own results
    if (session.role === 'STUDENT' && studentId && session.studentId !== studentId) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const where: { studentId?: string; examId?: string } = {}
    if (studentId) where.studentId = studentId
    if (examId) where.examId = examId

    const results = await db.examResult.findMany({
      where,
      include: {
        exam: { include: { course: true } },
        student: {
          select: {
            id: true,
            name: true,
            accountNo: true,
            email: true,
          },
        },
      },
      orderBy: { takenAt: 'desc' },
    })

    return Response.json({ results })
  } catch (err) {
    console.error('GET /api/exam-results error:', err)
    return Response.json({ error: 'Failed to fetch exam results' }, { status: 500 })
    }
}

// POST /api/exam-results - Submit exam result
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { examId, score, answers } = body

    if (!examId || score === undefined) {
      return Response.json({ error: 'examId and score are required' }, { status: 400 })
    }

    // Check if already submitted
    const existing = await db.examResult.findFirst({
      where: {
        examId,
        studentId: session.studentId,
      },
    })

    if (existing) {
      return Response.json({ error: 'Exam already submitted' }, { status: 409 })
    }

    const result = await db.examResult.create({
      data: {
        examId,
        studentId: session.studentId,
        score,
        status: score >= 40 ? 'PASSED' : 'FAILED',
        answers: answers ? JSON.stringify(answers) : null,
      },
      include: {
        exam: { include: { course: true } },
      },
    })

    return Response.json({ result }, { status: 201 })
  } catch (err) {
    console.error('POST /api/exam-results error:', err)
    return Response.json({ error: 'Failed to submit exam result' }, { status: 500 })
  }
}
