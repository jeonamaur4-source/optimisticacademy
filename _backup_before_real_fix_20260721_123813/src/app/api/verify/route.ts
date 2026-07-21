import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const accountNo = searchParams.get('accountNo') || searchParams.get('verify') || searchParams.get('enrollment')
    const certificateNo = searchParams.get('certificateNo') || searchParams.get('cert')

    if (!accountNo && !certificateNo) {
      return Response.json({ error: 'Provide accountNo or certificateNo', success: false }, { status: 400 })
    }

    let student = null
    let certificateData = null

    // SEARCH BY ACCOUNT NUMBER / ENROLLMENT
    if (accountNo) {
      student = await db.student.findFirst({
        where: { 
          OR: [
            { accountNo: { equals: accountNo, mode: 'insensitive' } },
            { email: { contains: accountNo, mode: 'insensitive' } },
            { studentName: { contains: accountNo, mode: 'insensitive' } }
          ]
        },
        include: {
          user: { select: { id: true, email: true, name: true, role: true } },
          enrollments: {
            where: { status: 'ACTIVE' },
            include: {
              course: true  // Include course details
            },
            orderBy: { enrolledAt: 'desc' },
            take: 1
          },
          certificates: {
            orderBy: { issueDate: 'desc' },
            take: 5
          },
          examResults: {
            include: { 
              exam: { 
                include: { course: true } 
              } 
            },
            orderBy: { createdAt: 'desc' },
            take: 10
          }
        }
      })
    }

    // SEARCH BY CERTIFICATE NUMBER
    if (!student && certificateNo) {
      certificateData = await db.certificate.findFirst({
        where: { 
          OR: [
            { certificateNo: { equals: certificateNo, mode: 'insensitive' } },
            { certificateNo: { contains: certificateNo, mode: 'insensitive' } }
          ]
        },
        include: {
          student: {
            include: {
              user: { select: { id: true, email: true, name: true } },
              enrollments: {
                where: { status: 'ACTIVE' },
                include: { course: true },
                take: 1
              },
              examResults: {
                include: { exam: { include: { course: true } } },
                take: 10
              }
            }
          },
          course: true
        }
      })

      if (certificateData) {
        student = certificateData.student
      }
    }

    // NOT FOUND
    if (!student) {
      return Response.json({ 
        error: 'No record found. Check enrollment/certificate number.', 
        success: false 
      }, { status: 404 })
    }

    // Get active enrollment & course
    const activeEnrollment = student.enrollments?.[0]
    const course = activeEnrollment?.course || null
    
    // Get latest certificate
    const latestCert = certificateData || student.certificates?.[0] || null

    // Build modules list from course (if course has module info)
    // Note: Your schema doesn't show a Module model, so we'll return empty array
    // The frontend will show "Module details available after examination"
    const modules = []

    // BUILD RESPONSE WITH CORRECT FIELD NAMES!
    const response = {
      success: true,
      student: {
        id: student.id,
        studentName: student.studentName,     // ✅ CORRECT FIELD
        name: student.studentName,             // For compatibility
        fatherName: student.fatherName,
        email: student.email,
        accountNo: student.accountNo,
        dob: student.dob,
        mobile: student.mobile,                 // ✅ CORRECT FIELD
        admissionDate: student.admissionDate,
        image: student.image
      },
      course: course ? {
        id: course.id,
        courseName: course.courseName,
        duration: course.duration,
        courseGroup: course.courseGroup
      } : null,
      certificate: latestCert ? {
        id: latestCert.id,
        certificateNo: latestCert.certificateNo,
        grade: latestCert.grade,
        status: latestCert.status,
        issueDate: latestCert.issueDate
      } : null,
      modules: modules,  // Empty - no Module model in your schema
      examResults: (student.examResults || []).map(result => ({
        id: result.id,
        score: result.score,
        status: result.status,
        exam: result.exam ? {
          id: result.exam.id,
          title: result.exam.title,
          totalMarks: result.exam.totalMarks,
          course: result.exam.course ? { 
            courseName: result.exam.course.courseName 
          } : null
        } : null
      })),
      verifiedAt: new Date().toISOString()
    }

    return Response.json(response)

  } catch (err: any) {
    console.error('Verify API Error:', err)
    return Response.json({ 
      error: 'Verification failed: ' + err.message, 
      success: false 
    }, { status: 500 })
  }
}
