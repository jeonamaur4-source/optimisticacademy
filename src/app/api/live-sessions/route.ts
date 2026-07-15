import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest, generateRoomId } from '@/lib/auth'

// GET /api/live-sessions?status=
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')

    const where = status ? { status } : {}

    const liveSessions = await db.liveSession.findMany({
      where,
      orderBy: { scheduledAt: 'asc' },
    })

    return Response.json({ liveSessions })
  } catch (err) {
    console.error('GET /api/live-sessions error:', err)
    return Response.json({ error: 'Failed to fetch live sessions' }, { status: 500 })
  }
}

// POST /api/live-sessions - admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { title, description, hostName, scheduledAt, meetingLink } = body

    if (!title || !hostName || !scheduledAt) {
      return Response.json(
        { error: 'title, hostName, and scheduledAt are required' },
        { status: 400 },
      )
    }

    const roomId = generateRoomId()

    const liveSession = await db.liveSession.create({
      data: {
        title,
        description: description || null,
        hostName,
        scheduledAt,
        status: 'SCHEDULED',
        roomId,
        meetingLink: meetingLink || null,
      },
    })

    return Response.json({ liveSession }, { status: 201 })
  } catch (err) {
    console.error('POST /api/live-sessions error:', err)
    return Response.json({ error: 'Failed to create live session' }, { status: 500 })
  }
}
