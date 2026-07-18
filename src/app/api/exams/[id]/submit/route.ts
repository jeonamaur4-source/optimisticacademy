import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import { ensureCertificateForPassedExam } from '@/lib/certificateUtils'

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

    // Automatically issue/update the student's certificate when the exam is passed.
    const certificate = await ensureCertificateForPassedExam({
      studentId,
      courseId: exam.courseId,
      score,
      totalMarks: exam.totalMarks,
    })

    return Response.json({
      result,
      certificate,
      score,
      status,
      totalMarks: exam.totalMarks,
      passThreshold,
      gradedAnswers,
    })
  } catch (err) {
    console.error('POST /api/exams/[id]/submit error:', err)
    return Response.json({ error: 'Failed to submit exam' }, { status: 500 })
  }
}
