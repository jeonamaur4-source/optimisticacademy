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
    let existing = null
    let examId = ''
    let studentId = body.studentId
    let courseId = body.courseId

    if (id === 'new') {
      if (!studentId || !courseId) {
        return Response.json({ error: 'studentId and courseId are required for new results' }, { status: 400 })
      }
      // Find or create an Exam for this course
      let exam = await db.exam.findFirst({
        where: { courseId },
        orderBy: { createdAt: 'desc' },
      })
      if (!exam) {
        const course = await db.course.findUnique({ where: { id: courseId } })
        if (!course) return Response.json({ error: 'Course not found' }, { status: 404 })
        exam = await db.exam.create({
          data: {
            title: `${course.courseName} - Final Exam`,
            courseId,
            description: `Exam for ${course.courseName}`,
            duration: 60,
            totalMarks: 100,
            questions: '[]',
          }
        })
      }
      examId = exam.id

      // Find or create the ExamResult
      existing = await db.examResult.findFirst({
        where: { studentId, examId },
        include: { exam: true }
      })
      if (!existing) {
        existing = await db.examResult.create({
          data: {
            studentId,
            examId,
            score: 0,
            status: 'PASS',
            answers: '{}',
          },
          include: { exam: true }
        })
      }
    } else {
      existing = await db.examResult.findUnique({ where: { id }, include: { exam: true } })
      if (!existing) return Response.json({ error: 'Result not found' }, { status: 404 })
      studentId = existing.studentId
      courseId = existing.exam.courseId
    }

    let current: any = {}
    try { current = existing.answers ? JSON.parse(existing.answers) : {} } catch { current = {} }
    if (Array.isArray(current)) current = { gradedAnswers: current }

    const moduleMarks = body.moduleMarks || body.manualMarks
    let score = body.score !== undefined ? Number(body.score) : existing.score
    let status = body.status || existing.status
    let examTotalMarks = existing.exam.totalMarks || 100

    if (moduleMarks && typeof moduleMarks === 'object') {
      const totals = calculateMarksheetTotals(moduleMarks)
      score = totals.obtained
      status = resultFromPercentage(totals.percentage)
      examTotalMarks = totals.total
      current.manualMarks = moduleMarks

      // Synchronize the Exam's totalMarks to match the marksheet total maximum marks
      if (totals.total > 0) {
        await db.exam.update({
          where: { id: existing.examId },
          data: { totalMarks: totals.total }
        })
      }
    }

    const percentage = examTotalMarks > 0 ? (score / examTotalMarks) * 100 : 0

    const updated = await db.examResult.update({
      where: { id: existing.id },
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
