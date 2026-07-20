'use client'

import { forwardRef } from 'react'

type ExamResult = {
  id?: string
  score?: number
  status?: string
  takenAt?: string
  exam?: { id?: string; title?: string; totalMarks?: number; courseId?: string }
}

type MarksheetData = {
  studentName: string
  fatherName: string
  courseName: string
  courseGroup: string
  duration: number
  certificateNo: string
  accountNo: string
  issueDate: string
  admissionDate: string
  dob: string
  session?: string
  image?: string | null
  modules: { name: string; subjects?: string[] }[]
  examResults?: ExamResult[]
}

type ModuleRow = {
  sno: number
  module: string
  subjects: string
  theoryTotal: number
  theoryObt: number
  practicalTotal: number
  practicalObt: number
  total: number
  obtained: number
}

const num = (v: unknown) => Number.isFinite(Number(v)) ? Number(v) : 0
const clean = (v: unknown) => String(v || '').trim().toLowerCase()

function buildModuleRows(modules: MarksheetData['modules'], results: ExamResult[] = []): ModuleRow[] {
  const rows: ModuleRow[] = []
  const used = new Set<string>()

  for (const [index, module] of (Array.isArray(modules) ? modules : []).entries()) {
    const moduleName = String(module?.name || `Module ${index + 1}`)
    const moduleKey = clean(moduleName)
    const subjects = Array.isArray(module?.subjects) ? module.subjects.filter(Boolean).join(', ') : ''
    const matching = results.filter((r) => {
      const title = clean(r?.exam?.title)
      const examId = r?.exam?.id || r?.id || ''
      if (!title) return false
      const exact = title === moduleKey || title.includes(moduleKey) || moduleKey.includes(title)
      if (exact) { used.add(examId); return true }
      const moduleWords = moduleKey.split(/[^a-z0-9]+/).filter((w) => w.length > 2)
      return moduleWords.length > 0 && moduleWords.filter((w) => title.includes(w)).length >= Math.min(2, moduleWords.length)
    })

    let theoryTotal = 0, theoryObt = 0, practicalTotal = 0, practicalObt = 0
    for (const r of matching) {
      const title = clean(r.exam?.title)
      const total = num(r.exam?.totalMarks)
      const obtained = Math.max(0, Math.min(num(r.score), total || num(r.score)))
      if (title.includes('practical') || title.includes('lab') || title.includes('viva')) {
        practicalTotal += total
        practicalObt += obtained
      } else {
        theoryTotal += total
        theoryObt += obtained
      }
    }
    rows.push({
      sno: index + 1,
      module: moduleName,
      subjects,
      theoryTotal,
      theoryObt,
      practicalTotal,
      practicalObt,
      total: theoryTotal + practicalTotal,
      obtained: theoryObt + practicalObt,
    })
  }
  return rows
}

