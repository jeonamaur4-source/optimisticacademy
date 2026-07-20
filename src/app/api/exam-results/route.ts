import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import { getManualMarks } from '@/lib/resultMarks'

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
            studentName: true,
            accountNo: true,
            email: true,
          },
        },
      },
      orderBy: { takenAt: 'desc' },
    })

    return Response.json({
      results: results.map((result) => ({
        ...result,
        manualMarks: getManualMarks(result),
      })),
    })
  } catch (err) {
    console.error('GET /api/exam-results error:', err)
    return Response.json({ error: 'Failed to fetch exam results' }, { status: 500 })
  }
}
