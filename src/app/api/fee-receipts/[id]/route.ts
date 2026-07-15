import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/fee-receipts/[id]
// Get single receipt with student + course details
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const receipt = await db.feeReceipt.findUnique({
      where: { id },
      include: {
        student: true,
        course: true,
      },
    })

    if (!receipt) {
      return Response.json({ error: 'Fee receipt not found' }, { status: 404 })
    }

    // Students can only view their own receipts
    if (session.role === 'STUDENT' && receipt.studentId !== session.studentId) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    return Response.json({ receipt })
  } catch (err) {
    console.error('GET /api/fee-receipts/[id] error:', err)
    return Response.json({ error: 'Failed to fetch fee receipt' }, { status: 500 })
  }
}

// DELETE /api/fee-receipts/[id] - admin only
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

    const existing = await db.feeReceipt.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Fee receipt not found' }, { status: 404 })
    }

    await db.feeReceipt.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/fee-receipts/[id] error:', err)
    return Response.json({ error: 'Failed to delete fee receipt' }, { status: 500 })
  }
}
