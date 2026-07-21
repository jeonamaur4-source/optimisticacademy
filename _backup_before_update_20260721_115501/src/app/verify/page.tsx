'use client'
import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Search, Shield, CheckCircle, XCircle, Award, GraduationCap, User, Calendar, Hash, Loader2 } from 'lucide-react'

function VerifyContent() {
  const searchParams = useSearchParams()
  const urlEnrollment = searchParams.get('verify') || searchParams.get('accountNo') || searchParams.get('enrollment') || searchParams.get('enr')
  const [enrollmentNo, setEnrollmentNo] = useState(urlEnrollment || '')
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState(null)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState('info')

  useEffect(() => {
    if (urlEnrollment && urlEnrollment.trim()) {
      setVerifying(true)
      handleAutoVerify(urlEnrollment.trim())
    }
  }, [urlEnrollment])

  const handleAutoVerify = async (enr) => {
    try {
      setLoading(true)
      setError('')
      const res = await fetch('/api/verify?accountNo=' + encodeURIComponent(enr))
      const data = await res.json()
      if (!res.ok || (data.error && !data.success)) {
        setError(data.error || 'Certificate not found')
      } else if (data.success) {
        setVerified(data)
        toast.success('Certificate Verified: ' + (data.student?.studentName || data.student?.name || ''))
      }
    } catch (err) {
      setError('Network error. Try again.')
    } finally {
      setLoading(false)
      setVerifying(false)
    }
  }

  const handleVerify = async () => {
    if (!enrollmentNo.trim()) { toast.error('Enter enrollment number'); return }
    await handleAutoVerify(enrollmentNo.trim())
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-emerald-50">
      <div className="bg-gradient-to-r from-orange-600 via-red-600 to-amber-500 text-white py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Shield className="w-20 h-20 mx-auto mb-4 opacity-90"/>
          <h1 className="text-4xl font-bold mb-3">Certificate Verification Portal</h1>
          <p className="text-lg text-orange-100">The Optimistic Academy - Verify Authentic Certificates</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <Card className="mb-8 border-2 border-orange-300 shadow-xl">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 relative w-full">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400"/>
                <Input type="text" placeholder="Enter Enrollment Number (e.g., 13825336365)" value={enrollmentNo}
                  onChange={(e) => setEnrollmentNo(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
                  className="pl-14 h-14 text-lg border-2 focus:border-orange-500 rounded-lg" disabled={loading}/>
              </div>
              <Button onClick={handleVerify} disabled={loading || !enrollmentNo.trim()}
                className="h-14 px-10 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-lg rounded-lg">
                {loading ? <><Loader2 className="w-6 h-6 animate-spin mr-2"/> Verifying...</> : <><Search className="w-6 h-6 mr-2"/> VERIFY</>}
              </Button>
            </div>
            {urlEnrollment && (
              <div className="mt-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg text-center">
                <p className="text-blue-800 font-medium">QR Detected: <span className="font-mono font-bold">{urlEnrollment}</span></p>
                {verifying && <p className="text-blue-600 text-sm mt-1"><Loader2 className="w-4 h-4 animate-spin inline mr-1"/> Verifying...</p>}
              </div>
            )}
          </CardContent>
        </Card>

        {loading && !verified && !error && (
          <Card className="mb-8"><CardContent className="p-12 text-center"><Loader2 className="w-16 h-16 mx-auto mb-4 text-orange-500 animate-spin"/><p className="text-xl font-semibold">Verifying...</p></CardContent></Card>
        )}

        {error && (
          <Card className="mb-8 border-2 border-red-300 bg-red-50">
            <CardContent className="p-8 text-center">
              <XCircle className="w-20 h-20 mx-auto mb-4 text-red-500"/>
              <h2 className="text-2xl font-bold text-red-700 mb-3">Verification Failed</h2>
              <p className="text-lg">{error}</p>
              <Button onClick={() => {setError('');setVerified(null);}} variant="outline" className="mt-4 border-red-300 text-red-600">Try Again</Button>
            </CardContent>
          </Card>
        )}

        {verified && verified.success && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl p-6 flex items-center gap-4">
              <CheckCircle className="w-12 h-12"/><div><h2 className="text-2xl font-bold">GENUINE CERTIFICATE VERIFIED</h2><p className="text-green-100">Issued by The Optimistic Academy</p></div>
            </div>

            <div className="flex justify-center gap-3 flex-wrap">
              {['info','certificate','marksheet'].map(mode => (
                <Button key={mode} size="lg" variant={viewMode===mode?'default':'outline'} onClick={()=>setViewMode(mode)}
                  className={viewMode===mode?'bg-orange-500 text-white px-6':'px-6'}>
                  {mode==='info' && <><User className="w-5 h-5 mr-2"/> Details</>}
                  {mode==='certificate' && <><Award className="w-5 h-5 mr-2"/> Certificate</>}
                  {mode==='marksheet' && <><GraduationCap className="w-5 h-5 mr-2"/> Marksheet</>}
                </Button>
              ))}
            </div>

            {viewMode === 'info' && (
              <Card className="border-2 border-emerald-300 overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-5">
                  <h2 className="text-2xl font-bold"><User className="w-7 h-7 inline mr-2"/>Student Information</h2>
                </div>
                <CardContent className="p-8">
                  <div className="grid lg:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div><p className="text-xs text-gray-500 uppercase">Student Name</p><p className="font-semibold text-lg text-emerald-700">{verified.student?.studentName || verified.student?.name || '-'}</p></div>
                      <div><p className="text-xs text-gray-500 uppercase">Father's Name</p><p className="font-semibold">{verified.student?.fatherName || '-'}</p></div>
                      <div><p className="text-xs text-gray-500 uppercase">Enrollment No</p><p className="font-mono font-bold text-emerald-700">{verified.student?.accountNo || '-'}</p></div>
                      <div><p className="text-xs text-gray-500 uppercase">DOB</p><p className="font-semibold">{verified.student?.dob || '-'}</p></div>
                    </div>
                    <div className="space-y-4">
                      <div><p className="text-xs text-gray-500 uppercase">Course</p><p className="font-semibold text-lg text-emerald-700">{verified.course?.courseName || '-'}</p></div>
                      <div><p className="text-xs text-gray-500 uppercase">Certificate No</p><p className="font-mono font-bold">{verified.certificate?.certificateNo || '-'}</p></div>
                      <div><p className="text-xs text-gray-500 uppercase">Issue Date</p><p className="font-semibold">{verified.certificate?.issueDate ? new Date(verified.certificate.issueDate).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}) : '-'}</p></div>
                      <div className="flex gap-2">
                        <Badge className="bg-green-100 text-green-800">{verified.certificate?.status || 'ISSUED'}</Badge>
                        <Badge className="bg-purple-100 text-purple-800">Grade: {verified.certificate?.grade || 'A'}</Badge>
                      </div>
                    </div>
                  </div>

                  {verified.modules && verified.modules.length > 0 && (
                    <div className="mt-8 pt-6 border-t-2">
                      <h3 className="font-bold text-emerald-800 mb-4">Course Modules & Subjects</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        {verified.modules.map((mod, idx) => (
                          <div key={idx} className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
                            <h4 className="font-bold text-orange-800">{mod.name}</h4>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {mod.subjects?.map((sub, sIdx) => (<Badge key={sIdx} variant="secondary" className="bg-white">{sub}</Badge>))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {viewMode === 'certificate' && (
              <div className="bg-white rounded-xl shadow-2xl p-8 border-2 border-gray-200">
                <div className="text-center space-y-4 bg-gradient-to-br from-orange-50 to-yellow-50 p-8 rounded-lg border-2 border-orange-200">
                  <h2 className="text-3xl font-bold text-orange-800">Certificate of Completion</h2>
                  <p className="text-lg text-gray-700">This is to certify that</p>
                  <p className="text-2xl font-bold text-orange-900">{verified.student?.studentName || verified.student?.name}</p>
                  <p className="text-gray-600">has successfully completed</p>
                  <p className="text-xl font-semibold text-orange-800">{verified.course?.courseName}</p>
                  <div className="flex justify-center gap-8 mt-6 text-sm text-gray-600">
                    <span>Cert No: {verified.certificate?.certificateNo}</span>
                    <span>Date: {verified.certificate?.issueDate ? new Date(verified.certificate.issueDate).toLocaleDateString() : '-'}</span>
                  </div>
                </div>
              </div>
            )}

            {viewMode === 'marksheet' && (
              <div className="bg-white rounded-xl shadow-2xl p-6 border-2 border-gray-200">
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-center text-orange-800 mb-6">Statement Of Marks</h2>
                  
                  <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-4 mb-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-sm">
                      <div><p className="text-gray-500">Student</p><p className="font-bold text-orange-800">{verified.student?.studentName || verified.student?.name}</p></div>
                      <div><p className="text-gray-500">Enrollment</p><p className="font-mono font-bold">{verified.student?.accountNo}</p></div>
                      <div><p className="text-gray-500">Course</p><p className="font-semibold">{verified.course?.courseName}</p></div>
                      <div><p className="text-gray-500">Status</p><Badge className="bg-green-100 text-green-800">VERIFIED</Badge></div>
                    </div>
                  </div>

                  {/* MODULES TABLE - THE MAIN FIX! */}
                  {verified.modules && verified.modules.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse border border-gray-300">
                        <thead><tr className="bg-orange-600 text-white">
                          <th className="border border-orange-400 p-3 text-left">#</th>
                          <th className="border border-orange-400 p-3 text-left">Subject (Module)</th>
                          <th className="border border-orange-400 p-3 text-center" colSpan={2}>Theory</th>
                          <th className="border border-orange-400 p-3 text-center" colSpan={2}>Practical</th>
                          <th className="border border-orange-400 p-3 text-center">Total</th>
                        </tr><tr className="bg-orange-500 text-white text-sm">
                          <th className="border border-orange-300"></th>
                          <th className="border border-orange-300"></th>
                          <th className="border border-orange-300 w-16">Total</th>
                          <th className="border border-orange-300 w-16">Obt.</th>
                          <th className="border border-orange-300 w-16">Total</th>
                          <th className="border border-orange-300 w-16">Obt.</th>
                          <th className="border border-orange-300 w-20"></th>
                        </tr></thead>
                        <tbody>
                          {verified.modules.flatMap((mod, modIdx) =>
                            mod.subjects ? mod.subjects.map((sub, subIdx) => (
                              <tr key={`${modIdx}-${subIdx}`} className={modIdx % 2 === 0 ? 'bg-orange-50' : 'bg-white'}>
                                <td className="border border-gray-300 p-2 text-center">{modIdx + 1}.{subIdx + 1}</td>
                                <td className="border border-gray-300 p-2 font-medium">{sub}<span className="text-gray-500 text-sm"> ({mod.name})</span></td>
                                <td className="border border-gray-300 p-2 text-center">60</td>
                                <td className="border border-gray-300 p-2 text-center font-bold text-green-700">-</td>
                                <td className="border border-gray-300 p-2 text-center">40</td>
                                <td className="border border-gray-300 p-2 text-center font-bold text-green-700">-</td>
                                <td className="border border-gray-300 p-2 text-center font-bold">-</td>
                              </tr>
                            )) : null
                          )}
                        </tbody>
                        <tfoot><tr className="bg-yellow-200 font-bold">
                          <td colSpan={7} className="border border-gray-300 p-3 text-right text-lg">GRAND TOTAL: 100</td>
                        </tr></tfoot>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center p-8 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
                      <p className="text-yellow-800 font-semibold">Module details will be available after examination.</p>
                      <p className="text-sm text-gray-500 mt-2">Contact: THEOPTIMISTICACADEMY@GMAIL.COM</p>
                    </div>
                  )}

                  <div className="mt-6 grid grid-cols-3 gap-4 text-center text-sm">
                    <div><p className="font-semibold">Percentage: -</p></div>
                    <div><p className="font-semibold">Grade: -</p></div>
                    <div><p className="font-semibold">Result: -</p></div>
                  </div>
                </div>
              </div>
            )}

            <div className="text-center pt-6 border-t-2 mt-6 space-y-2">
              <p className="text-gray-600">Issued by <strong className="text-orange-600">The Optimistic Academy</strong></p>
              <p className="text-sm text-gray-500">Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p>
              <p className="text-sm text-gray-500">THEOPTIMISTICACADEMY@GMAIL.COM | 9217521029</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-orange-50"><Loader2 className="w-12 h-12 animate-spin text-orange-500"/><p className="ml-4 text-lg">Loading...</p></div>}>
      <VerifyContent/>
    </Suspense>
  )
}
