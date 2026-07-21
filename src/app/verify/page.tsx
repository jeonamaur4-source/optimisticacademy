'use client'

import { useEffect, useState, Suspense } from 'react'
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
  Loader2,
} from 'lucide-react'
import { MarksheetDocument } from '@/components/app/MarksheetDocument'
import { CertificateDocument } from '@/components/app/CertificateDocument'

type VerifiedData = {
  success: boolean
  certificate: any
  student: any
  course: any
  examResults: any[]
  modules: any[]
  verifiedAt?: string
}

export default function VerifyPage() {
  const [searchParams] = useSearchParams()
  
  // Get enrollment number from URL - check all possible params
  const urlEnrollment = searchParams.get('verify') || 
                        searchParams.get('accountNo') || 
                        searchParams.get('enrollment') ||
                        searchParams.get('enr') ||
                        searchParams.get('id') ||
                        searchParams.get('q')
  
  const [enrollmentNo, setEnrollmentNo] = useState(urlEnrollment || '')
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false) // For auto-verify on load
  const [verified, setVerified] = useState<VerifiedData | null>(null)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState<'info' | 'certificate' | 'marksheet'>('info')

  // Auto-verify on page load if enrollment in URL
  useEffect(() => {
    if (urlEnrollment && urlEnrollment.trim()) {
      setVerifying(true)
      autoVerify(urlEnrollment.trim())
    }
  }, [urlEnrollment])

  const autoVerify = async (enr: string) => {
    try {
      setLoading(true)
      setError('')
      
      const res = await fetch(`/api/verify?accountNo=${encodeURIComponent(enr)}`)
      const data = await res.json()

      if (!res.ok || (data.error && !data.success)) {
        setError(data.error || 'Certificate not found with this enrollment number')
      } else if (data.success) {
        setVerified(data)
        toast.success(`✓ Certificate Verified: ${data.student?.studentName}`)
      }
    } catch (err: any) {
      setError('Network error. Please check connection and try again.')
    } finally {
      setLoading(false)
      setVerifying(false)
    }
  }

  const handleVerify = async () => {
    if (!enrollmentNo.trim()) {
      toast.error('Please enter enrollment number')
      return
    }

    await autoVerify(enrollmentNo.trim())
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
      return d || '-'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 via-red-600 to-amber-500 text-white py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Shield className="w-20 h-20 mx-auto mb-4 opacity-90" />
          <h1 className="text-4xl font-bold mb-3 tracking-wide">Certificate Verification Portal</h1>
          <p className="text-lg text-orange-100">The Optimistic Academy - Verify Authentic Certificates</p>
          <p className="text-sm text-orange-200 mt-2">ISO 9001:2015 Certified | MSME Registered</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        
        {/* Search Box */}
        <Card className="mb-8 border-2 border-orange-300 shadow-xl bg-white/90 backdrop-blur">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 relative w-full">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Enter Enrollment Number (e.g., 13825336365)"
                  value={enrollmentNo}
                  onChange={(e) => setEnrollmentNo(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-14 h-14 text-lg border-2 focus:border-orange-500 rounded-lg shadow-inner"
                  disabled={loading}
                />
              </div>
              <Button
                onClick={handleVerify}
                disabled={loading || !enrollmentNo.trim()}
                className="h-14 px-10 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-lg hover:from-orange-600 hover:to-red-700 shadow-lg rounded-lg"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Verifying...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Search className="w-6 h-6" />
                    VERIFY CERTIFICATE
                  </span>
                )}
              </Button>
            </div>

            {/* QR Code Info */}
            <p className="text-center text-gray-500 mt-4 text-sm">
              🔍 Scan QR code on any certificate or marksheet to auto-verify
            </p>

            {/* Auto-detected QR info */}
            {urlEnrollment && (
              <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg text-center">
                <p className="text-blue-800 font-medium">
                  📱 QR Code Detected: <span className="font-mono font-bold">{urlEnrollment}</span>
                </p>
                {verifying && (
                  <p className="text-blue-600 text-sm mt-1 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Verifying automatically...
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && !verified && !error && (
          <Card className="mb-8 border-2 border-gray-200">
            <CardContent className="p-12 text-center">
              <Loader2 className="w-16 h-16 mx-auto mb-4 text-orange-500 animate-spin" />
              <h2 className="text-xl font-semibold text-gray-700 mb-2">Verifying Certificate...</h2>
              <p className="text-gray-500">Please wait while we fetch the certificate details</p>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {error && (
          <Card className="mb-8 border-2 border-red-300 bg-red-50">
            <CardContent className="p-8 text-center">
              <XCircle className="w-20 h-20 mx-auto mb-4 text-red-500" />
              <h2 className="text-2xl font-bold text-red-700 mb-3">❌ Verification Failed</h2>
              <p className="text-lg text-gray-700 mb-4">{error}</p>
              <p className="text-sm text-gray-500 mb-6">
                Please double-check the enrollment number and try again
              </p>
              <Button 
                onClick={() => { setError(''); setVerified(null); }}
                variant="outline"
                className="border-2 border-red-300 text-red-600 hover:bg-red-50"
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Success State - Verified! */}
        {verified && verified.success && (
          <div className="space-y-6">
            
            {/* Success Banner */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 border-2 border-green-400 rounded-xl p-6 flex items-center justify-center gap-4 shadow-lg">
              <CheckCircle className="w-12 h-12 text-white" />
              <div className="text-white">
                <h2 className="text-2xl font-bold">✓ GENUINE CERTIFICATE VERIFIED</h2>
                <p className="text-green-100">This certificate is authentic and issued by The Optimistic Academy</p>
              </div>
            </div>

            {/* View Mode Tabs */}
            <div className="flex justify-center gap-3 flex-wrap">
              <Button
                size="lg"
                variant={viewMode === 'info' ? 'default' : 'outline'}
                onClick={() => setViewMode('info')}
                className={viewMode === 'info' ? 'bg-orange-500 hover:bg-orange-600 text-white px-6' : 'px-6'}
              >
                <User className="w-5 h-5 mr-2" /> Student Details
              </Button>
              <Button
                size="lg"
                variant={viewMode === 'certificate' ? 'default' : 'outline'}
                onClick={() => setViewMode('certificate')}
                className={viewMode === 'certificate' ? 'bg-orange-500 hover:bg-orange-600 text-white px-6' : 'px-6'}
              >
                <Award className="w-5 h-5 mr-2" /> View Certificate
              </Button>
              <Button
                size="lg"
                variant={viewMode === 'marksheet' ? 'default' : 'outline'}
                onClick={() => setViewMode('marksheet')}
                className={viewMode === 'marksheet' ? 'bg-orange-500 hover:bg-orange-600 text-white px-6' : 'px-6'}
              >
                <GraduationCap className="w-5 h-5 mr-2" /> View Marksheet
              </Button>
            </div>

            {/* INFO VIEW */}
            {viewMode === 'info' && (
              <Card className="border-2 border-emerald-300 overflow-hidden shadow-xl">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-5">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <User className="w-7 h-7" />
                    Student Information
                  </h2>
                </div>
                <CardContent className="p-8">
                  <div className="grid lg:grid-cols-2 gap-8">
                    
                    {/* Personal Details */}
                    <div className="space-y-5">
                      <h3 className="font-bold text-emerald-800 text-lg border-b-2 border-emerald-200 pb-2">
                        👤 Personal Information
                      </h3>
                      
                      <DetailRow icon={<User />} label="Student Name" value={verified.student?.studentName} highlight />
                      <DetailRow icon={<User />} label="Father's Name" value={verified.student?.fatherName || '-'} />
                      <DetailRow 
                        icon={<Hash />} 
                        label="Enrollment Number" 
                        value={verified.student?.accountNo} 
                        highlight 
                        mono 
                      />
                      <DetailRow icon={<Calendar />} label="Date of Birth" value={verified.student?.dob || '-'} />
                    </div>

                    {/* Course & Certificate */}
                    <div className="space-y-5">
                      <h3 className="font-bold text-emerald-800 text-lg border-b-2 border-emerald-200 pb-2">
                        🎓 Course & Certificate
                      </h3>
                      
                      <DetailRow icon={<GraduationCap />} label="Course Name" value={verified.course?.courseName} highlight />
                      <DetailRow 
                        icon={<Award />} 
                        label="Certificate Number" 
                        value={verified.certificate?.certificateNo} 
                        highlight 
                        mono 
                      />
                      <DetailRow icon={<Calendar />} label="Issue Date" value={formatDate(verified.certificate?.issueDate)} />
                      
                      <div className="flex items-start gap-3 pt-2">
                        <span className="text-xs text-gray-500 uppercase tracking-wide min-w-[100px]">Status:</span>
                        <Badge className={
                          verified.certificate?.status === 'ISSUED'
                            ? 'bg-green-100 text-green-800 text-sm px-4 py-1'
                            : 'bg-red-100 text-red-800 text-sm px-4 py-1'
                        }>
                          {verified.certificate?.status || 'ISSUED'}
                        </Badge>
                        <Badge className="bg-purple-100 text-purple-800 text-sm px-4 py-1">
                          Grade: {verified.certificate?.grade || 'A'}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Modules Display */}
                  {verified.modules && verified.modules.length > 0 && (
                    <div className="mt-8 pt-6 border-t-2 border-gray-200">
                      <h3 className="font-bold text-emerald-800 text-lg mb-4">📚 Course Modules & Subjects</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        {verified.modules.map((mod: any, idx: number) => (
                          <div key={idx} className="bg-gradient-to-r from-orange-50 to-yellow-50 border-2 border-orange-200 rounded-lg p-4">
                            <h4 className="font-bold text-orange-800 mb-2 flex items-center gap-2">
                              <span className="w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-xs">{idx + 1}</span>
                              {mod.name}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {mod.subjects?.map((sub: string, sIdx: number) => (
                                <Badge key={sIdx} variant="secondary" className="bg-white text-gray-700 border border-gray-200">
                                  ✓ {sub}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Exam Results */}
                  {verified.examResults && verified.examResults.length > 0 && (
                    <div className="mt-8 pt-6 border-t-2 border-gray-200">
                      <h3 className="font-bold text-emerald-800 text-lg mb-4">📊 Examination Results</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {verified.examResults.map((result: any, idx: number) => (
                          <div key={idx} className="bg-white border-2 border-gray-200 rounded-lg p-4 text-center shadow-sm hover:shadow-md transition-shadow">
                            <p className="text-xs text-gray-500 truncate mb-2 font-medium">{result.exam?.title || `Subject ${idx + 1}`}</p>
                            <p className="text-3xl font-bold text-orange-600">
                              {result.score ?? 0}
                              <span className="text-sm text-gray-400 font-normal">/{result.exam?.totalMarks ?? 100}</span>
                            </p>
                            <Badge className={`mt-2 ${
                              ((result.score ?? 0) / (result.exam?.totalMarks ?? 100)) * 100 >= 40
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {((result.score ?? 0) / (result.exam?.totalMarks ?? 100)) * 100 >= 40 ? 'PASS' : 'FAIL'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verification Timestamp */}
                  {verified.verifiedAt && (
                    <div className="mt-6 pt-4 border-t text-center text-sm text-gray-400">
                      ✅ Verified on: {new Date(verified.verifiedAt).toLocaleString()}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* CERTIFICATE VIEW */}
            {viewMode === 'certificate' && (
              <div className="bg-white rounded-xl shadow-2xl p-6 overflow-x-auto border-2 border-gray-200">
                <CertificateDocument
                  data={{
                    studentName: verified.student?.studentName || '',
                    fatherName: verified.student?.fatherName || '',
                    courseName: verified.course?.courseName || '',
                    courseGroup: verified.course?.courseGroup || '',
                    duration: verified.course?.duration || 180,
                    grade: verified.certificate?.grade || 'A',
                    certificateNo: verified.certificate?.certificateNo || '',
                    accountNo: verified.student?.accountNo || '',
                    issueDate: verified.certificate?.issueDate || '',
                    admissionDate: verified.student?.admissionDate || '',
                    dob: verified.student?.dob || '',
                    image: verified.student?.image,
                  }}
                />
              </div>
            )}

            {/* MARKSHEET VIEW */}
            {viewMode === 'marksheet' && (
              <div className="bg-white rounded-xl shadow-2xl p-6 overflow-x-auto border-2 border-gray-200">
                <MarksheetDocument
                  data={{
                    studentName: verified.student?.studentName || '',
                    fatherName: verified.student?.fatherName || '',
                    courseName: verified.course?.courseName || '',
                    courseGroup: verified.course?.courseGroup || '',
                    duration: verified.course?.duration || 180,
                    certificateNo: verified.certificate?.certificateNo || '',
                    accountNo: verified.student?.accountNo || '',
                    issueDate: verified.certificate?.issueDate || '',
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

            {/* Footer */}
            <div className="text-center space-y-2 pt-6 border-t-2 border-gray-200">
              <p className="text-gray-600 font-medium">
                This certificate was issued by <strong className="text-orange-600">The Optimistic Academy</strong>
              </p>
              <p className="text-sm text-gray-500">
                📍 Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105
              </p>
              <p className="text-sm text-gray-500">
                📧 THEOPTIMISTICACADEMY@GMAIL.COM | 📞 9217521029
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Helper component for detail rows
function DetailRow({ icon, label, value, highlight, mono }: { 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  highlight?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-gray-400 mt-0.5">{icon}</div>
      <div className="flex-1">
        <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">{label}</p>
        <p className={`font-semibold ${highlight ? 'text-emerald-700' : 'text-gray-800'} ${mono ? 'font-mono' : ''} text-base`}>
          {value}
        </p>
      </div>
    </div>
  )
}
