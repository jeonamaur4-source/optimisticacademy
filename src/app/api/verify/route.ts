import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// GET /api/verify?accountNo=xxx&certificateNo=xxx
// ✅ FIXED: Works with QR codes and manual entry
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const accountNo = searchParams.get('accountNo')
    const certificateNo = searchParams.get('certificateNo')
    const verify = searchParams.get('verify') // QR code param
    const enrollment = searchParams.get('enrollment')
    const enr = searchParams.get('enr')

    // Get the enrollment number from any available param
    const enrollNumber = (accountNo || verify || enrollment || enr || certificateNo || '').trim()

    if (!enrollNumber) {
      return NextResponse.json(
        { error: 'Please provide an Enrollment Number or Certificate Number' },
        { status: 400 }
      )
    }

    console.log('[VERIFY] Robust lookup for:', enrollNumber)

    let certificate: any = null
    let student: any = null

    // 1. Try to find certificate directly by certificateNo
    try {
      certificate = await db.certificate.findFirst({
        where: {
          certificateNo: {
            equals: enrollNumber,
            mode: 'insensitive'
          }
        },
        include: {
          student: {
            include: {
              user: { select: { id: true, email: true, name: true } },
              enrollments: { include: { course: true } }
            }
          },
          course: true
        }
      })
      if (certificate) {
        student = certificate.student
        console.log('[VERIFY] Found by certificateNo directly')
      }
    } catch (e: any) {
      console.log('[ERROR] certificateNo direct query:', e.message)
    }

    // 2. Try to find student by accountNo (enrollment number)
    if (!student) {
      try {
        student = await db.student.findFirst({
          where: {
            accountNo: {
              equals: enrollNumber,
              mode: 'insensitive'
            }
          },
          include: {
            user: { select: { id: true, email: true, name: true } },
            enrollments: { include: { course: true } }
          }
        })
        if (student) {
          console.log('[VERIFY] Found by accountNo directly')
          // Get latest certificate for this student
          certificate = await db.certificate.findFirst({
            where: { studentId: student.id },
            include: { course: true },
            orderBy: { createdAt: 'desc' }
          })
        }
      } catch (e: any) {
        console.log('[ERROR] accountNo query:', e.message)
      }
    }

    // 3. Fallback: Search certificates via insensitive match of certificateNo or studentId
    if (!student) {
      try {
        const certs = await db.certificate.findMany({
          where: {
            OR: [
              { certificateNo: { equals: enrollNumber, mode: 'insensitive' } },
              { studentId: enrollNumber }
            ]
          },
          include: {
            student: {
              include: {
                user: { select: { id: true, email: true, name: true } },
                enrollments: { include: { course: true } }
              }
            },
            course: true
          },
          take: 1
        })
        if (certs.length > 0) {
          certificate = certs[0]
          student = certificate.student
          console.log('[VERIFY] Found via fallback search')
        }
      } catch (e: any) {
        console.log('[ERROR] Fallback certificate search query:', e.message)
      }
    }

    // Still no student? Return proper error
    if (!student) {
      console.log('[VERIFY] No student found for:', enrollNumber)
      return NextResponse.json(
        { 
          error: 'Student/Certificate not found',
          message: `No record found for: ${enrollNumber}`
        },
        { status: 404 }
      )
    }

    console.log('[VERIFY] Success:', student.accountNo, student.studentName)

    if (!certificate) {
      // Return student info even without certificate
      return NextResponse.json({
        success: true,
        hasCertificate: false,
        student: formatStudent(student),
        course: student.enrollments?.[0]?.course ? {
          id: student.enrollments[0].course.id,
          courseName: student.enrollments[0].course.courseName,
          courseGroup: student.enrollments[0].course.courseGroup,
          duration: student.enrollments[0].course.duration || 180
        } : null,
        examResults: [],
        modules: [],
        message: 'Student found but no certificate issued yet'
      })
    }

    // Check if revoked
    if (certificate.status === 'REVOKED') {
      return NextResponse.json(
        { error: 'This certificate has been revoked' },
        { status: 410 }
      )
    }

    // Get exam results with marks
    const examResults = await db.examResult.findMany({
      where: { studentId: student.id },
      include: {
        exam: {
          include: { course: true }
        }
      },
      orderBy: { takenAt: 'desc' }
    })

    // Parse modules from course
    let modules: any[] = []
    try {
      if (certificate.course?.modules) {
        modules = JSON.parse(certificate.course.modules)
      }
    } catch { /* ignore */ }

    // Format response
    return NextResponse.json({
      success: true,
      hasCertificate: true,
      certificate: {
        id: certificate.id,
        certificateNo: certificate.certificateNo,
        issueDate: certificate.issueDate,
        grade: certificate.grade || 'A',
        status: certificate.status || 'ISSUED',
      },
      student: formatStudent(student),
      course: {
        id: certificate.course?.id,
        courseName: certificate.course?.courseName,
        courseGroup: certificate.course?.courseGroup || '',
        duration: certificate.course?.duration || 180,
      },
      examResults: examResults.map(r => ({
        id: r.id,
        score: r.score,
        totalMarks: r.exam?.totalMarks || 100,
        status: r.status,
        takenAt: r.takenAt,
        answers: r.answers,
        exam: {
          id: r.exam?.id,
          title: r.exam?.title,
          moduleName: r.exam?.moduleName || '',
          courseId: r.exam?.courseId,
          course: r.exam?.course ? { courseName: r.exam.course.courseName } : null
        }
      })),
      modules,
      verifiedAt: new Date().toISOString()
    })

  } catch (err: any) {
    console.error('[VERIFY ERROR]:', err)
    return NextResponse.json(
      { error: 'Verification failed: ' + err.message },
      { status: 500 }
    )
  }
}

// Helper to format student data consistently
function formatStudent(student: any) {
  return {
    id: student.id,
    studentName: student.studentName || student.name || 'Unknown',
    fatherName: student.fatherName || '',
    accountNo: student.accountNo,
    email: student.email || student.user?.email || '',
    dob: student.dob ? String(student.dob).slice(0, 10) : null,
    admissionDate: student.admissionDate ? String(student.admissionDate).slice(0, 10) : null,
    image: student.image || null,
  }
}
