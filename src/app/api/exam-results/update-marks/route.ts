import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSessionFromRequest } from '@/lib/auth'

// POST /api/exam-results/update-marks - Admin only
// Allows editing theory and practical marks per subject/module
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (session.role !== 'ADMIN') {
      return Response.json({ error: 'Forbidden - Admin access required' }, { status: 403 })
    }

    const body = await req.json()
    const { studentId, courseId, marks } = body

    if (!studentId || !courseId || !marks || !Array.isArray(marks)) {
      return Response.json(
        { error: 'studentId, courseId, and marks array are required' },
        { status: 400 }
      )
    }

    // Validate each mark entry
    for (const mark of marks) {
      if (!mark.subjectName) {
        return Response.json({ error: 'Each mark must have a subjectName' }, { status: 400 })
      }
    }

    // Get or create exams for this course based on subjects
    const updatedResults: any[] = []

    for (const mark of marks) {
      // Find existing exam with matching title for this course
      let exam = await db.exam.findFirst({
        where: {
          courseId,
          title: mark.subjectName,
        },
      })

      // If exam doesn't exist, create it
      if (!exam) {
        exam = await db.exam.create({
          data: {
            courseId,
            title: mark.subjectName,
            moduleName: mark.moduleName || '',
            totalMarks: mark.theoryTotal + mark.practicalTotal || 100,
            duration: 60, // Default duration in minutes
            status: 'PUBLISHED',
          },
        })
      }

      // Find existing exam result for this student and exam
      let result = await db.examResult.findFirst({
        where: {
          studentId,
          examId: exam.id,
        },
      })

      if (result) {
        // Update existing result
        result = await db.examResult.update({
          where: { id: result.id },
          data: {
            score: mark.totalObtained,
            status: 'COMPLETED',
          },
        })
      } else {
        // Create new result
        result = await db.examResult.create({
          data: {
            studentId,
            examId: exam.id,
            score: mark.totalObtained,
            status: 'COMPLETED',
          },
        })
      }

      updatedResults.push({
        id: result.id,
        subjectName: mark.subjectName,
        moduleName: mark.moduleName,
        theoryObtained: mark.theoryObtained,
        practicalObtained: mark.practicalObtained,
        totalObtained: mark.totalObtained,
      })
    }

    return Response.json({
      success: true,
      message: `Successfully updated ${marks.length} subject(s)`,
      results: updatedResults,
    })
  } catch (err) {
    console.error('POST /api/exam-results/update-marks error:', err)
    return Response.json(
      { error: 'Failed to update marks. Please try again.' },
      { status: 500 }
    )
  }
}
