import { db } from '@/lib/db'
import { generateCertificateNo } from '@/lib/auth'

export function gradeFromPercentage(percentage: number): string {
  if (percentage >= 90) return 'A+'
  if (percentage >= 80) return 'A'
  if (percentage >= 70) return 'B+'
  if (percentage >= 60) return 'B'
  if (percentage >= 50) return 'C'
  return 'D'
}

export async function ensureCertificateForPassedExam(input: {
  studentId: string
  courseId: string
  score: number
  totalMarks: number
}) {
  const totalMarks = Math.max(1, Number(input.totalMarks) || 1)
  const score = Math.max(0, Number(input.score) || 0)
  const percentage = (score / totalMarks) * 100

  if (percentage < 40) return null

  const grade = gradeFromPercentage(percentage)
  const existing = await db.certificate.findFirst({
    where: { studentId: input.studentId, courseId: input.courseId },
  })

  if (existing) {
    if (existing.grade !== grade && existing.status !== 'REVOKED') {
      return db.certificate.update({
        where: { id: existing.id },
        data: { grade },
        include: { student: true, course: true },
      })
    }
    return existing
  }

  let certificateNo = generateCertificateNo()
  for (let attempt = 0; attempt < 10; attempt++) {
    const collision = await db.certificate.findUnique({ where: { certificateNo } })
    if (!collision) break
    certificateNo = generateCertificateNo()
  }

  return db.certificate.create({
    data: {
      studentId: input.studentId,
      courseId: input.courseId,
      certificateNo,
      grade,
      issueDate: new Date().toISOString().slice(0, 10),
      template: 'default',
    },
    include: { student: true, course: true },
  })
}
