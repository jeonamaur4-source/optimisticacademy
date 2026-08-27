import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// PUT /api/exam-results/update-marks
// ✅ NEW: Admin can edit marks for students
export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Only ADMIN can edit marks
    if (session.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only admins can edit marks' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { 
      resultId,       // ExamResult ID to update
      studentId,
      examId,
      score,          // New score
      status          // New status (optional)
    } = body

    if (!resultId && (!studentId || !examId)) {
      return NextResponse.json(
        { error: 'Either resultId or (studentId + examId) is required' },
        { status: 400 }
      )
    }

    let result

    // Option 1: Update by result ID
    if (resultId) {
      result = await db.examResult.update({
        where: { id: resultId },
        data: {
          ...(score !== undefined && { score }),
          ...(status && { status }),
          takenAt: new Date()
        },
        include: {
          exam: { include: { course: true } },
          student: true
        }
      })
    }
    // Option 2: Find by student+exam and update
    else if (studentId && examId) {
      // Check if result exists
      const existing = await db.examResult.findFirst({
        where: { studentId, examId }
      })

      if (existing) {
        // Update existing
        result = await db.examResult.update({
          where: { id: existing.id },
          data: {
            ...(score !== undefined && { score }),
            ...(status && { status }),
            takenAt: new Date()
          },
          include: {
            exam: { include: { course: true } },
            student: true
          }
        })
      } else {
        // Create new result
        result = await db.examResult.create({
          data: {
            studentId,
            examId,
            score: score || 0,
            status: status || 'COMPLETED',
            takenAt: new Date()
          },
          include: {
            exam: { include: { course: true } },
            student: true
          }
        })
      }
    }

    console.log('[EDIT MARKS] Updated:', {
      resultId: result?.id,
      student: result?.student?.studentName,
      exam: result?.exam?.title,
      newScore: score
    })

    return NextResponse.json({
      success: true,
      message: 'Marks updated successfully!',
      result
    })

  } catch (err: any) {
    console.error('[EDIT MARKS ERROR]:', err)
    
    // Handle specific errors
    if (err.code === 'P2025') {
      return NextResponse.json(
        { error: 'Record not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update marks: ' + err.message },
      { status: 500 }
    )
  }
}

// GET /api/exam-results - with detailed info for editing
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')
    const courseId = searchParams.get('courseId')

    const where: any = {}
    
    // Students see only their results
    if (session.role === 'STUDENT') {
      where.studentId = session.studentId
    } else if (studentId) {
      where.studentId = studentId
    }

    const results = await db.examResult.findMany({
      where,
      include: {
        exam: {
          include: { 
            course: courseId ? undefined : true
          }
        },
        student: session.role === 'ADMIN' ? {
          select: {
            id: true,
            studentName: true,
            accountNo: true
          }
        } : false
      },
      orderBy: { takenAt: 'desc' }
    })

    // Filter by course if specified
    let filteredResults = results
    if (courseId && session.role === 'ADMIN') {
      filteredResults = results.filter(r => r.exam.courseId === courseId)
    }

    return NextResponse.json({ 
      results: filteredResults,
      count: filteredResults.length
    })

  } catch (err: any) {
    console.error('[EXAM RESULTS ERROR]:', err)
    return NextResponse.json(
      { error: 'Failed to fetch results: ' + err.message },
      { status: 500 }
    )
  }
}
