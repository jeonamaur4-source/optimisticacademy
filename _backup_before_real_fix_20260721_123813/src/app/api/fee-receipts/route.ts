import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// Generate receipt number: RCP-YYYYMMDD-XXXXXX (6 random digits)
function generateReceiptNo(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = String(Math.floor(100000 + Math.random() * 900000))
  return `RCP-${y}${m}${d}-${rand}`
}

// GET /api/fee-receipts?studentId=
// Admin: list all receipts. Student: list own receipts.
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')

    // Students can only view their own receipts; ignore any other studentId
    if (session.role === 'STUDENT') {
      const receipts = await db.feeReceipt.findMany({
        where: { studentId: session.studentId as string },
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
          course: true,
        },
        orderBy: { createdAt: 'desc' },
      })

      return Response.json({ receipts })
    }

    // Admin: apply optional filter
    const where = studentId ? { studentId } : {}
    const receipts = await db.feeReceipt.findMany({
      where,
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
        course: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return Response.json({ receipts })
  } catch (err) {
    console.error('GET /api/fee-receipts error:', err)
    return Response.json({ error: 'Failed to fetch fee receipts' }, { status: 500 })
  }
}

// POST /api/fee-receipts - admin only
// Body: { studentId, amount, paymentType, courseId?, paymentDate, remarks? }
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) return Response.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const { studentId, amount, paymentType, courseId, paymentDate, remarks } = body

    if (!studentId || amount === undefined || amount === null || !paymentDate) {
      return Response.json(
        { error: 'studentId, amount and paymentDate are required' },
        { status: 400 },
      )
    }

    const student = await db.student.findUnique({ where: { id: studentId } })
    if (!student) {
      return Response.json({ error: 'Student not found' }, { status: 404 })
    }

    if (courseId) {
      const course = await db.course.findUnique({ where: { id: courseId } })
      if (!course) {
        return Response.json({ error: 'Course not found' }, { status: 404 })
      }
    }

    const validPaymentTypes = ['ONE_TIME', 'INSTALLMENT', 'MONTHLY']
    const finalPaymentType = validPaymentTypes.includes(paymentType)
      ? paymentType
      : 'ONE_TIME'

    // Generate unique receipt number with retry
    let receiptNo = generateReceiptNo()
    let attempts = 0
    while (attempts < 10) {
      const existing = await db.feeReceipt.findUnique({ where: { receiptNo } })
      if (!existing) break
      receiptNo = generateReceiptNo()
      attempts++
    }

    const receipt = await db.feeReceipt.create({
      data: {
        studentId,
        receiptNo,
        amount: Number(amount),
        paymentType: finalPaymentType,
        courseId: courseId || null,
        paymentDate,
        remarks: remarks || null,
      },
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
        course: true,
      },
    })

    return Response.json({ receipt }, { status: 201 })
  } catch (err) {
    console.error('POST /api/fee-receipts error:', err)
    return Response.json({ error: 'Failed to create fee receipt' }, { status: 500 })
  }
}
