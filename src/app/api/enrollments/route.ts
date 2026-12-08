import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'
import {
  attachMetadataToLegacyQuestions,
  buildQuestionsFromModules,
  parseCourseModules,
} from '@/lib/examGeneration'

// GET /api/enrollments?studentId=
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')

    // Students can only view their own enrollments
    if (session.role === 'STUDENT' && studentId && session.studentId !== studentId) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const where = studentId ? { studentId } : {}

    const enrollments = await db.enrollment.findMany({
      where,
      select: {
        id: true,
        studentId: true,
        courseId: true,
        paymentType: true,
        paidAmount: true,
        status: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            studentName: true,
            accountNo: true,
            mobile: true,
            email: true,
          },
        },
        course: {
          select: {
            id: true,
            courseName: true,
            duration: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return Response.json({ enrollments })
  } catch (err: any) {
    console.error('GET /api/enrollments error:', err)
    return Response.json(
      { error: `Failed to fetch enrollments: ${err?.message || 'Unknown error'}` },
      { status: 500 },
    )
  }
}

// POST /api/enrollments - admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { studentId, courseId, paymentType, paidAmount, enrollDate } = body

    if (!studentId || !courseId) {
      return Response.json(
        { error: 'studentId and courseId are required' },
        { status: 400 },
      )
    }

    const student = await db.student.findUnique({
      where: { id: studentId },
      select: { id: true, studentName: true, accountNo: true, mobile: true, email: true },
    })
    if (!student) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    const course = await db.course.findUnique({
      where: { id: courseId },
      select: { id: true, courseName: true, duration: true, modules: true },
    })
    if (!course) {
      return Response.json({ error: 'Course not found' }, { status: 404 })
    }

    // Check if already enrolled (active)
    const existing = await db.enrollment.findFirst({
      where: { studentId, courseId, status: 'ACTIVE' },
      select: { id: true },
    })
    if (existing) {
      return Response.json(
        { error: 'Student is already actively enrolled in this course' },
        { status: 409 },
      )
    }

    const enrollment = await db.enrollment.create({
      data: {
        studentId,
        courseId,
        enrollDate: enrollDate ? String(enrollDate) : new Date().toISOString().slice(0, 10),
        paymentType: paymentType || 'ONE_TIME',
        paidAmount: Number(paidAmount) || 0,
      },
      select: {
        id: true,
        studentId: true,
        courseId: true,
        paymentType: true,
        paidAmount: true,
        status: true,
        createdAt: true,
        course: {
          select: {
            id: true,
            courseName: true,
            duration: true,
          },
        },
        student: {
          select: {
            id: true,
            studentName: true,
            accountNo: true,
            mobile: true,
            email: true,
          },
        },
      },
    })

    // Every active enrollment must have an exam available. Create it immediately
    // from the course's current modules so the student sees it without an extra
    // admin action.
    const existingExam = await db.exam.findFirst({
      where: { courseId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, questions: true },
    })
    const modules = parseCourseModules(course.modules)
    let exam = existingExam
    if (!exam) {
      const questions = buildQuestionsFromModules(modules)
      if (questions.length > 0) {
        exam = await db.exam.create({
          data: {
            title: `${course.courseName} - Final Exam`,
            courseId,
            description: `Exam covering ${modules.map((m) => m.name).join(', ')}`,
            duration: 60,
            totalMarks: 100,
            questions: JSON.stringify(questions),
          },
          select: { id: true, questions: true },
        })
      }
    } else {
      try {
        const questions = JSON.parse(exam.questions)
        const upgraded = attachMetadataToLegacyQuestions(questions, modules)
        if (JSON.stringify(questions) !== JSON.stringify(upgraded)) {
          exam = await db.exam.update({
            where: { id: exam.id },
            data: { questions: JSON.stringify(upgraded) },
            select: { id: true, questions: true },
          })
        }
      } catch {
        // Keep the existing exam if its question JSON is malformed; the exam API will report the issue.
      }
    }

    return Response.json({ enrollment, exam }, { status: 201 })
  } catch (err: any) {
    console.error('POST /api/enrollments error:', err)
    return Response.json(
      { error: `Failed to create enrollment: ${err?.message || 'Unknown error'}` },
      { status: 500 },
    )
  }
}
