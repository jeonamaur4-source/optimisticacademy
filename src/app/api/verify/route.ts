import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

// GET /api/verify?accountNo=xxx - Public endpoint for QR code verification
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const accountNo = searchParams.get('accountNo')
    const certificateNo = searchParams.get('certificateNo')

    // Find by enrollment number or certificate number
    if (!accountNo && !certificateNo) {
      return Response.json(
        { error: 'Please provide accountNo or certificateNo parameter' },
        { status: 400 }
      )
    }

    // Find student
    const whereStudent: any = {}
    if (accountNo) whereStudent.accountNo = accountNo

    const student = await db.student.findFirst({
      where: whereStudent,
      include: {
        enrollments: {
          include: {
            course: true,
          },
        },
      },
    })

    if (!student) {
      return Response.json(
        { error: 'Student not found with this enrollment number' },
        { status: 404 }
      )
    }

    // Find certificate
    const whereCert: any = { studentId: student.id }
    if (certificateNo) whereCert.certificateNo = certificateNo

    const certificate = await db.certificate.findFirst({
      where: whereCert,
      include: {
        course: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!certificate) {
      return Response.json(
        { error: 'No certificate found for this student' },
        { status: 404 }
      )
    }

    // Check if certificate is revoked
    if (certificate.status === 'REVOKED') {
      return Response.json(
        { error: 'This certificate has been revoked and is no longer valid' },
        { status: 410 }
      )
    }

    // Get exam results for this student
    const examResults = await db.examResult.findMany({
      where: { studentId: student.id },
      include: {
        exam: {
          include: {
            course: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Parse modules from course
    let modules: any[] = []
    try {
      if (certificate.course?.modules) {
        modules = JSON.parse(certificate.course.modules)
      }
    } catch {
      modules = []
    }

    // Return verified data
    return Response.json({
      success: true,
      certificate: {
        id: certificate.id,
        certificateNo: certificate.certificateNo,
        issueDate: certificate.issueDate,
        grade: certificate.grade,
        status: certificate.status,
        createdAt: certificate.createdAt,
      },
      student: {
        id: student.id,
        studentName: student.studentName,
        fatherName: student.fatherName,
        accountNo: student.accountNo,
        dob: student.dob ? new Date(student.dob).toISOString().slice(0, 10) : null,
        admissionDate: student.admissionDate ? new Date(student.admissionDate).toISOString().slice(0, 10) : null,
        image: student.image,
      },
      course: {
        id: certificate.course?.id,
        courseName: certificate.course?.courseName,
        courseGroup: certificate.course?.courseGroup || '',
        duration: certificate.course?.duration || 180,
      },
      examResults: examResults.map((result) => ({
        id: result.id,
        score: result.score,
        totalMarks: result.exam?.totalMarks || 100,
        status: result.status,
        exam: {
          id: result.exam?.id,
          title: result.exam?.title,
          moduleName: result.exam?.moduleName || '',
          course: result.exam?.course ? {
            courseName: result.exam.course.courseName,
          } : null,
        },
      })),
      modules,
      verifiedAt: new Date().toISOString(),
    })
  } catch (err) {
    console.error('GET /api/verify error:', err)
    return Response.json(
      { error: 'Verification failed. Please try again later.' },
      { status: 500 }
    )
  }
}
