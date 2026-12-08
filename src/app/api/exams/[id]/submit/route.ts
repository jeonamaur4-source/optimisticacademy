import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { generateCertificateNo, getSessionFromRequest } from '@/lib/auth'
import { gradeFromPercentage } from '@/lib/resultMarks'

type ExamQuestion = {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  marks: number
  moduleName?: string
  subject?: string
}

type SubmittedAnswer = { questionId: string; selectedOption: number }

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params
    const body = await req.json()
    const { studentId, answers } = body as { studentId?: string; answers?: SubmittedAnswer[] }

    if (!studentId || !Array.isArray(answers)) {
      return Response.json({ error: 'studentId and answers array are required' }, { status: 400 })
    }

    if (session.role === 'STUDENT' && session.studentId !== studentId) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const exam = await db.exam.findUnique({ where: { id }, include: { course: true } })
    if (!exam) return Response.json({ error: 'Exam not found' }, { status: 404 })

    const student = await db.student.findUnique({ where: { id: studentId } })
    if (!student) return Response.json({ error: 'Student not found' }, { status: 404 })

    const previous = await db.examResult.findFirst({ where: { studentId, examId: id } })
    if (previous) return Response.json({ error: 'This exam has already been submitted' }, { status: 409 })

    let questions: ExamQuestion[]
    try {
      questions = JSON.parse(exam.questions)
    } catch {
      return Response.json({ error: 'Exam questions are malformed' }, { status: 500 })
    }

    let score = 0
    const gradedAnswers = answers.map((ans) => {
      const q = questions.find((qq) => qq.id === ans.questionId)
      if (!q) return { ...ans, correct: false, marksAwarded: 0, maxMarks: 0 }
      const correct = ans.selectedOption === q.correctAnswer
      const marksAwarded = correct ? q.marks : 0
      if (correct) score += q.marks
      return {
        questionId: ans.questionId,
        selectedOption: ans.selectedOption,
        correct,
        marksAwarded,
        maxMarks: q.marks,
        moduleName: q.moduleName || 'General',
        subject: q.subject || 'General',
      }
    })

    // For practical/typing exams with no MCQ questions, mark as PASS on submission instead of failing with 0
    const isPracticalOrNoMcq = !Array.isArray(questions) || questions.length === 0
    if (isPracticalOrNoMcq && exam.totalMarks > 0) {
      score = exam.totalMarks
    }

    const status = isPracticalOrNoMcq || score >= exam.totalMarks * 0.4 ? 'PASS' : 'FAIL'

    const result = await db.examResult.create({
      data: {
        studentId,
        examId: id,
        score,
        status,
        answers: JSON.stringify({ gradedAnswers }),
      },
    })

    // Issue one certificate automatically once every exam for the course is passed.
    const courseExams = await db.exam.findMany({
      where: { courseId: exam.courseId },
      select: { id: true, totalMarks: true },
    })
    const courseResults = await db.examResult.findMany({
      where: { studentId, examId: { in: courseExams.map((e) => e.id) } },
    })

    const allPassed =
      courseExams.length > 0 &&
      courseExams.every((e) =>
        courseResults.some((r) => r.examId === e.id && r.status === 'PASS')
      )

    let certificate = null
    if (allPassed) {
      const existing = await db.certificate.findFirst({
        where: { studentId, courseId: exam.courseId },
      })
      if (existing) {
        certificate = existing
      } else {
        const percentage =
          (courseResults.reduce((sum, r) => sum + r.score, 0) /
            Math.max(1, courseExams.reduce((sum, e) => sum + e.totalMarks, 0))) *
          100

        let certificateNo = generateCertificateNo()
        for (let i = 0; i < 10; i++) {
          if (!(await db.certificate.findUnique({ where: { certificateNo } }))) break
          certificateNo = generateCertificateNo()
        }

        certificate = await db.certificate.create({
          data: {
            studentId,
            courseId: exam.courseId,
            certificateNo,
            issueDate: new Date().toISOString().slice(0, 10),
            grade: gradeFromPercentage(percentage),
            template: 'default',
          },
        })
      }
    }

    return Response.json({
      result,
      score,
      status,
      totalMarks: exam.totalMarks,
      passThreshold: exam.totalMarks * 0.4,
      gradedAnswers,
      certificate,
    })
  } catch (err) {
    console.error('POST /api/exams/[id]/submit error:', err)
    return Response.json({ error: 'Failed to submit exam' }, { status: 500 })
  }
}
