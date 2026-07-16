import { NextRequest } from 'next/server'
import QRCode from 'qrcode'

// GET /api/qr?data=XXX&size=200
// Public route - generates QR code as PNG image
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const data = searchParams.get('data')
    const size = parseInt(searchParams.get('size') || '200', 10)

    if (!data) {
      return new Response('Missing data parameter', { status: 400 })
    }

    const buffer = await QRCode.toBuffer(decodeURIComponent(data), {
      width: size,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#1a1a1a', light: '#ffffff' },
    })

    return new Response(buffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=86400',
      },
    })
  } catch (err) {
    console.error('GET /api/qr error:', err)
    return new Response('Failed to generate QR code', { status: 500 })
  }
}
