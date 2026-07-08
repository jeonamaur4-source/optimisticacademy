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
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Award,
  Loader2,
  Printer,
  Eye,
  GraduationCap,
  Calendar,
  BookOpen,
} from 'lucide-react'
import { toast } from 'sonner'

type Certificate = {
  id: string
  certificateNo: string
  issueDate: string
  grade: string
  status: string
  course?: { id: string; courseName: string; courseGroup: string }
  student?: { id: string; studentName: string; accountNo: string }
}

export default function StudentCertificates() {
  const { user } = useAppStore()
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [loading, setLoading] = useState(true)
  const [viewCert, setViewCert] = useState<Certificate | null>(null)

  useEffect(() => {
    if (!user?.studentId) {
      // No studentId -> not loading. Disable rule for sync setState in effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false)
      return
    }
    api
      .listCertificates({ studentId: user.studentId })
      .then((res: any) => setCertificates(res.certificates || []))
      .catch(() => toast.error('Failed to load certificates'))
      .finally(() => setLoading(false))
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

  return (
    <div>
      <PageHeader
        title="My Certificates"
        subtitle="View and print your earned certificates"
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
              {/* Decorative Top Strip */}
              <div className="h-2 bg-gradient-to-r from-emerald-500 via-amber-500 to-orange-500" />
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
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
                  onClick={() => setViewCert(c)}
                  className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white"
                >
                  <Eye className="w-4 h-4" />
                  VIEW CERTIFICATE
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Certificate Viewer Modal */}
      <Dialog open={!!viewCert} onOpenChange={(o) => !o && setViewCert(null)}>
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Certificate</DialogTitle>
          </DialogHeader>
          <div className="print-area bg-white">
            {/* Decorative Border */}
            <div className="p-3 bg-gradient-to-br from-amber-100 via-orange-50 to-emerald-50">
              <div className="border-4 border-double border-orange-500 rounded-lg p-6 relative">
                {/* Corner Decorations */}
                <div className="absolute top-2 left-2 w-10 h-10 border-l-4 border-t-4 border-emerald-500 rounded-tl" />
                <div className="absolute top-2 right-2 w-10 h-10 border-r-4 border-t-4 border-emerald-500 rounded-tr" />
                <div className="absolute bottom-2 left-2 w-10 h-10 border-l-4 border-b-4 border-emerald-500 rounded-bl" />
                <div className="absolute bottom-2 right-2 w-10 h-10 border-r-4 border-b-4 border-emerald-500 rounded-br" />

                {/* Header */}
                <div className="text-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center mx-auto mb-3 shadow-md">
                    <GraduationCap className="w-9 h-9 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-orange-700 tracking-wide">
                    THE OPTIMISTIC ACADEMY
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Dhanaula, Punjab | Excellence in Education
                  </p>
                  <div className="mt-3 inline-block px-4 py-0.5 border-y border-orange-300">
                    <p className="text-sm font-semibold text-gray-700 tracking-widest">
                      CERTIFICATE OF COMPLETION
                    </p>
                  </div>
                </div>

                {/* Body */}
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500 mb-2">This is to certify that</p>
                  <p className="text-3xl font-bold text-gray-800 mb-3 font-serif">
                    {viewCert?.student?.studentName || user?.name}
                  </p>
                  <p className="text-sm text-gray-600 max-w-md mx-auto mb-4">
                    has successfully completed the course
                  </p>
                  <p className="text-xl font-bold text-emerald-700 mb-3">
                    {viewCert?.course?.courseName || 'Course'}
                  </p>
                  <p className="text-xs text-gray-500">
                    ({viewCert?.course?.courseGroup || 'Course Program'})
                  </p>
                </div>

                {/* Grade Seal */}
                <div className="flex items-center justify-center my-4">
                  <div className="w-20 h-20 rounded-full border-4 border-orange-500 bg-orange-50 flex flex-col items-center justify-center">
                    <p className="text-[10px] text-gray-500 uppercase">Grade</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {viewCert?.grade || 'A'}
                    </p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-end mt-6 px-4">
                  <div className="text-center">
                    <div className="w-32 border-b border-gray-400 mb-1" />
                    <p className="text-xs text-gray-500">Date of Issue</p>
                    <p className="text-sm font-semibold text-gray-700">
                      {viewCert?.issueDate || '-'}
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full border-2 border-emerald-500 flex items-center justify-center bg-emerald-50">
                      <div className="text-center">
                        <Award className="w-6 h-6 text-emerald-500 mx-auto" />
                        <p className="text-[8px] text-emerald-600 font-bold mt-0.5">OFFICIAL</p>
                        <p className="text-[8px] text-emerald-600">SEAL</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="w-32 border-b border-gray-400 mb-1" />
                    <p className="text-xs text-gray-500">Director</p>
                    <p className="text-sm font-semibold text-gray-700">Academy Director</p>
                  </div>
                </div>

                {/* Cert No */}
                <p className="text-center text-[10px] text-gray-400 mt-4">
                  Certificate No: {viewCert?.certificateNo}
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="p-3 bg-gray-50 no-print">
            <p className="text-xs text-gray-500 mr-auto">
              Verify at: {viewCert?.certificateNo}
            </p>
            <Button
              onClick={() => window.print()}
              className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white"
            >
              <Printer className="w-4 h-4" />
              PRINT CERTIFICATE
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
