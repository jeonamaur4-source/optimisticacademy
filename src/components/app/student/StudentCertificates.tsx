'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { useAppStore } from '@/lib/store'
import { PageHeader } from '@/components/app/AppShell'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Award,
  Loader2,
  Printer,
  Eye,
  Calendar,
  BookOpen,
  FileText,
} from 'lucide-react'
import { CertificateDocument } from '@/components/app/CertificateDocument'
import { MarksheetDocument } from '@/components/app/MarksheetDocument'
import { generateCertificateHTML, generateMarksheetHTML, printHTML } from '@/lib/printUtils'
import { buildModuleMarks, calculateMarksheetTotals } from '@/lib/resultMarks'
import { toast } from 'sonner'

type Certificate = {
  id: string
  certificateNo: string
  issueDate: string
  grade: string
  status: string
  course?: { id: string; courseName: string; courseGroup: string; duration: number; modules: string }
  student?: { id: string; studentName: string; accountNo: string }
}

export default function StudentCertificates() {
  const { user } = useAppStore()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(() => !!user?.studentId)
  const [viewCert, setViewCert] = useState<Certificate | null>(null)
  const [viewMode, setViewMode] = useState<'certificate' | 'marksheet'>('certificate')
  const [studentData, setStudentData] = useState<any>(null)

  const calculatedGrade = (() => {
    if (!viewCert) return 'A'
    const courseModules = (() => {
      try {
        return viewCert.course?.modules ? JSON.parse(viewCert.course.modules) : []
      } catch {
        return []
      }
    })()
    const results = studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId))
    const finalMarks = buildModuleMarks(courseModules, results)
    const totals = calculateMarksheetTotals(finalMarks)
    return totals.obtained > 0 ? totals.grade : viewCert.grade
  })()

  useEffect(() => {
    if (!user?.studentId) return
    let cancelled = false
    api
      .listCertificates({ studentId: user.studentId })
      .then((res: any) => {
        if (cancelled) return
        setCertificates(res.certificates || [])
      })
      .catch(() => {
        if (cancelled) return
        toast.error('Failed to load certificates')
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [user?.studentId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading certificates...
      </div>
    )
  }

  const gradeColor = (g: string) => {
    if (g === 'A+' || g === 'A') return 'bg-emerald-100 text-emerald-700'
    if (g === 'B') return 'bg-sky-100 text-sky-700'
    if (g === 'C') return 'bg-amber-100 text-amber-700'
    return 'bg-gray-100 text-gray-700'
  }

  const openView = async (cert: Certificate) => {
    setViewCert(cert)
    setViewMode('certificate')
    try {
      if (user?.studentId) {
        const response = await api.getStudent(user.studentId)
        setStudentData((response as any).student || response)
      }
    } catch {
      setStudentData(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="My Certificates"
        subtitle="View and print your earned certificates and marksheets"
      />

      {certificates.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-1">No certificates yet</p>
            <p className="text-sm text-gray-400">
              Complete courses and exams to earn certificates
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {certificates.map((c) => (
            <Card
              key={c.id}
              className="border-0 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500" />
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <Badge className={gradeColor(c.grade)}>Grade {c.grade}</Badge>
                </div>
                <h3 className="font-bold text-gray-800 text-sm mb-1">
                  {c.course?.courseName || 'Course'}
                </h3>
                <p className="text-xs text-gray-500 mb-3 font-mono">
                  {c.certificateNo}
                </p>
                <div className="space-y-1 text-xs text-gray-500 mb-4">
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    Issued: {c.issueDate}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-sky-500" />
                    {c.course?.courseGroup || '-'}
                  </p>
                </div>
                <Button
                  onClick={() => openView(c)}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
                >
                  <Eye className="w-4 h-4" />
                  VIEW CERTIFICATE
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Certificate/Marksheet Viewer Modal */}
      <Dialog open={!!viewCert} onOpenChange={(o) => !o && setViewCert(null)}>
        <DialogContent className="sm:max-w-4xl max-h-[95vh] overflow-y-auto print-ancestor">
          <DialogHeader>
            <DialogTitle className="text-left">
              {viewMode === 'certificate' ? 'CERTIFICATE PREVIEW' : 'MARKSHEET PREVIEW'}
            </DialogTitle>
          </DialogHeader>

          {viewCert && (
            <div className="space-y-3">
              {/* Mode toggle */}
              <div className="flex gap-2 no-print">
                <Button
                  size="sm"
                  variant={viewMode === 'certificate' ? 'default' : 'outline'}
                  onClick={() => setViewMode('certificate')}
                  className={viewMode === 'certificate' ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white' : ''}
                >
                  <Award className="w-4 h-4 mr-1" />
                  Certificate
                </Button>
                <Button
                  size="sm"
                  variant={viewMode === 'marksheet' ? 'default' : 'outline'}
                  onClick={() => setViewMode('marksheet')}
                  className={viewMode === 'marksheet' ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white' : ''}
                >
                  <FileText className="w-4 h-4 mr-1" />
                  Marksheet
                </Button>
              </div>

              {viewMode === 'certificate' && (
                <div className="bg-white rounded-lg overflow-hidden shadow-inner">
                  <div className="overflow-x-auto">
                    <CertificateDocument
                      data={{
                        studentName: viewCert.student?.studentName || user?.name || '',
                        fatherName: studentData?.fatherName || '',
                        courseName: viewCert.course?.courseName || '',
                        courseGroup: viewCert.course?.courseGroup || '',
                        duration: viewCert.course?.duration || 180,
                        grade: calculatedGrade,
                        certificateNo: viewCert.certificateNo,
                        accountNo: viewCert.student?.accountNo || '',
                        issueDate: viewCert.issueDate,
                        admissionDate: studentData?.admissionDate || '',
                        dob: studentData?.dob || '',
                        image: studentData?.image,
                      }}
                    />
                  </div>
                </div>
              )}

              {viewMode === 'marksheet' && studentData && (
                <div className="bg-white rounded-lg overflow-hidden shadow-inner">
                  <div className="overflow-x-auto">
                    <MarksheetDocument
                      data={{
                        studentName: viewCert.student?.studentName || user?.name || '',
                        fatherName: studentData?.fatherName || '',
                        courseName: viewCert.course?.courseName || '',
                        courseGroup: viewCert.course?.courseGroup || '',
                        duration: viewCert.course?.duration || 180,
                        certificateNo: viewCert.certificateNo,
                        accountNo: viewCert.student?.accountNo || '',
                        issueDate: viewCert.issueDate,
                        admissionDate: studentData?.admissionDate || '',
                        dob: studentData?.dob || '',
                        image: studentData?.image,
                        modules: (() => {
                          try {
                            return viewCert.course?.modules ? JSON.parse(viewCert.course.modules) : []
                          } catch {
                            return []
                          }
                        })(),
                        result: studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
                        moduleMarks: buildModuleMarks(
                          (() => {
                            try { return viewCert.course?.modules ? JSON.parse(viewCert.course.modules) : [] } catch { return [] }
                          })(),
                          studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
                        ),
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t no-print">
                <Button
                  variant="destructive"
                  onClick={() => setViewCert(null)}
                  className="bg-red-600 hover:bg-red-700"
                >
                  CLOSE
                </Button>
                <Button
                  onClick={() => {
                    if (!viewCert) return
                    if (viewMode === 'certificate') {
                      printHTML(generateCertificateHTML({
                        studentName: viewCert.student?.studentName || user?.name || '',
                        fatherName: studentData?.fatherName || '',
                        courseName: viewCert.course?.courseName || '',
                        courseGroup: viewCert.course?.courseGroup || '',
                        duration: viewCert.course?.duration || 180,
                        grade: calculatedGrade,
                        certificateNo: viewCert.certificateNo,
                        accountNo: viewCert.student?.accountNo || '',
                        issueDate: viewCert.issueDate,
                        admissionDate: studentData?.admissionDate || '',
                        dob: studentData?.dob || '',
                        image: studentData?.image,
                      }))
                    } else {
                      printHTML(generateMarksheetHTML({
                        studentName: viewCert.student?.studentName || user?.name || '',
                        fatherName: studentData?.fatherName || '',
                        courseName: viewCert.course?.courseName || '',
                        courseGroup: viewCert.course?.courseGroup || '',
                        duration: viewCert.course?.duration || 180,
                        certificateNo: viewCert.certificateNo,
                        accountNo: viewCert.student?.accountNo || '',
                        issueDate: viewCert.issueDate,
                        admissionDate: studentData?.admissionDate || '',
                        dob: studentData?.dob || '',
                        image: studentData?.image,
                        modules: (() => {
                          try {
                            return viewCert.course?.modules ? JSON.parse(viewCert.course.modules) : []
                          } catch {
                            return []
                          }
                        })(),
                        result: studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
                        moduleMarks: buildModuleMarks(
                          (() => {
                            try { return viewCert.course?.modules ? JSON.parse(viewCert.course.modules) : [] } catch { return [] }
                          })(),
                          studentData?.examResults?.filter((r: any) => (r.exam?.courseId || r.exam?.course?.id) === (viewCert.course?.id || viewCert.courseId)),
                        ),
                      }))
                    }
                  }}
                  className="bg-gradient-to-r from-orange-500 to-amber-600 text-white"
                >
                  <Printer className="w-4 h-4 mr-1" />
                  PRINT {viewMode === 'certificate' ? 'CERTIFICATE' : 'MARKSHEET'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
