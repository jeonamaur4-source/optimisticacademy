import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// GET /api/dates - any authenticated user
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const dates = await db.importantDate.findMany({
      orderBy: { date: 'asc' },
    })

    return Response.json({ dates })
  } catch (err) {
    console.error('GET /api/dates error:', err)
    return Response.json({ error: 'Failed to fetch dates' }, { status: 500 })
  }
}

// POST /api/dates - admin only
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { title, date, description, type } = body

    if (!title || !date) {
      return Response.json({ error: 'title and date are required' }, { status: 400 })
    }

    const importantDate = await db.importantDate.create({
      data: {
        title,
        date,
        description: description || null,
        type: type || 'EVENT',
      },
    })

    return Response.json({ date: importantDate }, { status: 201 })
  } catch (err) {
    console.error('POST /api/dates error:', err)
    return Response.json({ error: 'Failed to create date' }, { status: 500 })
  }
}
