import { NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/auth'
import { QUESTION_BANK, FALLBACK_QUESTIONS } from '@/lib/questionBank'

// POST /api/practice-test/submit
// Server-side grading so correct answers never reach the client until after submit.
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

    // Build a flat lookup of question text -> correct option text
    // by scanning the entire QUESTION_BANK plus FALLBACK_QUESTIONS.
    const lookup = new Map<string, string>()
    for (const subject of Object.keys(QUESTION_BANK)) {
      for (const q of QUESTION_BANK[subject]) {
        if (q && q.question && Array.isArray(q.options) && typeof q.correctAnswer === 'number') {
          lookup.set(q.question, q.options[q.correctAnswer])
        }
      }
    }
    for (const q of FALLBACK_QUESTIONS) {
      if (q && q.question && Array.isArray(q.options) && typeof q.correctAnswer === 'number') {
        lookup.set(q.question, q.options[q.correctAnswer])
      }
    }

    const results = questions.map((q: any) => {
      const id: string = q?.id ?? ''
      const question: string = q?.question ?? ''
      const options: string[] = Array.isArray(q?.options) ? q.options : []
      const marks: number = typeof q?.marks === 'number' ? q.marks : 0
      const studentAnswer: number | null =
        typeof answers?.[id] === 'number' ? Number(answers[id]) : null

      // Determine the correct option text from the lookup, then locate it
      // in the (shuffled) options array sent by the client.
      const correctText = lookup.get(question)
      let correctAnswer = -1
      if (correctText !== undefined) {
        correctAnswer = options.indexOf(correctText)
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
