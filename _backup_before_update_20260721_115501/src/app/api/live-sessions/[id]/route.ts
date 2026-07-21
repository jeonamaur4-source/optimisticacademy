import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/live-sessions/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { id } = await params

    const liveSession = await db.liveSession.findUnique({ where: { id } })
    if (!liveSession) {
      return Response.json({ error: 'Live session not found' }, { status: 404 })
    }

    return Response.json({ liveSession })
  } catch (err) {
    console.error('GET /api/live-sessions/[id] error:', err)
    return Response.json({ error: 'Failed to fetch live session' }, { status: 500 })
  }
}

// PUT /api/live-sessions/[id] - admin only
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

    const existing = await db.liveSession.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Live session not found' }, { status: 404 })
    }

    const { title, description, hostName, scheduledAt, status, meetingLink } = body

    // Validate status if provided
    if (status && !['SCHEDULED', 'LIVE', 'ENDED'].includes(status)) {
      return Response.json(
        { error: 'Invalid status. Must be SCHEDULED, LIVE, or ENDED' },
        { status: 400 },
      )
    }

    const updated = await db.liveSession.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(hostName !== undefined && { hostName }),
        ...(scheduledAt !== undefined && { scheduledAt }),
        ...(status !== undefined && { status }),
        ...(meetingLink !== undefined && { meetingLink: meetingLink || null }),
      },
    })

    return Response.json({ liveSession: updated })
  } catch (err) {
    console.error('PUT /api/live-sessions/[id] error:', err)
    return Response.json({ error: 'Failed to update live session' }, { status: 500 })
  }
}

// DELETE /api/live-sessions/[id] - admin only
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

    const existing = await db.liveSession.findUnique({ where: { id } })
    if (!existing) {
      return Response.json({ error: 'Live session not found' }, { status: 404 })
    }

    await db.liveSession.delete({ where: { id } })

    return Response.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/live-sessions/[id] error:', err)
    return Response.json({ error: 'Failed to delete live session' }, { status: 500 })
  }
}
