import { NextRequest } from 'next/server'
import { db } from '@/lib/db'

// GET /api/verify?cert=TOA-XXXX or ?enroll=XXXX
// Public route - no auth needed (for QR verification)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const certNo = searchParams.get('cert')
    const enrollNo = searchParams.get('enroll')

    let certificate: any = null

    if (certNo) {
      certificate = await db.certificate.findFirst({
        where: { certificateNo: String(certNo).trim() },
        include: {
          student: {
            select: {
              id: true,
              studentName: true,
              fatherName: true,
              accountNo: true,
              dob: true,
              admissionDate: true,
              mobile: true,
              email: true,
              image: true,
              status: true,
            },
          },
          course: {
            select: {
              id: true,
              courseName: true,
              courseGroup: true,
              duration: true,
              modules: true,
            },
          },
        },
      })
    } else if (enrollNo) {
      const student = await db.student.findFirst({
        where: { accountNo: String(enrollNo).trim() },
        include: {
          certificates: {
            include: {
              course: {
                select: {
                  id: true,
                  courseName: true,
                  courseGroup: true,
                  duration: true,
                  modules: true,
                },
              },
            },
          },
        },
      })
      if (student) {
        certificate = student.certificates[0]
          ? {
              ...student.certificates[0],
              student: {
                id: student.id,
                studentName: student.studentName,
                fatherName: student.fatherName,
                accountNo: student.accountNo,
                dob: student.dob,
                admissionDate: student.admissionDate,
                mobile: student.mobile,
                email: student.email,
                image: student.image,
                status: student.status,
              },
            }
          : null
      }
    }

    if (!certificate) {
      return Response.json(
        { valid: false, message: 'No certificate found with the provided number' },
        { status: 404 }
      )
    }

    if (certificate.status === 'REVOKED') {
      return Response.json({
        valid: false,
        revoked: true,
        message: 'This certificate has been REVOKED',
        certificateNo: certificate.certificateNo,
        studentName: certificate.student?.studentName,
      })
    }

    return Response.json({
      valid: true,
      certificate: {
        certificateNo: certificate.certificateNo,
        issueDate: certificate.issueDate,
        grade: certificate.grade,
        status: certificate.status,
        createdAt: certificate.createdAt,
      },
      student: {
        name: certificate.student?.studentName,
        fatherName: certificate.student?.fatherName,
        accountNo: certificate.student?.accountNo,
        dob: certificate.student?.dob,
        admissionDate: certificate.student?.admissionDate,
        status: certificate.student?.status,
        image: certificate.student?.image,
      },
      course: {
        name: certificate.course?.courseName,
        group: certificate.course?.courseGroup,
        duration: certificate.course?.duration,
      },
    })
  } catch (err) {
    console.error('GET /api/verify error:', err)
    return Response.json({ error: 'Verification failed' }, { status: 500 })
  }
}
