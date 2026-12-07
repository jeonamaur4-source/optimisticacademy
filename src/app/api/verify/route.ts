import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import {
  buildModuleMarks,
  calculateMarksheetTotals,
  getManualMarks,
  type ModuleMarks,
} from '@/lib/resultMarks';

function parseJsonSafe(val: any): any {
  if (!val) return null;
  if (typeof val === 'object') return val;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return null;
    }
  }
  return null;
}

// GET /api/verify?accountNo=xxx&certificateNo=xxx&cert=xxx&enroll=xxx
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const accountNo = searchParams.get('accountNo');
    const certificateNo = searchParams.get('certificateNo') || searchParams.get('cert');
    const verify = searchParams.get('verify');
    const enrollment = searchParams.get('enrollment') || searchParams.get('enroll');
    const enr = searchParams.get('enr');

    const enrollNumber = accountNo || verify || enrollment || enr || certificateNo;

    if (!enrollNumber) {
      return NextResponse.json(
        { valid: false, error: 'Please provide accountNo or certificateNo' },
        { status: 400 }
      );
    }

    let student: any = null;
    let matchedCertificate: any = null;

    // Strategy 1: Try finding by certificateNo first if provided
    if (certificateNo) {
      try {
        const certByNo = await db.certificate.findUnique({
          where: { certificateNo },
          include: {
            student: {
              include: {
                user: { select: { id: true, email: true, name: true } },
                enrollments: { include: { course: true } },
              },
            },
            course: true,
          },
        });
        if (certByNo) {
          student = certByNo.student;
          matchedCertificate = certByNo;
        }
      } catch {
        // fallback below
      }
    }

    // Strategy 2: Try finding by accountNo
    if (!student) {
      try {
        student = await db.student.findUnique({
          where: { accountNo: enrollNumber },
          include: {
            user: { select: { id: true, email: true, name: true } },
            enrollments: { include: { course: true } },
          },
        });
      } catch {
        // fallback below
      }
    }

    // Strategy 3: Search certificates by certificateNo or studentId
    if (!student) {
      const certs = await db.certificate.findMany({
        where: {
          OR: [{ certificateNo: enrollNumber }, { studentId: enrollNumber }],
        },
        include: {
          student: {
            include: {
              user: { select: { id: true, email: true, name: true } },
              enrollments: { include: { course: true } },
            },
          },
          course: true,
        },
        take: 1,
      });
      if (certs.length > 0) {
        student = certs[0].student;
        matchedCertificate = certs[0];
      }
    }

    if (!student) {
      return NextResponse.json(
        {
          valid: false,
          error: 'Student/Certificate not found',
          message: `No certificate or student record found for: ${enrollNumber}`,
        },
        { status: 404 }
      );
    }

    // Find certificate for this student if not already matched
    let certificate: any = matchedCertificate;
    if (!certificate && certificateNo) {
      certificate = await db.certificate.findFirst({
        where: { studentId: student.id, certificateNo },
        include: { course: true },
        orderBy: { createdAt: 'desc' },
      });
    }
    if (!certificate) {
      certificate = await db.certificate.findFirst({
        where: { studentId: student.id },
        include: { course: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    const formattedStudent = formatStudent(student);

    if (!certificate) {
      const fallbackCourse = student.enrollments?.[0]?.course;
      return NextResponse.json({
        valid: false,
        success: true,
        hasCertificate: false,
        student: formattedStudent,
        course: fallbackCourse
          ? {
              id: fallbackCourse.id,
              name: fallbackCourse.courseName,
              courseName: fallbackCourse.courseName,
              group: fallbackCourse.courseGroup || '',
              courseGroup: fallbackCourse.courseGroup || '',
              duration: fallbackCourse.duration || 180,
            }
          : null,
        examResults: [],
        modules: [],
        message: 'Student found, but no certificate has been issued yet.',
      });
    }

    if (certificate.status === 'REVOKED') {
      return NextResponse.json(
        {
          valid: false,
          revoked: true,
          certificateNo: certificate.certificateNo,
          studentName: formattedStudent.name,
          error: 'This certificate has been revoked',
        },
        { status: 410 }
      );
    }

    // Fetch all examResults INCLUDING answers (where manualMarks & gradedAnswers live!)
    const examResults = await db.examResult.findMany({
      where: { studentId: student.id },
      include: {
        exam: {
          include: { course: true },
        },
      },
      orderBy: { takenAt: 'desc' },
    });

    // Parse modules from course
    let modules: { name: string; subjects: string[] }[] = [];
    const parsedModules = parseJsonSafe(certificate.course?.modules);
    if (Array.isArray(parsedModules)) {
      modules = parsedModules.map((m: any) => ({
        name: String(m?.name || m?.title || 'Module'),
        subjects: Array.isArray(m?.subjects) ? m.subjects.map(String) : [],
      }));
    }

    // Find best matching examResult for this course (preferring one with manualMarks)
    const courseExamResults = examResults.filter(
      (r) => !certificate.courseId || r.exam?.courseId === certificate.courseId
    );
    const candidateResults =
      courseExamResults.length > 0 ? courseExamResults : examResults;

    let bestResult = candidateResults[0] || null;
    for (const r of candidateResults) {
      const m = getManualMarks(r);
      if (m && Object.keys(m).length > 0) {
        bestResult = r;
        break;
      }
    }

    const resolvedModuleMarks: ModuleMarks = buildModuleMarks(
      modules,
      bestResult
    );
    const totals = calculateMarksheetTotals(resolvedModuleMarks);
    const computedGrade =
      totals.total > 0 ? totals.grade : certificate.grade || 'A';

    const formattedExams = examResults.map((r) => ({
      id: r.id,
      score: r.score,
      totalMarks: r.exam?.totalMarks || 100,
      status: r.status,
      takenAt: r.takenAt,
      answers: r.answers,
      exam: {
        id: r.exam?.id,
        title: r.exam?.title,
        moduleName: r.exam?.moduleName || '',
        courseId: r.exam?.courseId,
        course: r.exam?.course ? { courseName: r.exam.course.courseName } : null,
      },
    }));

    return NextResponse.json({
      valid: true,
      success: true,
      hasCertificate: true,
      certificate: {
        id: certificate.id,
        certificateNo: certificate.certificateNo,
        issueDate: certificate.issueDate,
        grade: computedGrade,
        status: certificate.status || 'ISSUED',
      },
      student: formattedStudent,
      course: {
        id: certificate.course?.id,
        name: certificate.course?.courseName,
        courseName: certificate.course?.courseName,
        group: certificate.course?.courseGroup || '',
        courseGroup: certificate.course?.courseGroup || '',
        duration: certificate.course?.duration || 180,
      },
      examResults: formattedExams,
      modules,
      moduleMarks: resolvedModuleMarks,
      totals,
      verifiedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[VERIFY ERROR]:', err);
    return NextResponse.json(
      { valid: false, error: 'Verification failed: ' + err.message },
      { status: 500 }
    );
  }
}

function formatStudent(student: any) {
  const name = student.studentName || student.name || 'Unknown';
  return {
    id: student.id,
    name,
    studentName: name,
    fatherName: student.fatherName || '',
    accountNo: student.accountNo,
    email: student.email || student.user?.email || '',
    mobile: student.mobile || student.phone || '',
    phone: student.mobile || student.phone || '',
    status: student.status || 'ACTIVE',
    dob: student.dob ? String(student.dob).slice(0, 10) : null,
    admissionDate: student.admissionDate ? String(student.admissionDate).slice(0, 10) : null,
    image: student.image || null,
  };
}
