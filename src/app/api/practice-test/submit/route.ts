import { NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { decodeAnswerHex } from '@/lib/questionBank'

// POST /api/practice-test/submit
// Server-side grading using hex-encoded correct answer text inside the question's ID (_ANS_[hex]).
// This completely avoids any mismatch bugs, unknown encoding errors, or stale lookups.
//
// Request body:
//   {
//     questions: [{ id, question, options: string[], marks }],
//     answers: { [questionId]: number }   // selected option index, or undefined if skipped
//   }
//
// Response:
//   {
//     results: [{ id, question, options, correctAnswer, studentAnswer, isCorrect, marks }],
//     totalMarks, obtainedMarks, percentage, totalQuestions, correctCount
//   }
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { questions, answers } = body || {}

    if (!Array.isArray(questions) || typeof answers !== 'object' || answers === null) {
      return Response.json(
        { error: 'questions (array) and answers (object) are required' },
        { status: 400 },
      )
    }

    const results = questions.map((q: any) => {
      const id: string = q?.id ?? ''
      const question: string = q?.question ?? ''
      const options: string[] = Array.isArray(q?.options) ? q.options : []
      const marks: number = typeof q?.marks === 'number' ? q.marks : 0
      const studentAnswer: number | null =
        typeof answers?.[id] === 'number' ? Number(answers[id]) : null

      // Extract hex string after _ANS_ from question ID
      const match = id.match(/_ANS_([0-9a-fA-F]+)$/)
      let correctText = ''
      if (match && match[1]) {
        correctText = decodeAnswerHex(match[1])
      }

      // Match correctText against options array (case-insensitive & trimmed)
      let correctAnswer = -1
      if (correctText) {
        const normCorrect = correctText.trim().toLowerCase()
        correctAnswer = options.findIndex(
          (opt) => String(opt || '').trim().toLowerCase() === normCorrect,
        )
      }

      const isCorrect =
        studentAnswer !== null &&
        correctAnswer >= 0 &&
        studentAnswer === correctAnswer

      return {
        id,
        question,
        options,
        correctAnswer,
        studentAnswer,
        isCorrect,
        marks: isCorrect ? marks : 0,
      }
    })

    const totalMarks = questions.reduce(
      (sum: number, q: any) => sum + (typeof q?.marks === 'number' ? q.marks : 0),
      0,
    )
    const obtainedMarks = results.reduce((sum: number, r: any) => sum + (r.marks || 0), 0)
    const correctCount = results.filter((r: any) => r.isCorrect).length
    const totalQuestions = questions.length
    const percentage =
      totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 100) : 0

    return Response.json({
      results,
      totalMarks,
      obtainedMarks,
      percentage,
      totalQuestions,
      correctCount,
    })
  } catch (err) {
    console.error('POST /api/practice-test/submit error:', err)
    return Response.json({ error: 'Failed to grade practice test' }, { status: 500 })
  }
}
