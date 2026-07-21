import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// DELETE /api/enrollments/[id] - admin only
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

    const existing = await db.enrollment.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Enrollment not found' }, { status: 404 })
    }

    await db.enrollment.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/enrollments/[id] error:', err)
    return Response.json({ error: 'Failed to delete enrollment' }, { status: 500 })
  }
}