export const MarksheetDocument = forwardRef<HTMLDivElement, { data: MarksheetData }>(
  function MarksheetDocument({ data }, ref) {
    const {
      studentName, fatherName, courseName, courseGroup, duration,
      certificateNo, accountNo, issueDate, admissionDate, dob, session = '2025-2026', image,
      modules, examResults = [],
    } = data

    const rows = buildModuleRows(modules, examResults)
    const grandTotal = rows.reduce((sum, r) => sum + r.total, 0)
    const grandObtained = rows.reduce((sum, r) => sum + r.obtained, 0)
    const percentage = grandTotal > 0 ? Math.round((grandObtained / grandTotal) * 10000) / 100 : 0
    const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : 'D'
    const result = percentage >= 40 ? 'PASS' : 'FAIL'
    const initials = studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

    return (
      <div ref={ref} className="print-area" style={{ padding: '4mm', fontFamily: 'Arial, sans-serif', backgroundImage: 'url(/assets/cert-background.png)', backgroundSize: '100% 100%', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', width: '210mm', height: '297mm', overflow: 'hidden' }}>
        <div style={{ border: '2px solid #1a1a1a', height: '289mm', display: 'flex', flexDirection: 'column', background: 'transparent', position: 'relative', zIndex: 1 }}>
          <div style={{ background: 'linear-gradient(180deg, #e8650f, #d54a08)', padding: '4mm 6mm 3mm', textAlign: 'center', color: '#fff' }}>
            <h1 style={{ fontSize: '24pt', fontWeight: 'bold', color: '#ffd700', margin: 0, letterSpacing: '1px' }}>The Optimistic Academy</h1>
            <p style={{ fontSize: '8pt', color: '#fff', margin: '1.5mm 0 2mm' }}>DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1mm', alignItems: 'center' }}><span style={{ fontSize: '7pt', color: '#fff', background: '#c0392b', padding: '1mm 4mm', fontWeight: 600 }}>ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span><span style={{ fontSize: '7pt', color: '#fff', background: '#6c1d2f', padding: '1mm 4mm', fontWeight: 600 }}>AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span></div>
          </div>
          <div style={{ textAlign: 'center', padding: '2mm', borderBottom: '1px solid #e8c44a' }}><span style={{ fontSize: '16pt', fontWeight: 'bold', color: '#c0392b', letterSpacing: '4px' }}>MARKSHEET</span></div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3mm 6mm' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28mm' }}><img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(accountNo)}`} alt="QR" style={{ width: '22mm', height: '22mm' }} /><p style={{ fontSize: '6.5pt', color: '#555', marginTop: '1mm' }}>Scan to Verify</p></div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}><img src="/assets/logo.png" alt="Logo" style={{ width: '24mm', height: '24mm', objectFit: 'contain' }} /><p style={{ fontSize: '6pt', color: '#888', marginTop: '1mm' }}>The Optimistic Academy</p></div>
            <div style={{ width: '28mm', height: '35mm', border: '1.5px solid #c0392b', borderRadius: '2px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{image ? <img src={image} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '14pt', fontWeight: 'bold', color: '#ccc' }}>{initials}</span>}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '3mm', padding: '3mm 6mm', borderTop: '1px solid #e8c44a', borderBottom: '1px solid #e8c44a' }}>
            <div><p><b>Name of Student:</b><br/>{studentName}</p><p><b>Enrollment No.:</b><br/>{accountNo}</p><p><b>Duration Of Course:</b><br/>Months: {Math.round(duration / 30)}</p></div>
            <div><p><b>Father&apos;s Name:</b><br/>{fatherName}</p><p><b>Certificate No.:</b><br/>{certificateNo}</p><p><b>Issue Date:</b><br/>{issueDate}</p></div>
            <div><p><b>Date Of Birth:</b><br/>{dob || '-'}</p><p><b>Admission Date:</b><br/>{admissionDate}</p><p><b>Session:</b><br/>{session}</p></div>
          </div>
          <div style={{ padding: '2mm 6mm', textAlign: 'center', fontSize: '9pt' }}><p><strong>Center Name :</strong> The Optimistic Academy</p><p><strong>Address :</strong> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p><p><strong>Course Name:</strong> {courseName}</p></div>
          <div style={{ padding: '0 6mm 3mm' }}>
            <h3 style={{ fontSize: '11pt', fontWeight: 'bold', textAlign: 'center', margin: '1mm 0 2mm', textDecoration: 'underline' }}>Statement Of Marks</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8pt' }}>
              <thead><tr><th rowSpan={2}>S.No</th><th rowSpan={2}>Module (Subjects)</th><th colSpan={2}>Theory</th><th colSpan={2}>Practical</th><th rowSpan={2}>Total</th><th rowSpan={2}>Obt.</th></tr><tr><th>Total</th><th>Obt.</th><th>Total</th><th>Obt.</th></tr></thead>
              <tbody>{rows.length ? rows.map((r) => <tr key={r.sno}><td>{r.sno}</td><td style={{ textAlign: 'left' }}><b>{r.module}</b>{r.subjects ? <div style={{ fontSize: '7pt', color: '#555' }}>({r.subjects})</div> : null}</td><td>{r.theoryTotal || '-'}</td><td>{r.theoryTotal ? r.theoryObt : '-'}</td><td>{r.practicalTotal || '-'}</td><td>{r.practicalTotal ? r.practicalObt : '-'}</td><td><b>{r.total || '-'}</b></td><td><b>{r.obtained}</b></td></tr>) : <tr><td colSpan={8} style={{ padding: '4mm', textAlign: 'center' }}>No modules defined</td></tr>}</tbody>
              <tfoot><tr style={{ background: '#d4a017', color: '#fff' }}><td colSpan={6} style={{ textAlign: 'right', fontWeight: 'bold' }}>GRAND TOTAL</td><td style={{ textAlign: 'center', fontWeight: 'bold' }}>{grandTotal}</td><td style={{ textAlign: 'center', fontWeight: 'bold' }}>{grandObtained}</td></tr></tfoot>
            </table>
          </div>
          <div style={{ padding: '0 6mm 2mm' }}><div style={{ display: 'flex', justifyContent: 'space-around', padding: '3mm', border: '1.5px solid #d4a017', borderRadius: '2px' }}><div>Percentage: <b>{percentage}%</b></div><div>Grade: <b>{grade}</b></div><div>Result: <b style={{ color: result === 'PASS' ? '#1a6b1a' : '#c0392b' }}>{result}</b></div></div></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '4mm 15mm 3mm', marginTop: 'auto' }}><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '55mm' }}><p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm', fontWeight: 600 }}>Center Stamp</p><img src="/assets/stamp.png" alt="Stamp" style={{ width: '30mm', height: '30mm', objectFit: 'contain' }} /></div><div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '55mm' }}><p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm', fontWeight: 600 }}>Center Signature</p><div style={{ width: '32mm', height: '18mm' }}></div><div style={{ borderTop: '1px solid #333', marginTop: '8mm', paddingTop: '1mm', fontSize: '8pt', color: '#555', width: '40mm', textAlign: 'center' }}>Authorised Signatory</div></div></div>
          <div style={{ display: 'flex', justifyContent: 'space-around', background: '#1a1a1a', color: '#fff', padding: '2.5mm 6mm' }}><div><div style={{ color: '#ffd700', fontSize: '6.5pt' }}>Enrollment No.</div><div>{accountNo}</div></div><div><div style={{ color: '#ffd700', fontSize: '6.5pt' }}>Certificate No.</div><div>{certificateNo}</div></div><div><div style={{ color: '#ffd700', fontSize: '6.5pt' }}>Issue Date</div><div>{issueDate}</div></div></div>
        </div>
      </div>
    )
  },
)
