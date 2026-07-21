'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  Search,
  Shield,
  CheckCircle,
  XCircle,
  Award,
  GraduationCap,
  User,
  Calendar,
  Hash,
} from 'lucide-react'
import { MarksheetDocument } from '@/components/app/MarksheetDocument'
import { CertificateDocument } from '@/components/app/CertificateDocument'

type VerifiedData = {
  certificate: any
  student: any
  course: any
  examResults: any[]
  modules: any[]
}

export default function VerifyPage() {
  const searchParams = useSearchParams()
  
  // ✅ FIXED: Check multiple possible URL parameter names
  const urlEnrollment = searchParams.get('verify') || 
                        searchParams.get('accountNo') || 
                        searchParams.get('enrollment') ||
                        searchParams.get('enr') ||
                        searchParams.get('id')
  
  const [enrollmentNo, setEnrollmentNo] = useState(urlEnrollment || '')
  const [loading, setLoading] = useState(false)
  const [verified, setVerified] = useState<VerifiedData | null>(null)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState<'info' | 'certificate' | 'marksheet'>('info')

  // Auto-verify if enrollment number in URL
  useEffect(() => {
    if (urlEnrollment && urlEnrollment.trim()) {
      // Small delay to ensure page is ready
      setTimeout(() => {
        handleVerify()
      }, 500)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleVerify = async () => {
    if (!enrollmentNo.trim()) {
      toast.error('Please enter enrollment number')
      return
    }

    setLoading(true)
    setError('')
    setVerified(null)

    try {
      // Call verification API - try multiple endpoints
      let res
      try {
        res = await fetch(`/api/verify?accountNo=${encodeURIComponent(enrollmentNo.trim())}`)
      } catch {
        // Fallback: try with certificate number
        res = await fetch(`/api/verify?certificateNo=${encodeURIComponent(enrollmentNo.trim())}`)
      }
      
      const data = await res.json()

      if (!res.ok || data.error) {
        setError(data.error || 'Certificate not found')
        return
      }

      setVerified(data)
      toast.success('Certificate verified successfully!')
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please check your internet connection.')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleVerify()
  }

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    } catch {
      return d
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-orange-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white py-8 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Shield className="w-16 h-16 mx-auto mb-3 opacity-90" />
          <h1 className="text-3xl font-bold mb-2">Certificate Verification Portal</h1>
          <p className="text-orange-100">The Optimistic Academy - Verify Authentic Certificates</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Search Box */}
        <Card className="mb-8 border-2 border-orange-200 shadow-lg">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Enter Enrollment Number..."
                  value={enrollmentNo}
                  onChange={(e) => setEnrollmentNo(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-12 h-12 text-lg border-2 focus:border-orange-400"
                />
              </div>
              <Button
                onClick={handleVerify}
                disabled={loading}
                className="h-12 px-8 bg-gradient-to-r from-orange-500 to-amber-600 text-white font-semibold hover:from-orange-600 hover:to-amber-700"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Verifying...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Search className="w-5 h-5" />
                    VERIFY
                  </span>
                )}
              </Button>
            </div>

            {/* Quick scan info */}
            <p className="text-sm text-gray-500 mt-3 text-center">
              Scan QR code on certificate or enter enrollment number to verify
            </p>
            
            {/* Show detected enrollment if from QR */}
            {urlEnrollment && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg text-center">
                <span className="text-sm text-blue-700">
                  🔍 Detected from QR Code: <strong>{urlEnrollment}</strong>
                </span>
                {!verified && !error && !loading && (
                  <p className="text-xs text-blue-500 mt-1">Verifying automatically...</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Card className="mb-8 border-2 border-red-200 bg-red-50">
            <CardContent className="p-8 text-center">
              <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
              <h2 className="text-xl font-bold text-red-700 mb-2">Verification Failed</h2>
              <p className="text-gray-600">{error}</p>
              <p className="text-sm text-gray-500 mt-2">
                Please check the enrollment number and try again
              </p>
              <Button 
                onClick={() => setError('')}
                variant="outline"
                className="mt-4"
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Verified Result */}
        {verified && (
          <div className="space-y-6">
            {/* Success Badge */}
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 flex items-center justify-center gap-3">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
              <span className="text-emerald-800 font-bold text-lg">✓ Certificate Verified - This is a Genuine Document</span>
            </div>

            {/* Mode Toggle */}
            <div className="flex justify-center gap-2 flex-wrap">
              <Button
                size="sm"
                variant={viewMode === 'info' ? 'default' : 'outline'}
                onClick={() => setViewMode('info')}
                className={viewMode === 'info' ? 'bg-orange-500 text-white' : ''}
              >
                <User className="w-4 h-4 mr-1" /> Details
              </Button>
              <Button
                size="sm"
                variant={viewMode === 'certificate' ? 'default' : 'outline'}
                onClick={() => setViewMode('certificate')}
                className={viewMode === 'certificate' ? 'bg-orange-500 text-white' : ''}
              >
                <Award className="w-4 h-4 mr-1" /> Certificate
              </Button>
              <Button
                size="sm"
                variant={viewMode === 'marksheet' ? 'default' : 'outline'}
                onClick={() => setViewMode('marksheet')}
                className={viewMode === 'marksheet' ? 'bg-orange-500 text-white' : ''}
              >
                <GraduationCap className="w-4 h-4 mr-1" /> Marksheet
              </Button>
            </div>

            {/* Info View */}
            {viewMode === 'info' && (
              <Card className="border-2 border-emerald-200 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Award className="w-6 h-6" />
                    Student Information
                  </h2>
                </div>
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Left Column - Personal Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-gray-700 border-b pb-2">Personal Details</h3>
                      
                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Student Name</p>
                          <p className="font-semibold text-gray-800">{verified.student?.studentName}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <User className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Father's Name</p>
                          <p className="font-semibold text-gray-800">{verified.student?.fatherName || '-'}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Hash className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Enrollment Number</p>
                          <p className="font-mono font-semibold text-orange-600">{verified.student?.accountNo}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Date of Birth</p>
                          <p className="font-semibold text-gray-800">{verified.student?.dob || '-'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Right Column - Course Info */}
                    <div className="space-y-4">
                      <h3 className="font-semibold text-gray-700 border-b pb-2">Course & Certificate</h3>
                      
                      <div className="flex items-start gap-3">
                        <GraduationCap className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Course Name</p>
                          <p className="font-semibold text-gray-800">{verified.course?.courseName}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Award className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Certificate Number</p>
                          <p className="font-mono font-semibold text-emerald-600">{verified.certificate?.certificateNo}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-xs text-gray-500 uppercase tracking-wide">Issue Date</p>
                          <p className="font-semibold text-gray-800">{formatDate(verified.certificate?.issueDate)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        <p className="text-xs text-gray-500 uppercase tracking-wide">Grade / Status</p>
                        <Badge className="bg-emerald-100 text-emerald-700 text-sm px-3 py-1">
                          Grade: {verified.certificate?.grade}
                        </Badge>
                        <Badge className="bg-blue-100 text-blue-700 text-sm px-3 py-1">
                          {verified.certificate?.status}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Modules/Subjects Display */}
                  {(verified.modules && verified.modules.length > 0) && (
                    <div className="mt-6 pt-6 border-t">
                      <h3 className="font-semibold text-gray-700 mb-4">Course Modules & Subjects</h3>
                      <div className="grid gap-3">
                        {verified.modules.map((mod: any, idx: number) => (
                          <div key={idx} className="bg-gray-50 rounded-lg p-4">
                            <h4 className="font-semibold text-orange-700 mb-2">{mod.name}</h4>
                            <div className="flex flex-wrap gap-2">
                              {mod.subjects?.map((sub: string, sIdx: number) => (
                                <Badge key={sIdx} variant="secondary" className="bg-white text-gray-700">
                                  {sub}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Exam Results Summary */}
                  {verified.examResults && verified.examResults.length > 0 && (
                    <div className="mt-6 pt-6 border-t">
                      <h3 className="font-semibold text-gray-700 mb-4">Exam Results Summary</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {verified.examResults.map((result: any, idx: number) => (
                          <div key={idx} className="bg-gray-50 rounded-lg p-3 text-center">
                            <p className="text-xs text-gray-500 truncate">{result.exam?.title || `Subject ${idx + 1}`}</p>
                            <p className="text-2xl font-bold text-orange-600">{result.score ?? '-'}/{result.exam?.totalMarks ?? 100}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Certificate View */}
            {viewMode === 'certificate' && (
              <div className="bg-white rounded-xl shadow-lg p-4 overflow-x-auto">
                <CertificateDocument
                  data={{
                    studentName: verified.student?.studentName || '',
                    fatherName: verified.student?.fatherName || '',
                    courseName: verified.course?.courseName || '',
                    courseGroup: verified.course?.courseGroup || '',
                    duration: verified.course?.duration || 180,
                    grade: verified.certificate?.grade,
                    certificateNo: verified.certificate?.certificateNo,
                    accountNo: verified.student?.accountNo || '',
                    issueDate: verified.certificate?.issueDate,
                    admissionDate: verified.student?.admissionDate || '',
                    dob: verified.student?.dob || '',
                    image: verified.student?.image,
                  }}
                />
              </div>
            )}

            {/* Marksheet View */}
            {viewMode === 'marksheet' && (
              <div className="bg-white rounded-xl shadow-lg p-4 overflow-x-auto">
                <MarksheetDocument
                  data={{
                    studentName: verified.student?.studentName || '',
                    fatherName: verified.student?.fatherName || '',
                    courseName: verified.course?.courseName || '',
                    courseGroup: verified.course?.courseGroup || '',
                    duration: verified.course?.duration || 180,
                    certificateNo: verified.certificate?.certificateNo,
                    accountNo: verified.student?.accountNo || '',
                    issueDate: verified.certificate?.issueDate,
                    admissionDate: verified.student?.admissionDate || '',
                    dob: verified.student?.dob || '',
                    image: verified.student?.image,
                    modules: verified.modules || [],
                    subjectMarks: verified.examResults?.length > 0 ? verified.examResults.map((result: any) => ({
                      name: result.exam?.title || result.exam?.course?.courseName || 'Subject',
                      moduleName: result.exam?.moduleName || '',
                      theoryTotal: 60,
                      theoryObtained: Math.round((result.score ?? 0) * 0.6),
                      practicalTotal: 40,
                      practicalObtained: Math.round((result.score ?? 0) * 0.4),
                      totalObtained: result.score ?? 0,
                    })) : undefined,
                  }}
                />
              </div>
            )}

            {/* Footer Note */}
            <div className="text-center text-sm text-gray-500 pt-4">
              <p>This certificate was issued by <strong>The Optimistic Academy</strong></p>
              <p>For queries, contact: THEOPTIMISTICACADEMY@GMAIL.COM | Phone: 9217521029</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
