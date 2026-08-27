import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/attendance?studentId=&date=
// Admin: list all attendance (optional filters). Student: list own attendance.
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')
    const date = searchParams.get('date')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Students can only view their own attendance; ignore any other studentId
    if (session.role === 'STUDENT') {
      const where: any = {
        studentId: session.studentId as string,
      }
      if (startDate && endDate) {
        where.date = { gte: startDate, lte: endDate }
      } else if (date) {
        where.date = date
      }

      const attendance = await db.attendance.findMany({
        where,
        include: {
          student: {
            select: {
              id: true,
              studentName: true,
              accountNo: true,
              mobile: true,
              email: true,
            },
          },
        },
        orderBy: { date: 'desc' },
      })

      return Response.json({ attendance })
    }

    // Admin: apply optional filters
    const where: any = {}
    if (studentId) where.studentId = studentId
    if (startDate && endDate) {
      where.date = { gte: startDate, lte: endDate }
    } else if (date) {
      where.date = date
    }

    const attendance = await db.attendance.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentName: true,
            accountNo: true,
            mobile: true,
            email: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    })

    return Response.json({ attendance })
  } catch (err) {
    console.error('GET /api/attendance error:', err)
    return Response.json({ error: 'Failed to fetch attendance' }, { status: 500 })
  }
}

// POST /api/attendance - admin only
// Body: { studentId, date, status, note? }
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { studentId, date, status, note } = body

    if (!studentId || !date) {
      return Response.json(
        { error: 'studentId and date are required' },
        { status: 400 },
      )
    }

    const student = await db.student.findUnique({ where: { id: studentId } })
    if (!student) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    const validStatuses = ['PRESENT', 'ABSENT', 'LATE']
    const finalStatus = validStatuses.includes(status) ? status : 'PRESENT'

    const attendance = await db.attendance.create({
      data: {
        studentId,
        date,
        status: finalStatus,
        note: note || null,
      },
      include: {
        student: {
          select: {
            id: true,
            studentName: true,
            accountNo: true,
            mobile: true,
            email: true,
          },
        },
      },
    })

    return Response.json({ attendance }, { status: 201 })
  } catch (err) {
    console.error('POST /api/attendance error:', err)
    return Response.json({ error: 'Failed to create attendance' }, { status: 500 })
  }
}
