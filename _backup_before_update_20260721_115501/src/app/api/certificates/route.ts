import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest, generateCertificateNo } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')
    if (session.role === 'STUDENT' && studentId && session.studentId !== studentId) return Response.json({ error: 'Forbidden' }, { status: 403 })
    const where = session.role === 'STUDENT' ? { studentId: session.studentId } : studentId ? { studentId } : {}
    const certificates = await db.certificate.findMany({
      where,
      include: { student: { select: { id: true, studentName: true, accountNo: true, mobile: true, email: true } }, course: true },
      orderBy: { createdAt: 'desc' },
    })
    return Response.json({ certificates })
  } catch (err) {
    console.error('GET /api/certificates error:', err)
    return Response.json({ error: 'Failed to fetch certificates' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') return Response.json({ error: 'Forbidden' }, { status: 403 })
    const body = await req.json()
    const { studentId, courseId, grade, issueDate, template } = body
    if (!studentId || !courseId) return Response.json({ error: 'studentId and courseId are required' }, { status: 400 })
    const student = await db.student.findUnique({ where: { id: studentId } })
    const course = await db.course.findUnique({ where: { id: courseId } })
    if (!student) return Response.json({ error: 'Student not found' }, { status: 404 })
    if (!course) return Response.json({ error: 'Course not found' }, { status: 404 })

    const existing = await db.certificate.findFirst({ where: { studentId, courseId } })
    if (existing) return Response.json({ certificate: existing, message: 'Certificate already exists for this course' }, { status: 200 })

    let certificateNo = generateCertificateNo()
    for (let i = 0; i < 10; i++) {
      if (!(await db.certificate.findUnique({ where: { certificateNo } }))) break
      certificateNo = generateCertificateNo()
    }

    const certificate = await db.certificate.create({
      data: { studentId, courseId, certificateNo, grade: grade || 'A', issueDate: issueDate || new Date().toISOString().slice(0, 10), template: template || 'default' },
      include: { student: true, course: true },
    })
    return Response.json({ certificate }, { status: 201 })
  } catch (err) {
    console.error('POST /api/certificates error:', err)
    return Response.json({ error: 'Failed to create certificate' }, { status: 500 })
  }
}
