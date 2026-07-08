import { NextRequest, NextResponse } from 'next/server'
import {
  getSessionFromRequest,
  clearSessionCookie,
  destroySession,
} from '@/lib/auth'

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (session) {
      const token = req.cookies.get('toa_session')?.value
      await destroySession(token)
    }
    const res = NextResponse.json({ success: true })
    clearSessionCookie(res)
    return res
  } catch (err) {
    console.error('Logout error:', err)
    return Response.json({ error: 'Logout failed' }, { status: 500 })
  }
}
