'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  GraduationCap,
  Search,
  ShieldCheck,
  ShieldX,
  Loader2,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  User,
  Calendar,
  BookOpen,
  Award,
  Hash,
  Phone,
  Mail,
  RotateCcw,
} from 'lucide-react'

export default function VerifyCertificate({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [searched, setSearched] = useState(false)

  const handleVerify = async (q?: string) => {
    const value = (q ?? query).trim()
    if (!value) return
    setLoading(true)
    setSearched(true)
    setResult(null)
    try {
      // Certificate numbers are long digit strings (14+ digits), enrollment numbers are shorter
      // Try certificate first if it's a long number, otherwise try enrollment
      const isCert = /^\d{10,}$/.test(value) && value.length >= 14
      const url = isCert
        ? `/api/verify?cert=${encodeURIComponent(value)}`
        : `/api/verify?enroll=${encodeURIComponent(value)}`
      const res = await fetch(url, { cache: 'no-store' })
      const data = await res.json()
      setResult(data)
    } catch {
      setResult({ valid: false, message: 'Failed to verify. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  // Auto-verify from URL parameter (support verify, accountNo, certificateNo, etc.)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const verifyParam = params.get('verify') || params.get('accountNo') || params.get('certificateNo') || params.get('enrollment') || params.get('enr')
    if (verifyParam) {
      setQuery(verifyParam)
      handleVerify(verifyParam)
    }
  }, [])

  const resetSearch = () => {
    setQuery('')
    setResult(null)
    setSearched(false)
    // Clear the ?verify= param so user can search fresh
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      url.searchParams.delete('verify')
      window.history.replaceState({}, '', url.toString())
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-white flex flex-col">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-md">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">The Optimistic Academy</h1>
              <p className="text-xs text-orange-600 font-medium">Certificate Verification Portal</p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-gray-600 hover:text-orange-600"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Back to Home</span>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="py-8 px-4">
        <div className="container mx-auto max-w-3xl text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-medium mb-4">
            <ShieldCheck className="w-4 h-4" />
            Official Verification System
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Verify a <span className="text-orange-600">Certificate</span>
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Enter the Certificate Number or Enrollment Number to verify authenticity.
            You can also scan the QR code on the certificate to reach this page.
          </p>
        </div>

        {/* Search Box */}
        <div className="container mx-auto max-w-2xl">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <Label className="text-gray-700 font-medium mb-2 block">
                Certificate No. or Enrollment No.
              </Label>
              <div className="flex gap-2">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                  placeholder="Enter Certificate No. or Enrollment No."
                  className="text-base h-12"
                  autoFocus
                />
                <Button
                  onClick={() => handleVerify()}
                  disabled={loading || !query.trim()}
                  className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white h-12 px-6"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  <span className="hidden sm:inline ml-1">Verify</span>
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Enter the <strong>Certificate No.</strong> (14-digit number) or
                the <strong>Enrollment No.</strong> (11-digit number) printed on the certificate.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Results */}
      {searched && (
        <section className="px-4 pb-8">
          <div className="container mx-auto max-w-2xl">
            {loading ? (
              <Card className="border-0 shadow-md">
                <CardContent className="p-12 text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-orange-500 mx-auto mb-3" />
                  <p className="text-gray-500">Verifying certificate...</p>
                </CardContent>
              </Card>
            ) : result?.valid ? (
              <>
                <ValidResult result={result} />
                <div className="text-center mt-4">
                  <Button
                    variant="outline"
                    onClick={resetSearch}
                    className="border-orange-200 text-orange-700 hover:bg-orange-50"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Verify Another Certificate
                  </Button>
                </div>
              </>
            ) : result?.revoked ? (
              <>
                <RevokedResult result={result} />
                <div className="text-center mt-4">
                  <Button
                    variant="outline"
                    onClick={resetSearch}
                    className="border-orange-200 text-orange-700 hover:bg-orange-50"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Verify Another Certificate
                  </Button>
                </div>
              </>
            ) : (
              <>
                <InvalidResult message={result?.message} />
                <div className="text-center mt-4">
                  <Button
                    variant="outline"
                    onClick={resetSearch}
                    className="border-orange-200 text-orange-700 hover:bg-orange-50"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Try Again
                  </Button>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* Info section */}
      {!searched && (
        <section className="px-4 pb-16">
          <div className="container mx-auto max-w-3xl grid sm:grid-cols-3 gap-4">
            {[
              { icon: Search, title: 'Enter Number', desc: 'Type the Certificate or Enrollment number', color: 'text-orange-500' },
              { icon: ShieldCheck, title: 'Instant Verify', desc: 'System checks our official database', color: 'text-emerald-500' },
              { icon: CheckCircle2, title: 'Get Result', desc: 'See full certificate & student details', color: 'text-sky-500' },
            ].map((s, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-5 text-center">
                  <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
                    <s.icon className={`w-6 h-6 ${s.color}`} />
                  </div>
                  <h3 className="font-bold text-gray-800 text-sm mb-1">{s.title}</h3>
                  <p className="text-xs text-gray-500">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-6 px-4 mt-auto">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-sm">The Optimistic Academy Dhanaula</span>
          </div>
          <p className="text-xs">
            &copy; {new Date().getFullYear()} The Optimistic Academy. All rights reserved.
          </p>
          <p className="text-xs mt-1 text-gray-500">
            Empowering students with quality computer education since 2020
          </p>
        </div>
      </footer>
    </div>
  )
}

function ValidResult({ result }: { result: any }) {
  const cert = result.certificate
  const student = result.student
  const course = result.course

  return (
    <Card className="border-2 border-emerald-300 shadow-lg overflow-hidden">
      {/* Valid banner */}
      <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-5 text-center">
        <CheckCircle2 className="w-14 h-14 mx-auto mb-2" />
        <h3 className="text-xl font-bold">CERTIFICATE IS VALID</h3>
        <p className="text-sm text-emerald-50 mt-1">This certificate has been verified as authentic</p>
      </div>

      <CardContent className="p-6 space-y-5">
        {/* Student photo + name */}
        <div className="flex items-center gap-4 pb-4 border-b">
          <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-orange-200 bg-gray-100 flex items-center justify-center flex-shrink-0">
            {student?.image ? (
              <img src={student.image} alt={student.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-gray-400" />
            )}
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-bold text-gray-800">{student?.name}</h4>
            <p className="text-sm text-gray-500">S/o, D/o: {student?.fatherName || '-'}</p>
            {student?.status && (
              <Badge className="mt-1 bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                {student.status}
              </Badge>
            )}
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DetailItem icon={Hash} label="Certificate No." value={cert?.certificateNo} mono />
          <DetailItem icon={Hash} label="Enrollment No." value={student?.accountNo} mono />
          <DetailItem icon={BookOpen} label="Course" value={course?.name} />
          <DetailItem icon={Award} label="Grade" value={cert?.grade} />
          <DetailItem icon={Calendar} label="Issue Date" value={cert?.issueDate} />
          <DetailItem icon={Calendar} label="Admission Date" value={student?.admissionDate} />
        </div>

        {/* Contact details */}
        <div className="bg-orange-50 rounded-lg p-4 border border-orange-100 space-y-2">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Student Contact</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-orange-500 flex-shrink-0" />
              <span className="text-gray-700">{student?.mobile || student?.phone || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-orange-500 flex-shrink-0" />
              <span className="text-gray-700 break-all">{student?.email || '-'}</span>
            </div>
          </div>
        </div>

        {/* Course info */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="text-xs text-gray-500">Course Group</p>
              <p className="text-sm font-semibold text-gray-800">{course?.group}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Duration</p>
              <p className="text-sm font-semibold text-gray-800">{course?.duration} days</p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              {cert?.status}
            </Badge>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400">
          Verified on {new Date().toLocaleString('en-IN')}
        </p>
      </CardContent>
    </Card>
  )
}

function RevokedResult({ result }: { result: any }) {
  return (
    <Card className="border-2 border-rose-300 shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-rose-500 to-red-600 text-white p-5 text-center">
        <ShieldX className="w-14 h-14 mx-auto mb-2" />
        <h3 className="text-xl font-bold">CERTIFICATE REVOKED</h3>
        <p className="text-sm text-rose-50 mt-1">This certificate is no longer valid</p>
      </div>
      <CardContent className="p-6 text-center">
        <p className="text-gray-700">
          The certificate <strong>{result.certificateNo}</strong> issued to{' '}
          <strong>{result.studentName}</strong> has been revoked.
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Please contact the academy for more information.
        </p>
      </CardContent>
    </Card>
  )
}

function InvalidResult({ message }: { message?: string }) {
  return (
    <Card className="border-2 border-gray-300 shadow-md overflow-hidden">
      <div className="bg-gradient-to-r from-gray-500 to-gray-600 text-white p-5 text-center">
        <XCircle className="w-14 h-14 mx-auto mb-2" />
        <h3 className="text-xl font-bold">NOT FOUND</h3>
      </div>
      <CardContent className="p-6 text-center">
        <p className="text-gray-700">
          {message || 'No certificate found with the provided number.'}
        </p>
        <p className="text-sm text-gray-500 mt-2">
          Please check the number and try again. Make sure you entered the correct
          Certificate No. (14-digit) or Enrollment No. (11-digit)
        </p>
      </CardContent>
    </Card>
  )
}

function DetailItem({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: any
  label: string
  value?: string
  mono?: boolean
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-gray-500" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-sm font-semibold text-gray-800 break-words ${mono ? 'font-mono' : ''}`}>
          {value || '-'}
        </p>
      </div>
    </div>
  )
}
