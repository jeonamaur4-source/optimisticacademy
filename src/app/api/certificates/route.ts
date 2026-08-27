import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// POST /api/certificates/auto-generate
// ✅ NEW: Auto-generate certificate when student completes all exams
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { studentId, courseId } = body

    // Admin can generate for any student
    // Student can only generate for themselves
    if (session.role === 'STUDENT' && studentId !== session.studentId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (!studentId || !courseId) {
      return NextResponse.json(
        { error: 'studentId and courseId are required' },
        { status: 400 }
      )
    }

    // Get student info
    const student = await db.student.findUnique({
      where: { id: studentId },
      include: { user: true }
    })

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Get course info
    const course = await db.course.findUnique({
      where: { id: courseId }
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Check if certificate already exists for this student+course
    const existingCert = await db.certificate.findFirst({
      where: { 
        studentId,
        courseId,
        status: { not: 'REVOKED' }
      }
    })

    if (existingCert) {
      return NextResponse.json({
        success: true,
        message: 'Certificate already exists',
        certificate: existingCert
      })
    }

    // Get all exam results for this student in this course
    const examResults = await db.examResult.findMany({
      where: { studentId },
      include: {
        exam: {
          where: { courseId },
          include: { course: true }
        }
      }
    })

    // Calculate grade based on scores
    let totalScore = 0
    let totalMarks = 0

    examResults.forEach(result => {
      if (result.exam) {
        totalScore += result.score || 0
        totalMarks += result.exam.totalMarks || 100
      }
    })

    const overallPercentage = totalMarks > 0 ? (totalScore / totalMarks) * 100 : 0
    
    // Determine grade
    let grade = 'D'
    if (overallPercentage >= 90) grade = 'A+'
    else if (overallPercentage >= 80) grade = 'A'
    else if (overallPercentage >= 70) grade = 'B+'
    else if (overallPercentage >= 60) grade = 'B'
    else if (overallPercentage >= 50) grade = 'C'

    // Generate unique certificate number
    const certPrefix = 'OPT'
    const certNumber = `${certPrefix}${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 100).toString().padStart(2, '0')}`

    // Create certificate
    const certificate = await db.certificate.create({
      data: {
        studentId,
        courseId,
        certificateNo: certNumber,
        issueDate: new Date().toISOString().split('T')[0],
        grade,
        status: 'ISSUED',
        template: 'default'
      }
    })

    console.log('[AUTO-CERT] Generated certificate:', {
      certificateNo: certNumber,
      student: student.studentName,
      course: course.courseName,
      grade,
      overallPercentage: Math.round(overallPercentage)
    })

    return NextResponse.json({
      success: true,
      message: 'Certificate generated successfully!',
      certificate,
      stats: {
        totalExams: examResults.length,
        totalScore,
        totalMarks,
        percentage: Math.round(overallPercentage),
        grade
      }
    }, { status: 201 })

  } catch (err: any) {
    console.error('[AUTO-CERT ERROR]:', err)
    return NextResponse.json(
      { error: 'Failed to generate certificate: ' + err.message },
      { status: 500 }
    )
  }
}

// GET /api/certificates - list with student/course info
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')

    const where: any = {}
    
    // Students can only see their own certificates
    if (session.role === 'STUDENT') {
      where.studentId = session.studentId
    } else if (studentId) {
      where.studentId = studentId
    }

    const certificates = await db.certificate.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentName: true,
            accountNo: true,
            email: true
          }
        },
        course: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ certificates })

  } catch (err: any) {
    console.error('[CERT LIST ERROR]:', err)
    return NextResponse.json(
      { error: 'Failed to fetch certificates: ' + err.message },
      { status: 500 }
    )
  }
}
