import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/dashboard - returns aggregate stats
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    // For students, return stats scoped to their own data
    if (session.role === 'STUDENT' && session.studentId) {
      const studentId = session.studentId
      const [
        enrollments,
        examResults,
        certificates,
        upcomingDates,
        videos,
        liveSessions,
      ] = await Promise.all([
        db.enrollment.findMany({
          where: { studentId },
          include: { course: true },
        }),
        db.examResult.findMany({
          where: { studentId },
          include: { exam: { include: { course: true } } },
        }),
        db.certificate.findMany({
          where: { studentId },
          include: { course: true },
        }),
        db.importantDate.findMany({
          orderBy: { date: 'asc' },
          take: 5,
        }),
        db.video.count(),
        db.liveSession.findMany({
          orderBy: { scheduledAt: 'asc' },
        }),
      ])

      return Response.json({
        totalStudents: 0,
        totalCourses: 0,
        totalExams: 0,
        totalCertificates: 0,
        totalVideos,
        totalLiveSessions: liveSessions.length,
        // Student-specific data
        myEnrollments: enrollments.length,
        myExamResults: examResults.length,
        myCertificates: certificates.length,
        enrollments,
        examResults,
        certificates,
        upcomingDates,
        liveSessions,
      })
    }

    // Admin: full stats
    const [
      totalStudents,
      totalCourses,
      totalExams,
      totalCertificates,
      totalVideos,
      totalLiveSessions,
      recentStudents,
      upcomingDates,
    ] = await Promise.all([
      db.student.count(),
      db.course.count(),
      db.exam.count(),
      db.certificate.count(),
      db.video.count(),
      db.liveSession.count(),
      db.student.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          enrollments: { include: { course: true }, take: 1 },
        },
      }),
      db.importantDate.findMany({
        orderBy: { date: 'asc' },
        take: 5,
      }),
    ])

    return Response.json({
      totalStudents,
      totalCourses,
      totalExams,
      totalCertificates,
      totalVideos,
      totalLiveSessions,
      recentStudents,
      upcomingDates,
    })
  } catch (err) {
    console.error('GET /api/dashboard error:', err)
    return Response.json({ error: 'Failed to fetch dashboard stats' }, { status: 500 })
  }
}
