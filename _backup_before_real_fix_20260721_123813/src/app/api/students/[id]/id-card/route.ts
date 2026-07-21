import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/students/[id]/id-card - returns student data formatted for ID card
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    if (session.role === 'STUDENT' && session.studentId !== id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const student = await db.student.findUnique({
      where: { id },
      include: {
        enrollments: {
          include: { course: true },
          where: { status: 'ACTIVE' },
          take: 1,
        },
      },
    })

    if (!student) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    const activeCourse = student.enrollments[0]?.course

    return Response.json({
      student: {
        id: student.id,
        accountNo: student.accountNo,
        studentName: student.studentName,
        fatherName: student.fatherName,
        motherName: student.motherName,
        dob: student.dob,
        mobile: student.mobile,
        email: student.email,
        aadhaar: student.aadhaar,
        address: student.address,
        image: student.image,
        admissionDate: student.admissionDate,
        status: student.status,
        courseName: activeCourse?.courseName || 'Not Enrolled',
        courseGroup: activeCourse?.courseGroup || '',
        courseDuration: activeCourse?.duration || 0,
      },
    })
  } catch (err) {
    console.error('GET /api/students/[id]/id-card error:', err)
    return Response.json({ error: 'Failed to fetch ID card data' }, { status: 500 })
  }
}
