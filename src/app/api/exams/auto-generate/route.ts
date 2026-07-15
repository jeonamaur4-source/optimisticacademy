import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// POST /api/exams/auto-generate - admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const courses = await db.course.findMany({ include: { exams: true } })

    // Question templates with varied correct answers
    const templates = [
      {
        q: (s: string) => `Which of the following is correct about ${s}?`,
        opts: (s: string) => [
          `It is an important component of computer education`,
          `It refers to a type of food item`,
          `It is a brand of mobile phone`,
          `It is a country name`,
        ],
        correct: 0,
      },
      {
        q: (s: string) => `What does ${s} primarily deal with?`,
        opts: (s: string) => [
          `Cooking recipes`,
          `Computer-related concepts and applications`,
          `Geography and maps`,
          `Sports and games`,
        ],
        correct: 1,
      },
      {
        q: (s: string) => `In which category does ${s} fall?`,
        opts: (s: string) => [
          `Medical Science`,
          `Agriculture`,
          `Computer Education / Information Technology`,
          `Music and Arts`,
        ],
        correct: 2,
      },
      {
        q: (s: string) => `Why is learning ${s} important?`,
        opts: (s: string) => [
          `It helps in understanding computer fundamentals`,
          `It is only for entertainment`,
          `It has no real-world use`,
          `It is illegal to learn`,
        ],
        correct: 0,
      },
      {
        q: (s: string) => `Which statement about ${s} is TRUE?`,
        opts: (s: string) => [
          `It is irrelevant to modern technology`,
          `It is only used in the 1990s`,
          `It is a useful skill in today's digital world`,
          `It cannot be learned by students`,
        ],
        correct: 2,
      },
      {
        q: (s: string) => `A student learning ${s} will gain knowledge in:`,
        opts: (s: string) => [
          `Computer applications and technology`,
          `Driving vehicles`,
          `Singing and dancing`,
          `Farming techniques`,
        ],
        correct: 0,
      },
      {
        q: (s: string) => `Which is the BEST description of ${s}?`,
        opts: (s: string) => [
          `A sports activity`,
          `A subject taught in computer institutes`,
          `A religious practice`,
          `A type of clothing`,
        ],
        correct: 1,
      },
      {
        q: (s: string) => `${s} is most commonly used in:`,
        opts: (s: string) => [
          `Kitchen for cooking`,
          `Computer systems and software`,
          `Gardening tools`,
          `Musical instruments`,
        ],
        correct: 1,
      },
      {
        q: (s: string) => `If a student wants to master ${s}, they should:`,
        opts: (s: string) => [
          `Ignore it completely`,
          `Practice regularly on a computer`,
          `Only read about it without practice`,
          `Avoid attending classes`,
        ],
        correct: 1,
      },
    ]

    let created = 0
    let skipped = 0
    for (const course of courses) {
      if (course.exams.length > 0) {
        skipped++
        continue
      }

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

      const questions: any[] = []
      let qNum = 0
      const marksPerQ = Math.floor(100 / (subjects.length * 3))

      subjects.forEach((subject) => {
        const shuffled = [...templates].sort(() => Math.random() - 0.5)
        for (let i = 0; i < 3 && i < shuffled.length; i++) {
          qNum++
          const tpl = shuffled[i]
          const opts = tpl.opts(subject)
          const correctText = opts[tpl.correct]
          const shuffledOpts = [...opts].sort(() => Math.random() - 0.5)
          const newCorrect = shuffledOpts.indexOf(correctText)

          questions.push({
            id: `q${qNum}`,
            question: tpl.q(subject),
            options: shuffledOpts,
            correctAnswer: newCorrect,
            marks: marksPerQ,
          })
        }
      })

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
      message: `Created ${created} exam(s), skipped ${skipped} course(s) with existing exams`,
      created,
      skipped,
    })
  } catch (err) {
    console.error('POST /api/exams/auto-generate error:', err)
    return Response.json({ error: 'Failed to auto-generate exams' }, { status: 500 })
  }
}
