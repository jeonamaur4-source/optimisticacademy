import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// PUT /api/exam-results/[id]/marks - admin only - edit marks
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
    const { score, status, theoryMarks, practicalMarks } = body

    const existing = await db.examResult.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Result not found' }, { status: 404 })
    }

    const updated = await db.examResult.update({
      where: { id },
      data: {
        ...(score !== undefined && { score }),
        ...(status !== undefined && { status }),
      },
      include: { exam: true, student: true },
    })

    return Response.json({ result: updated })
  } catch (err) {
    console.error('PUT /api/exam-results/[id]/marks error:', err)
    return Response.json({ error: 'Failed to update marks' }, { status: 500 })
  }
}
