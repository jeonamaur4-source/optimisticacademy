import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/dates/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const importantDate = await db.importantDate.findUnique({ where: { id } })
    if (!importantDate) {
      return Response.json({ error: 'Date not found' }, { status: 404 })
    }

    return Response.json({ date: importantDate })
  } catch (err) {
    console.error('GET /api/dates/[id] error:', err)
    return Response.json({ error: 'Failed to fetch date' }, { status: 500 })
  }
}

// PUT /api/dates/[id] - admin only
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

    const existing = await db.importantDate.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Date not found' }, { status: 404 })
    }

    const { title, date, description, type } = body

    const updated = await db.importantDate.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(date !== undefined && { date }),
        ...(description !== undefined && { description }),
        ...(type !== undefined && { type }),
      },
    })

    return Response.json({ date: updated })
  } catch (err) {
    console.error('PUT /api/dates/[id] error:', err)
    return Response.json({ error: 'Failed to update date' }, { status: 500 })
  }
}

// DELETE /api/dates/[id] - admin only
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

    const existing = await db.importantDate.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Date not found' }, { status: 404 })
    }

    await db.importantDate.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/dates/[id] error:', err)
    return Response.json({ error: 'Failed to delete date' }, { status: 500 })
  }
}
