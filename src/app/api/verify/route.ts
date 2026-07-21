import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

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
    const enrollNumber = accountNo || verify || enrollment || enr || certificateNo

    if (!enrollNumber) {
      return NextResponse.json(
        { error: 'Please provide accountNo or certificateNo' },
        { status: 400 }
      )
    }

    console.log('[VERIFY] Looking up:', { accountNo, verify, enrollment, enr, certificateNo, enrollNumber })

    // Strategy 1: Try finding by accountNo first (most common)
    let student: any = null
    
    if (accountNo || verify || enrollment || enr) {
      try {
        student = await db.student.findUnique({
          where: { accountNo: enrollNumber },
          include: {
            user: { select: { id: true, email: true, name: true } },
            enrollments: {
              include: {
                course: true
              }
            }
          },
        })
        console.log('[VERIFY] Student by accountNo:', !!student)
      } catch (e: any) {
        console.log('[ERROR] Finding by accountNo:', e.message)
      }
    }

    // Strategy 2: If not found by accountNo, try certificateNo
    if (!student && certificateNo) {
      try {
        const certByNo = await db.certificate.findUnique({
          where: { certificateNo },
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
        
        if (certByNo) {
          student = certByNo.student
          console.log('[VERIFY] Student found via certificate')
        }
      } catch (e: any) {
        console.log('[ERROR] Finding by certificateNo:', e.message)
      }
    }

    // Strategy 3: Search certificates if still no student
    if (!student) {
      console.log('[VERIFY] Trying certificate search...')
      
      // Try to find any certificate matching the number
      const certs = await db.certificate.findMany({
        where: {
          OR: [
            { certificateNo: enrollNumber },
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
        student = certs[0].student
        console.log('[VERIFY] Student found via certificate search')
      }
    }

    // Still no student? Return proper error
    if (!student) {
      console.log('[VERIFY] No student found for:', enrollNumber)
      return NextResponse.json(
        { 
          error: 'Student/Certificate not found',
          message: `No record found for: ${enrollNumber}`,
          searchedWith: { accountNo, verify, enrollment, enr, certificateNo }
        },
        { status: 404 }
      )
    }

    console.log('[VERIFY] Found student:', student.accountNo, student.studentName)

    // Now find certificate for this student
    let certificate: any = null
    
    // If we have a specific certificateNo, use it
    if (certificateNo) {
      certificate = await db.certificate.findFirst({
        where: { 
          studentId: student.id,
          certificateNo 
        },
        include: { course: true },
        orderBy: { createdAt: 'desc' }
      })
    }

    // Otherwise get latest certificate
    if (!certificate) {
      certificate = await db.certificate.findFirst({
        where: { studentId: student.id },
        include: { course: true },
        orderBy: { createdAt: 'desc' }
      })
    }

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
