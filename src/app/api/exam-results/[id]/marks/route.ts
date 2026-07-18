import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import { ensureCertificateForPassedExam } from '@/lib/certificateUtils'

// PUT /api/exam-results/[id]/marks - admin only - edit marks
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
    const { score } = body

    const existing = await db.examResult.findUnique({ where: { id }, include: { exam: true } })
    if (!existing) {
      return Response.json({ error: 'Result not found' }, { status: 404 })
    }

    const nextScore = score !== undefined
      ? Math.max(0, Number(score) || 0)
      : existing.score
    const totalMarks = Math.max(1, existing.exam?.totalMarks || 1)
    const nextStatus = nextScore >= totalMarks * 0.4 ? 'PASS' : 'FAIL'

    const updated = await db.examResult.update({
      where: { id },
      data: {
        score: nextScore,
        status: nextStatus,
      },
      include: { exam: true, student: true },
    })

    const certificate = await ensureCertificateForPassedExam({
      studentId: updated.studentId,
      courseId: updated.exam.courseId,
      score: updated.score,
      totalMarks: updated.exam.totalMarks,
    })

    return Response.json({ result: updated, certificate })
  } catch (err) {
    console.error('PUT /api/exam-results/[id]/marks error:', err)
    return Response.json({ error: 'Failed to update marks' }, { status: 500 })
  }
}
