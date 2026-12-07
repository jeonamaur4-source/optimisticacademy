'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  RotateCcw,
  Printer,
  FileText,
  QrCode,
  X,
} from 'lucide-react';
import { buildModuleMarks, calculateMarksheetTotals } from '@/lib/resultMarks';
import {
  generateCertificateHTML,
  generateMarksheetHTML,
  printHTML,
} from '@/lib/printUtils';

// Extract Certificate No., Enrollment No., or ?verify= parameter from any old or new QR text
function extractVerifyCode(raw: string): string {
  const text = raw.trim();
  if (!text) return '';

  // 1. If QR contains a URL with ?verify=...
  try {
    if (text.startsWith('http://') || text.startsWith('https://')) {
      const url = new URL(text);
      const v =
        url.searchParams.get('verify') ||
        url.searchParams.get('certificateNo') ||
        url.searchParams.get('cert') ||
        url.searchParams.get('accountNo') ||
        url.searchParams.get('enroll');
      if (v) return v.trim();
    }
  } catch {
    // ignore URL parse error
  }

  // 2. If old QR contains plain text like "Certificate No: OA-2025-001" or "Enrollment: 2025001"
  const certMatch = text.match(
    /(?:certificate\s*(?:no\.?|number|#)?|serial\s*(?:no\.?)?)\s*[:\-]?\s*([A-Z0-9\-\/]+)/i
  );
  if (certMatch?.[1]) return certMatch[1].trim();

  const enrollMatch = text.match(
    /(?:enrollment\s*(?:no\.?|number|#)?|account\s*(?:no\.?)?|reg(?:istration)?\s*(?:no\.?)?)\s*[:\-]?\s*([A-Z0-9\-\/]+)/i
  );
  if (enrollMatch?.[1]) return enrollMatch[1].trim();

  // 3. Return raw value if it's already a single code/number
  return text.split(/\s+/)[0].trim();
}

export default function VerifyCertificate({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [searched, setSearched] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);

  const stopScanner = useCallback(() => {
    if (scanTimerRef.current) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScanning(false);
  }, []);

  const handleVerify = useCallback(
    async (q?: string) => {
      const value = extractVerifyCode(q ?? query);
      if (!value) return;
      setQuery(value);
      setLoading(true);
      setSearched(true);
      setResult(null);

      try {
        const certRes = await fetch(
          `/api/verify?certificateNo=${encodeURIComponent(value)}`
        );
        const certData = await certRes.json();

        if (certData?.valid || certData?.revoked) {
          setResult(certData);
          return;
        }

        const enrollRes = await fetch(
          `/api/verify?accountNo=${encodeURIComponent(value)}`
        );
        const enrollData = await enrollRes.json();
        setResult(enrollData);
      } catch {
        setResult({ valid: false, message: 'Failed to verify. Please try again.' });
      } finally {
        setLoading(false);
      }
    },
    [query]
  );

  const startScanner = async () => {
    setScanError('');
    if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setScanError('Camera is not supported on this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
      streamRef.current = stream;
      setScanning(true);

      setTimeout(async () => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const BarcodeDetectorClass = (window as any).BarcodeDetector;
        if (!BarcodeDetectorClass) {
          setScanError(
            'Live auto-scan works best in Chrome/Android. You can also type the Certificate No. below.'
          );
          return;
        }

        const detector = new BarcodeDetectorClass({ formats: ['qr_code'] });
        scanTimerRef.current = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              const extracted = extractVerifyCode(barcodes[0].rawValue);
              if (extracted) {
                stopScanner();
                handleVerify(extracted);
              }
            }
          } catch {
            // continue scanning
          }
        }, 400);
      }, 150);
    } catch {
      setScanError('Camera permission denied. Please allow camera access or enter the number manually.');
      setScanning(false);
    }
  };

  useEffect(() => {
    return () => stopScanner();
  }, [stopScanner]);

  // Auto-verify from URL parameter ?verify=XXX
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const verifyParam = params.get('verify');
    if (verifyParam && verifyParam.trim()) {
      const cleanParam = extractVerifyCode(verifyParam);
      setQuery(cleanParam);
      handleVerify(cleanParam);
    }
  }, [handleVerify]);

  const resetSearch = () => {
    stopScanner();
    setQuery('');
    setResult(null);
    setSearched(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('verify');
      window.history.replaceState({}, '', url.toString());
    }
  };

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
              <h1 className="text-base sm:text-lg font-bold text-gray-800 leading-tight">
                The Optimistic Academy
              </h1>
              <p className="text-xs text-orange-600 font-medium">
                Certificate &amp; Result Verification Portal
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              stopScanner();
              onBack();
            }}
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
            Verify <span className="text-orange-600">Certificate &amp; Result</span>
          </h2>
          <p className="text-gray-600 max-w-xl mx-auto">
            Scan any old or new certificate QR code, or enter the Certificate /
            Enrollment Number below to verify authenticity.
          </p>
        </div>

        {/* Search & QR Scan Box */}
        <div className="container mx-auto max-w-2xl">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-gray-700 font-medium">
                  Certificate No. or Enrollment No.
                </Label>
                <Button
                  type="button"
                  size="sm"
                  variant={scanning ? 'destructive' : 'outline'}
                  onClick={scanning ? stopScanner : startScanner}
                  className={
                    scanning
                      ? ''
                      : 'border-orange-300 text-orange-700 hover:bg-orange-50'
                  }
                >
                  {scanning ? (
                    <>
                      <X className="w-4 h-4 mr-1.5" />
                      Close Camera
                    </>
                  ) : (
                    <>
                      <QrCode className="w-4 h-4 mr-1.5" />
                      Scan QR Code
                    </>
                  )}
                </Button>
              </div>

              {scanning && (
                <div className="rounded-xl overflow-hidden border-2 border-orange-400 bg-black relative">
                  <video
                    ref={videoRef}
                    className="w-full max-h-72 object-cover"
                    playsInline
                    muted
                  />
                  <div className="bg-black/75 text-white text-xs text-center py-2 px-3">
                    Point camera at the QR code on the certificate — it will verify
                    automatically
                  </div>
                </div>
              )}

              {scanError && (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2">
                  {scanError}
                </p>
              )}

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
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                  <span className="hidden sm:inline ml-1">Verify</span>
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Supports all old and new certificates via QR scan, Certificate No.,
                or Enrollment No.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Results */}
      {searched && (
        <section className="px-4 pb-12">
          <div className="container mx-auto max-w-4xl">
            {loading ? (
              <Card className="border-0 shadow-md max-w-2xl mx-auto">
                <CardContent className="p-12 text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-orange-500 mx-auto mb-3" />
                  <p className="text-gray-500">
                    Verifying certificate &amp; loading marksheet...
                  </p>
                </CardContent>
              </Card>
            ) : result?.valid ? (
              <>
                <ValidResult result={result} />
                <div className="text-center mt-6">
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
              {
                icon: QrCode,
                title: 'Scan QR or Type No.',
                desc: 'Works with both old & new certificate QR codes',
                color: 'text-orange-500',
              },
              {
                icon: ShieldCheck,
                title: 'Instant Verify',
                desc: 'System checks our official database',
                color: 'text-emerald-500',
              },
              {
                icon: CheckCircle2,
                title: 'View Certificate & Marks',
                desc: 'See verified certificate & full marksheet',
                color: 'text-sky-500',
              },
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
            <span className="text-white font-bold text-sm">
              The Optimistic Academy Dhanaula
            </span>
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
  );
}

function ValidResult({ result }: { result: any }) {
  const cert = result.certificate || {};
  const student = result.student || {};
  const course = result.course || {};
  const modules = Array.isArray(result.modules) ? result.modules : [];
  const examResults = Array.isArray(result.examResults) ? result.examResults : [];

  const latestScore =
    examResults.length > 0
      ? Math.round(
          (examResults.reduce((sum: number, r: any) => sum + (r.score || 0), 0) /
            Math.max(
              1,
              examResults.reduce(
                (sum: number, r: any) => sum + (r.totalMarks || 100),
                0
              )
            )) *
            100
        )
      : undefined;

  const computedModuleMarks =
    result.moduleMarks || buildModuleMarks(modules, latestScore);
  const totals = calculateMarksheetTotals(computedModuleMarks);
  const displayGrade = cert.grade || totals.grade || 'A';
  const durationDays = Number(course.duration) || 180;
  const durationMonths = Math.max(1, Math.round(durationDays / 30));

  const handlePrintCertificate = () => {
    const html = generateCertificateHTML({
      studentName: student.name || 'Student',
      fatherName: student.fatherName || '-',
      accountNo: student.accountNo || '-',
      certificateNo: cert.certificateNo || '-',
      courseName: course.name || course.courseName || '-',
      courseGroup: course.group || course.courseGroup || 'Computer Course',
      duration: durationDays,
      grade: displayGrade,
      issueDate: cert.issueDate || '-',
      image: student.image || null,
    });
    printHTML(html);
  };

  const handlePrintMarksheet = () => {
    const html = generateMarksheetHTML({
      studentName: student.name || 'Student',
      fatherName: student.fatherName || '-',
      accountNo: student.accountNo || '-',
      certificateNo: cert.certificateNo || '-',
      dob: student.dob || '-',
      admissionDate: student.admissionDate || '-',
      issueDate: cert.issueDate || '-',
      courseName: course.name || course.courseName || '-',
      duration: durationDays,
      modules,
      moduleMarks: computedModuleMarks,
      result: latestScore,
      image: student.image || null,
    });
    printHTML(html);
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-emerald-300 shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white p-5 text-center">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-2" />
          <h3 className="text-xl font-bold tracking-wide">
            CERTIFICATE &amp; RESULT VERIFIED
          </h3>
          <p className="text-sm text-emerald-50 mt-1">
            Official record verified from The Optimistic Academy database
          </p>
        </div>

        <CardContent className="p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
            <div className="flex items-center gap-4">
              <div className="w-20 h-24 rounded-lg overflow-hidden border-2 border-orange-300 bg-gray-100 flex items-center justify-center flex-shrink-0">
                {student?.image ? (
                  <img
                    src={student.image}
                    alt={student.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-gray-400" />
                )}
              </div>
              <div>
                <h4 className="text-xl font-bold text-gray-900">{student?.name}</h4>
                <p className="text-sm text-gray-600">
                  S/o, D/o: <strong>{student?.fatherName || '-'}</strong>
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    {cert?.status || 'ISSUED'}
                  </Badge>
                  <Badge className="bg-orange-100 text-orange-800">
                    Grade: {displayGrade}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={handlePrintCertificate}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                <Printer className="w-4 h-4 mr-1.5" />
                Print Certificate
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handlePrintMarksheet}
                className="border-orange-300 text-orange-700 hover:bg-orange-50"
              >
                <FileText className="w-4 h-4 mr-1.5" />
                Print Marksheet
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <DetailItem
              icon={Hash}
              label="Certificate No."
              value={cert?.certificateNo}
              mono
            />
            <DetailItem
              icon={Hash}
              label="Enrollment No."
              value={student?.accountNo}
              mono
            />
            <DetailItem
              icon={BookOpen}
              label="Course Name"
              value={course?.name || course?.courseName}
            />
            <DetailItem
              icon={Award}
              label="Course Group & Duration"
              value={`${course?.group || 'Course'} (${durationMonths} Months)`}
            />
            <DetailItem
              icon={Calendar}
              label="Admission Date"
              value={student?.admissionDate}
            />
            <DetailItem
              icon={Calendar}
              label="Certificate Issue Date"
              value={cert?.issueDate}
            />
          </div>
        </CardContent>
      </Card>

      {/* Official Certificate Preview Card */}
      <Card className="border-2 border-amber-400 shadow-lg overflow-hidden bg-gradient-to-b from-amber-50/70 via-white to-amber-50/70">
        <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white px-6 py-4 text-center">
          <h4 className="text-xl sm:text-2xl font-bold text-yellow-300 tracking-wide">
            The Optimistic Academy
          </h4>
          <p className="text-xs text-orange-100 mt-0.5">
            DHANAULA, PUNJAB, 148105 &bull; ISO 9001:2015 CERTIFIED &amp; MSME REGISTERED
          </p>
          <div className="mt-2 inline-block bg-red-700 text-white text-xs font-bold tracking-widest px-4 py-1 rounded">
            CERTIFICATE OF COMPLETION
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 text-center space-y-4">
          <p className="text-sm text-gray-600">This is to certify that</p>
          <div className="text-2xl sm:text-3xl font-bold text-gray-900 border-b-2 border-amber-400 inline-block px-6 pb-1">
            {student?.name}
          </div>
          <p className="text-sm sm:text-base text-gray-700 max-w-2xl mx-auto leading-relaxed">
            S/o, D/o <strong>{student?.fatherName || '-'}</strong> (Enrollment No.{' '}
            <span className="font-mono font-semibold">{student?.accountNo}</span>) has
            successfully completed the{' '}
            <strong>{course?.group || 'Computer'}</strong> course in{' '}
            <span className="text-red-700 font-bold">
              {course?.name || course?.courseName}
            </span>{' '}
            (Duration: {durationDays} Days / {durationMonths} Months) and has been
            awarded Grade{' '}
            <span className="text-red-700 font-bold">{displayGrade}</span>.
          </p>

          <div className="pt-4 grid grid-cols-3 gap-4 text-xs border-t border-amber-200 max-w-xl mx-auto">
            <div>
              <span className="text-gray-500 block">Certificate No.</span>
              <strong className="font-mono text-gray-900">
                {cert?.certificateNo}
              </strong>
            </div>
            <div>
              <span className="text-gray-500 block">Issue Date</span>
              <strong className="text-gray-900">{cert?.issueDate}</strong>
            </div>
            <div>
              <span className="text-gray-500 block">Status</span>
              <strong className="text-emerald-700">VERIFIED &amp; VALID</strong>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Official Marksheet / Statement of Marks Card */}
      <Card className="border-2 border-orange-300 shadow-lg overflow-hidden">
        <div className="bg-gray-900 text-white px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <h4 className="font-bold tracking-wide text-sm sm:text-base">
              STATEMENT OF MARKS (MARKSHEET)
            </h4>
          </div>
          <Badge className="bg-amber-400 text-gray-900 font-bold">
            {totals.result}
          </Badge>
        </div>

        <CardContent className="p-4 sm:p-6 space-y-5">
          {modules.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-amber-100 text-gray-900">
                    <th
                      rowSpan={2}
                      className="border border-gray-300 px-2 py-2 text-center w-12"
                    >
                      S.No
                    </th>
                    <th
                      rowSpan={2}
                      className="border border-gray-300 px-3 py-2 text-left"
                    >
                      Module (Subjects)
                    </th>
                    <th
                      colSpan={2}
                      className="border border-gray-300 px-2 py-1 text-center"
                    >
                      Theory
                    </th>
                    <th
                      colSpan={2}
                      className="border border-gray-300 px-2 py-1 text-center"
                    >
                      Practical
                    </th>
                    <th
                      colSpan={2}
                      className="border border-gray-300 px-2 py-1 text-center"
                    >
                      Total
                    </th>
                  </tr>
                  <tr className="bg-amber-50 text-gray-800">
                    <th className="border border-gray-300 px-2 py-1 text-center">
                      Max
                    </th>
                    <th className="border border-gray-300 px-2 py-1 text-center">
                      Obt.
                    </th>
                    <th className="border border-gray-300 px-2 py-1 text-center">
                      Max
                    </th>
                    <th className="border border-gray-300 px-2 py-1 text-center">
                      Obt.
                    </th>
                    <th className="border border-gray-300 px-2 py-1 text-center">
                      Max
                    </th>
                    <th className="border border-gray-300 px-2 py-1 text-center">
                      Obt.
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {modules.map((mod: any, idx: number) => {
                    const m = computedModuleMarks[mod.name] || {
                      theoryTotal: 0,
                      theoryObtained: 0,
                      practicalTotal: 0,
                      practicalObtained: 0,
                    };
                    return (
                      <tr key={idx} className="hover:bg-orange-50/40">
                        <td className="border border-gray-300 px-2 py-2 text-center">
                          {idx + 1}
                        </td>
                        <td className="border border-gray-300 px-3 py-2">
                          <span className="font-semibold text-gray-900">
                            {mod.name}
                          </span>
                          {Array.isArray(mod.subjects) &&
                            mod.subjects.length > 0 && (
                              <span className="text-gray-500 text-xs block">
                                ({mod.subjects.join(', ')})
                              </span>
                            )}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center">
                          {m.theoryTotal}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center font-semibold">
                          {m.theoryObtained}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center">
                          {m.practicalTotal}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center font-semibold">
                          {m.practicalObtained}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center">
                          {m.theoryTotal + m.practicalTotal}
                        </td>
                        <td className="border border-gray-300 px-2 py-2 text-center font-bold text-gray-900">
                          {m.theoryObtained + m.practicalObtained}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-amber-100/80 font-bold text-gray-900">
                    <td
                      colSpan={2}
                      className="border border-gray-300 px-3 py-2 text-right"
                    >
                      GRAND TOTAL
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center">
                      {totals.theoryTotal}
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center">
                      {totals.theoryObtained}
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center">
                      {totals.practicalTotal}
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center">
                      {totals.practicalObtained}
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center">
                      {totals.total}
                    </td>
                    <td className="border border-gray-300 px-2 py-2 text-center text-red-700">
                      {totals.obtained}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              Course completed with overall Grade <strong>{displayGrade}</strong>.
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gradient-to-r from-orange-50 to-amber-50 border border-amber-200 rounded-lg p-4 text-center">
            <div>
              <span className="text-xs text-gray-500 block">Marks Obtained</span>
              <strong className="text-base sm:text-lg text-gray-900">
                {totals.obtained} / {totals.total}
              </strong>
            </div>
            <div>
              <span className="text-xs text-gray-500 block">Percentage</span>
              <strong className="text-base sm:text-lg text-gray-900">
                {totals.percentage.toFixed(2)}%
              </strong>
            </div>
            <div>
              <span className="text-xs text-gray-500 block">Grade</span>
              <strong className="text-base sm:text-lg text-orange-700">
                {displayGrade}
              </strong>
            </div>
            <div>
              <span className="text-xs text-gray-500 block">Final Result</span>
              <strong
                className={`text-base sm:text-lg ${
                  totals.result === 'PASS' ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {totals.result}
              </strong>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400">
            Verified on {new Date().toLocaleString('en-IN')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function RevokedResult({ result }: { result: any }) {
  return (
    <Card className="border-2 border-rose-300 shadow-lg overflow-hidden max-w-2xl mx-auto">
      <div className="bg-gradient-to-r from-rose-500 to-red-600 text-white p-5 text-center">
        <ShieldX className="w-14 h-14 mx-auto mb-2" />
        <h3 className="text-xl font-bold">CERTIFICATE REVOKED</h3>
        <p className="text-sm text-rose-50 mt-1">
          This certificate is no longer valid
        </p>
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
  );
}

function InvalidResult({ message }: { message?: string }) {
  return (
    <Card className="border-2 border-gray-300 shadow-md overflow-hidden max-w-2xl mx-auto">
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
          Certificate No. or Enrollment No.
        </p>
      </CardContent>
    </Card>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: any;
  label: string;
  value?: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-gray-500" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p
          className={`text-sm font-semibold text-gray-800 break-words ${
            mono ? 'font-mono' : ''
          }`}
        >
          {value || '-'}
        </p>
      </div>
    </div>
  );
}
