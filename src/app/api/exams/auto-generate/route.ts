import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import { attachMetadataToLegacyQuestions, buildQuestionsFromModules, parseCourseModules } from '@/lib/examGeneration'

// POST /api/exams/auto-generate - admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') return Response.json({ error: 'Forbidden' }, { status: 403 })

    const courses = await db.course.findMany({ include: { exams: true } })
    let created = 0
    let upgraded = 0
    let skipped = 0

    for (const course of courses) {
      const modules = parseCourseModules(course.modules)
      const existing = course.exams[0]

      if (existing) {
        try {
          const questions = JSON.parse(existing.questions)
          const upgradedQuestions = attachMetadataToLegacyQuestions(questions, modules)
          if (JSON.stringify(questions) !== JSON.stringify(upgradedQuestions)) {
            await db.exam.update({ where: { id: existing.id }, data: { questions: JSON.stringify(upgradedQuestions) } })
            upgraded++
          } else {
            skipped++
          }
        } catch {
          skipped++
        }
        continue
      }

      const questions = buildQuestionsFromModules(modules)
      if (!questions.length) {
        skipped++
        continue
      }

      await db.exam.create({
        data: {
          title: `${course.courseName} - Final Exam`,
          courseId: course.id,
          description: `Exam covering ${modules.map((m) => m.name).join(', ')}`,
          duration: 60,
          totalMarks: 100,
          questions: JSON.stringify(questions),
        },
      })
      created++
    }

    return Response.json({
      message: `Created ${created}, upgraded ${upgraded}, skipped ${skipped} course exam(s)`,
      created,
      upgraded,
      skipped,
    })
  } catch (err) {
    console.error('POST /api/exams/auto-generate error:', err)
    return Response.json({ error: 'Failed to auto-generate exams' }, { status: 500 })
  }
}
