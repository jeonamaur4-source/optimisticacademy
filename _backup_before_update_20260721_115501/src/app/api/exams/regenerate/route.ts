import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import { generateQuestionsForSubjects } from '@/lib/questionBank'

// POST /api/exams/regenerate - admin only
// Deletes ALL existing exams and regenerates fresh ones from question bank
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Delete ALL existing exams
    await db.exam.deleteMany({})

    const courses = await db.course.findMany()
    let created = 0

    for (const course of courses) {
      let subjects: string[] = []
      try {
        const modules = JSON.parse(course.modules)
        modules.forEach((m: any) => {
          if (m.subjects && Array.isArray(m.subjects)) {
            m.subjects.forEach((s: string) => subjects.push(s))
          }
        })
      } catch {
        continue
      }
      if (subjects.length === 0) continue

      // Use question bank to generate real subject-specific questions
      const questions = generateQuestionsForSubjects(subjects)

      if (questions.length === 0) continue

      await db.exam.create({
        data: {
          title: `${course.courseName} - Final Exam`,
          courseId: course.id,
          description: `Exam covering: ${subjects.join(', ')} (${questions.length} questions)`,
          duration: 60,
          totalMarks: 100,
          questions: JSON.stringify(questions),
        },
      })
      created++
    }

    return Response.json({
      message: `Deleted all old exams and created ${created} new exam(s) with real subject-specific questions`,
      created,
    })
  } catch (err) {
    console.error('POST /api/exams/regenerate error:', err)
    return Response.json({ error: 'Failed to regenerate exams' }, { status: 500 })
  }
}
