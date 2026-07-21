import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import { calculateMarksheetTotals, gradeFromPercentage, resultFromPercentage } from '@/lib/resultMarks'

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') return Response.json({ error: 'Forbidden' }, { status: 403 })

    const { id } = await params
    const body = await req.json()
    const existing = await db.examResult.findUnique({ where: { id }, include: { exam: true } })
    if (!existing) return Response.json({ error: 'Result not found' }, { status: 404 })

    let current: any = {}
    try { current = existing.answers ? JSON.parse(existing.answers) : {} } catch { current = {} }
    if (Array.isArray(current)) current = { gradedAnswers: current }

    const moduleMarks = body.moduleMarks || body.manualMarks
    let score = body.score !== undefined ? Number(body.score) : existing.score
    let status = body.status || existing.status
    let percentage = existing.exam.totalMarks > 0 ? (existing.score / existing.exam.totalMarks) * 100 : 0

    if (moduleMarks && typeof moduleMarks === 'object') {
      const totals = calculateMarksheetTotals(moduleMarks)
      score = totals.obtained
      status = resultFromPercentage(totals.percentage)
      percentage = totals.percentage
      current.manualMarks = moduleMarks
    }

    const updated = await db.examResult.update({
      where: { id },
      data: {
        score: Math.max(0, Math.round(score)),
        status,
        answers: JSON.stringify(current),
      },
      include: { exam: { include: { course: true } }, student: true },
    })

    const cert = await db.certificate.findFirst({ where: { studentId: updated.studentId, courseId: updated.exam.courseId } })
    if (cert) {
      await db.certificate.update({ where: { id: cert.id }, data: { grade: gradeFromPercentage(percentage) } })
    }

    return Response.json({ result: updated, moduleMarks: current.manualMarks || {}, score: updated.score, status: updated.status })
  } catch (err) {
    console.error('PUT /api/exam-results/[id]/marks error:', err)
    return Response.json({ error: 'Failed to update marks' }, { status: 500 })
  }
}
