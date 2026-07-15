import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// PUT /api/attendance/[id] - admin only
// Update status/note
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
    const body = await req.json()

    const existing = await db.attendance.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Attendance record not found' }, { status: 404 })
    }

    const { status, note } = body

    const validStatuses = ['PRESENT', 'ABSENT', 'LATE']
    const data: { status?: string; note?: string | null } = {}
    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return Response.json(
          { error: 'Invalid status. Must be PRESENT, ABSENT, or LATE' },
          { status: 400 },
        )
      }
      data.status = status
    }
    if (note !== undefined) {
      data.note = note || null
    }

    const updated = await db.attendance.update({
      where: { id },
      data,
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

    return Response.json({ attendance: updated })
  } catch (err) {
    console.error('PUT /api/attendance/[id] error:', err)
    return Response.json({ error: 'Failed to update attendance' }, { status: 500 })
  }
}

// DELETE /api/attendance/[id] - admin only
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await db.attendance.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Attendance record not found' }, { status: 404 })
    }

    await db.attendance.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/attendance/[id] error:', err)
    return Response.json({ error: 'Failed to delete attendance' }, { status: 500 })
  }
}
