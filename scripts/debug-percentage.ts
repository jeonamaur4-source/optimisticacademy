import { PrismaClient } from '@prisma/client'
import { buildModuleMarks, calculateMarksheetTotals } from '../src/lib/resultMarks'

const db = new PrismaClient()

async function main() {
  try {
    console.log('--- DB Debug ---')
    // Get all students
    const students = await db.student.findMany({
      include: {
        enrollments: { include: { course: true } },
        results: { include: { exam: true } },
        certificates: true
      }
    })

    console.log(`Found ${students.length} student(s)`)

    for (const student of students) {
      console.log(`\nStudent: ${student.studentName} (${student.accountNo})`)
      const enrollment = student.enrollments[0]
      if (!enrollment) {
        console.log(' No enrollment')
        continue
      }
      const course = enrollment.course
      console.log(` Course: ${course.courseName}`)

      const results = student.results
      console.log(` Exam Results Count: ${results.length}`)
      results.forEach((r, idx) => {
        console.log(`  Result ${idx+1}: Exam="${r.exam.title}", Score=${r.score}/${r.exam.totalMarks}, AnswersLength=${r.answers?.length}`)
      })

      let modules: any[] = []
      try {
        modules = JSON.parse(course.modules)
      } catch {
        modules = []
      }
      console.log(` Course Modules Count: ${modules.length}`)

      const moduleMarks = buildModuleMarks(modules, results)
      console.log(' buildModuleMarks output:', JSON.stringify(moduleMarks, null, 2))

      const totals = calculateMarksheetTotals(moduleMarks)
      console.log(' calculateMarksheetTotals output:', JSON.stringify(totals, null, 2))
    }

  } catch (err) {
    console.error('Error debugging:', err)
  } finally {
    await db.$disconnect()
  }
}

main()
