import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import { generateQuestionsForSubjects } from '@/lib/questionBank'

export const dynamic = 'force-dynamic'

// GET /api/practice-test
// Any authenticated user. Generates a random practice test with 10 questions.
// - Students: questions pulled from subjects of their enrolled courses.
// - Admin: questions pulled from subjects of all courses.
// Returns questions WITHOUT correctAnswer so students cannot cheat.
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    // Determine which courses to pull subjects from
    let courses
    if (session.role === 'STUDENT') {
      if (!session.studentId) {
        return Response.json({ error: 'No student profile linked to session' }, { status: 403 })
      }
      const enrollments = await db.enrollment.findMany({
        where: { studentId: session.studentId },
        include: { course: true },
      })
      courses = enrollments
        .map((e) => e.course)
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
    } else {
      // Admin: all courses
      courses = await db.course.findMany()
    }

    if (courses.length === 0) {
      return Response.json({ questions: [] })
    }

    // Collect all subjects from course modules
    const subjectSet = new Set<string>()
    for (const course of courses) {
      try {
        const modules = JSON.parse(course.modules)
        if (Array.isArray(modules)) {
          for (const m of modules) {
            if (m && Array.isArray(m.subjects)) {
              for (const s of m.subjects) {
                if (typeof s === 'string') subjectSet.add(s)
              }
            }
          }
        }
      } catch {
        // skip malformed modules
      }
    }

    const subjects = Array.from(subjectSet)
    if (subjects.length === 0) {
      return Response.json({ questions: [] })
    }

    // Generate unique questions from the question bank, then pick 10 random
    const allQuestions = generateQuestionsForSubjects(subjects)

    // Shuffle and pick up to 10
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5)
    const picked = shuffled.slice(0, 10)

    // Strip correctAnswer so students can't cheat
    const safeQuestions = picked.map(({ id, question, options, marks }) => ({
      id,
      question,
      options,
      marks,
    }))

    return Response.json({ questions: safeQuestions })
  } catch (err) {
    console.error('GET /api/practice-test error:', err)
    return Response.json({ error: 'Failed to generate practice test' }, { status: 500 })
  }
}
