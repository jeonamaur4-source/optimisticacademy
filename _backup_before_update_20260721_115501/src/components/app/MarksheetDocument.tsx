'use client'

import { forwardRef } from 'react'
import { buildModuleMarks, calculateMarksheetTotals, type ModuleMarks } from '@/lib/resultMarks'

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
  modules: { name: string; subjects: string[] }[]
  moduleMarks?: ModuleMarks
  result?: any
}

const cell: React.CSSProperties = { border: '1px solid #222', padding: '1.6mm 1.5mm', textAlign: 'center', verticalAlign: 'middle' }

export const MarksheetDocument = forwardRef<HTMLDivElement, { data: MarksheetData }>(function MarksheetDocument({ data }, ref) {
  const modules = data.modules || []
  const moduleMarks = data.moduleMarks || buildModuleMarks(modules, data.result)
  const totals = calculateMarksheetTotals(moduleMarks)
  const initials = data.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
  const verifyUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/?verify=${encodeURIComponent(data.certificateNo)}`
    : `/?verify=${encodeURIComponent(data.certificateNo)}`

  return (
    <div ref={ref} className="print-area" style={{ padding: '4mm', fontFamily: 'Arial, sans-serif', backgroundImage: 'url(/assets/cert-background.png)', backgroundSize: '100% 100%', width: '210mm', minHeight: '297mm', overflow: 'hidden' }}>
      <div style={{ border: '2px solid #1a1a1a', minHeight: '289mm', display: 'flex', flexDirection: 'column', background: 'rgba(255,255,255,.88)' }}>
        <div style={{ background: 'linear-gradient(180deg,#e8650f,#d54a08)', padding: '4mm 6mm 3mm', textAlign: 'center', color: '#fff' }}>
          <h1 style={{ fontSize: '24pt', fontWeight: 'bold', color: '#ffd700', margin: 0 }}>The Optimistic Academy</h1>
          <p style={{ fontSize: '8pt', margin: '1.5mm 0 2mm' }}>DHANAULA, PUNJAB, 148105 | PHONE: 9217521029 | EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
          <span style={{ fontSize: '7pt', background: '#6c1d2f', padding: '1mm 4mm', fontWeight: 600 }}>ISO 9001:2015 CERTIFIED INSTITUTION</span>
        </div>

        <div style={{ textAlign: 'center', padding: '2mm', borderBottom: '1px solid #e8c44a' }}>
          <span style={{ fontSize: '16pt', fontWeight: 'bold', color: '#c0392b', letterSpacing: '4px' }}>MARKSHEET</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3mm 6mm' }}>
          <div style={{ width: '28mm', textAlign: 'center' }}>
            <img src={`/api/qr?size=120&data=${encodeURIComponent(verifyUrl)}`} alt="QR" style={{ width: '22mm', height: '22mm' }} />
            <p style={{ fontSize: '6.5pt', color: '#555', marginTop: '1mm' }}>Scan to Verify</p>
          </div>
          <img src="/assets/logo.png" alt="Logo" style={{ width: '24mm', height: '24mm', objectFit: 'contain' }} />
          <div style={{ width: '28mm', height: '35mm', border: '1.5px solid #c0392b', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {data.image ? <img src={data.image} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '14pt', fontWeight: 'bold', color: '#ccc' }}>{initials}</span>}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '3mm', padding: '3mm 6mm', borderTop: '1px solid #e8c44a', borderBottom: '1px solid #e8c44a' }}>
          <div><b>Name of Student:</b><div>{data.studentName}</div><b>Enrollment No.:</b><div>{data.accountNo}</div><b>Duration:</b><div>{Math.round(data.duration / 30)} Months</div></div>
          <div><b>Father&apos;s Name:</b><div>{data.fatherName}</div><b>Certificate No.:</b><div>{data.certificateNo}</div><b>Issue Date:</b><div>{data.issueDate}</div></div>
          <div><b>Date Of Birth:</b><div>{data.dob || '-'}</div><b>Admission Date:</b><div>{data.admissionDate}</div><b>Session:</b><div>{data.session || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}</div></div>
        </div>

        <div style={{ padding: '2mm 6mm', textAlign: 'center', fontSize: '9pt' }}>
          <p><strong>Center Name:</strong> The Optimistic Academy</p>
          <p><strong>Address:</strong> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p>
          <p><strong>Course Name:</strong> {data.courseName}</p>
        </div>

        <div style={{ padding: '0 6mm 3mm' }}>
          <h3 style={{ fontSize: '11pt', textAlign: 'center', margin: '1mm 0 2mm', textDecoration: 'underline' }}>Statement Of Marks</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8pt' }}>
            <thead>
              <tr>
                <th style={cell}>S.No</th><th style={{ ...cell, textAlign: 'left' }}>Module (Subjects)</th>
                <th style={cell} colSpan={2}>Theory</th><th style={cell} colSpan={2}>Practical</th><th style={cell} colSpan={2}>Total</th>
              </tr>
              <tr><th style={cell}></th><th style={cell}></th><th style={cell}>Max</th><th style={cell}>Obt.</th><th style={cell}>Max</th><th style={cell}>Obt.</th><th style={cell}>Max</th><th style={cell}>Obt.</th></tr>
            </thead>
            <tbody>
              {modules.map((module, index) => {
                const m = moduleMarks[module.name] || { theoryTotal: 0, theoryObtained: 0, practicalTotal: 0, practicalObtained: 0 }
                return <tr key={module.name}>
                  <td style={cell}>{index + 1}</td>
                  <td style={{ ...cell, textAlign: 'left' }}><b>{module.name}</b>{module.subjects.length > 0 && <span> ({module.subjects.join(', ')})</span>}</td>
                  <td style={cell}>{m.theoryTotal}</td><td style={cell}>{m.theoryObtained}</td><td style={cell}>{m.practicalTotal}</td><td style={cell}>{m.practicalObtained}</td>
                  <td style={cell}>{m.theoryTotal + m.practicalTotal}</td><td style={cell}>{m.theoryObtained + m.practicalObtained}</td>
                </tr>
              })}
              <tr style={{ fontWeight: 'bold', background: '#fff2dc' }}>
                <td style={cell} colSpan={2}>GRAND TOTAL</td><td style={cell}>{totals.theoryTotal}</td><td style={cell}>{totals.theoryObtained}</td><td style={cell}>{totals.practicalTotal}</td><td style={cell}>{totals.practicalObtained}</td><td style={cell}>{totals.total}</td><td style={cell}>{totals.obtained}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '2mm', padding: '3mm 6mm', borderTop: '1px solid #e8c44a', borderBottom: '1px solid #e8c44a', textAlign: 'center', fontSize: '8pt' }}>
          <div><b>Percentage</b><div style={{ fontSize: '12pt', fontWeight: 'bold' }}>{totals.percentage.toFixed(2)}%</div></div>
          <div><b>Grade</b><div style={{ fontSize: '12pt', fontWeight: 'bold' }}>{totals.grade}</div></div>
          <div><b>Result</b><div style={{ fontSize: '12pt', fontWeight: 'bold', color: totals.result === 'PASS' ? '#16803c' : '#b42318' }}>{totals.result}</div></div>
          <div><b>Obtained</b><div style={{ fontSize: '12pt', fontWeight: 'bold' }}>{totals.obtained}/{totals.total}</div></div>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '12mm 10mm 8mm' }}>
          <div style={{ textAlign: 'center', fontSize: '8pt' }}><div style={{ borderTop: '1px solid #333', width: '45mm', paddingTop: '2mm' }}>Student Signature</div></div>
          <div style={{ textAlign: 'center', fontSize: '8pt' }}><div style={{ fontWeight: 'bold', fontSize: '10pt', marginBottom: '8mm' }}>AUTHORIZED SIGNATORY</div><div style={{ borderTop: '1px solid #333', width: '55mm', paddingTop: '2mm' }}>The Optimistic Academy</div></div>
        </div>
      </div>
    </div>
  )
})

MarksheetDocument.displayName = 'MarksheetDocument'
