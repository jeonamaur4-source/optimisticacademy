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
    let certificates = []

    // Search by enrollment/account number
    if (accountNo) {
      student = await db.student.findFirst({
        where: { 
          OR: [
            { accountNo: accountNo },
            { email: { contains: accountNo, mode: 'insensitive' } },
            { name: { contains: accountNo, mode: 'insensitive' } }
          ]
        },
        include: {
          user: { select: { id: true, email: true, name: true } },
          enrollments: {
            where: { status: 'ACTIVE' },
            include: {
              course: {
                include: { modules: { orderBy: { moduleNumber: 'asc' } } }
              }
            }
          },
          certificates: {
            where: { status: 'ISSUED' },
            orderBy: { issueDate: 'desc' },
            take: 1
          },
          examResults: {
            include: { exam: { include: { course: true } } },
            orderBy: { takenAt: 'desc' }
          }
        }
      })
    }

    // Search by certificate number
    if (!student && certificateNo) {
      const cert = await db.certificate.findFirst({
        where: { 
          OR: [
            { certificateNo: certificateNo },
            { certificateNo: { contains: certificateNo, mode: 'insensitive' } }
          ]
        },
        include: {
          student: {
            include: {
              user: { select: { id: true, email: true, name: true } },
              enrollments: {
                where: { status: 'ACTIVE' },
                include: { course: { include: { modules: { orderBy: { moduleNumber: 'asc' } } } } }
              },
              examResults: { include: { exam: { include: { course: true } } } }
            }
          },
          course: true
        },
        orderBy: { issueDate: 'desc' }
      })

      if (cert) {
        student = cert.student
        certificates = [cert]
      }
    }

    if (!student) {
      return Response.json({ error: 'Student/Certificate not found', success: false }, { status: 404 })
    }

    // Get active course from enrollment
    const activeEnrollment = student.enrollments?.[0]
    const course = activeEnrollment?.course || null
    const modules = course?.modules || []
    
    // Get latest certificate if not already found
    if (certificates.length === 0 && student.certificates?.length > 0) {
      certificates = student.certificates
    }

    // Format response
    const response = {
      success: true,
      student: {
        id: student.id,
        studentName: student.name,
        name: student.name,
        fatherName: student.fatherName,
        email: student.email,
        accountNo: student.accountNo,
        dob: student.dob,
        phone: student.phone,
        admissionDate: student.admissionDate,
        image: student.image
      },
      course: course ? {
        id: course.id,
        courseName: course.name || course.courseName,
        duration: course.duration,
        courseGroup: course.courseGroup
      } : null,
      certificate: certificates[0] ? {
        id: certificates[0].id,
        certificateNo: certificates[0].certificateNo,
        grade: certificates[0].grade,
        status: certificates[0].status,
        issueDate: certificates[0].issueDate
      } : null,
      modules: modules.map(mod => ({
        name: mod.name || mod.moduleName,
        subjects: mod.subjects ? (typeof mod.subjects === 'string' ? JSON.parse(mod.subjects) : mod.subjects) : []
      })),
      examResults: student.examResults?.map(result => ({
        id: result.id,
        score: result.score,
        status: result.status,
        exam: result.exam ? {
          id: result.exam.id,
          title: result.exam.title,
          totalMarks: result.exam.totalMarks,
          moduleName: result.exam.moduleName,
          course: result.exam.course ? { courseName: result.exam.course.name || result.exam.course.courseName } : null
        } : null
      })) || [],
      verifiedAt: new Date().toISOString()
    }

    return Response.json(response)

  } catch (err: any) {
    console.error('Verify API Error:', err)
    return Response.json({ error: 'Verification failed', success: false }, { status: 500 })
  }
}
