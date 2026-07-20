import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest, generateCertificateNo } from '@/lib/auth'

type ExamQuestion = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  marks: number
}

type SubmittedAnswer = {
  questionId: string
  selectedOption: number
}

// POST /api/exams/[id]/submit
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const body = await req.json()
    const { studentId, answers } = body as {
      studentId?: string
      answers?: SubmittedAnswer[]
    }

    if (!studentId || !Array.isArray(answers)) {
      return Response.json(
        { error: 'studentId and answers array are required' },
        { status: 400 },
      )
    }

    // Students can only submit for themselves
    if (session.role === 'STUDENT' && session.studentId !== studentId) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const exam = await db.exam.findUnique({ where: { id } })
    if (!exam) {
      return Response.json({ error: 'Exam not found' }, { status: 404 })
    }

    const student = await db.student.findUnique({ where: { id: studentId } })
    if (!student) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    // Parse questions
    let questions: ExamQuestion[] = []
    try {
      questions = JSON.parse(exam.questions)
    } catch {
      return Response.json({ error: 'Exam questions are malformed' }, { status: 500 })
    }

    // Calculate score
    let score = 0
    const gradedAnswers = answers.map((ans) => {
      const q = questions.find((qq) => qq.id === ans.questionId)
      if (!q) return { ...ans, correct: false, marksAwarded: 0 }
      const isCorrect = ans.selectedOption === q.correctAnswer
      const marksAwarded = isCorrect ? q.marks : 0
      if (isCorrect) score += q.marks
      return {
        questionId: ans.questionId,
        selectedOption: ans.selectedOption,
        correct: isCorrect,
        marksAwarded,
      }
    })

    // Determine pass/fail: pass if score >= 40% of totalMarks
    const passThreshold = exam.totalMarks * 0.4
    const status = score >= passThreshold ? 'PASS' : 'FAIL'

    // Create exam result
    const result = await db.examResult.create({
      data: {
        studentId,
        examId: id,
        score,
        status,
        answers: JSON.stringify(gradedAnswers),
      },
    })

    // A passed exam is a completed module. Create/update one certificate for the
    // student + course so the certificate and marksheet become available automatically.
    let certificate = null
    if (status === 'PASS') {
      const existingCertificate = await db.certificate.findFirst({ where: { studentId, courseId: exam.courseId } })
      const allResults = await db.examResult.findMany({
        where: { studentId, exam: { courseId: exam.courseId } },
        include: { exam: true },
      })
      const totalMax = allResults.reduce((sum, r) => sum + Number(r.exam.totalMarks || 0), 0)
      const totalScore = allResults.reduce((sum, r) => sum + Number(r.score || 0), 0)
      const overallPercentage = totalMax > 0 ? (totalScore / totalMax) * 100 : 0
      const grade = overallPercentage >= 90 ? 'A+' : overallPercentage >= 80 ? 'A' : overallPercentage >= 70 ? 'B+' : overallPercentage >= 60 ? 'B' : overallPercentage >= 50 ? 'C' : 'D'
      if (existingCertificate) {
        certificate = await db.certificate.update({ where: { id: existingCertificate.id }, data: { grade, status: 'ISSUED' } })
      } else {
        certificate = await db.certificate.create({ data: { studentId, courseId: exam.courseId, certificateNo: generateCertificateNo(), grade, issueDate: new Date().toISOString().slice(0, 10), template: 'default' } })
      }
    }

    return Response.json({
      result,
      score,
      status,
      totalMarks: exam.totalMarks,
      passThreshold,
      gradedAnswers,
      certificate,
    })
  } catch (err) {
    console.error('POST /api/exams/[id]/submit error:', err)
    return Response.json({ error: 'Failed to submit exam' }, { status: 500 })
  }
}
