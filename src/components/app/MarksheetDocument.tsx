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

const tableCell: React.CSSProperties = {
  border: '1px solid #222',
  padding: '1.6mm 1.5mm',
  textAlign: 'center',
  verticalAlign: 'middle',
}

export const MarksheetDocument = forwardRef<HTMLDivElement, { data: MarksheetData }>(
  function MarksheetDocument({ data }, ref) {
    const modules = data.modules || []
    const moduleMarks = data.moduleMarks || buildModuleMarks(modules, data.result)
    const totals = calculateMarksheetTotals(moduleMarks)
    const initials = data.studentName.split(' ').map((name) => name[0]).join('').slice(0, 2).toUpperCase()

    return (
      <div ref={ref} className="print-area" style={{
        width: '210mm',
        height: '297mm',
        padding: '4mm',
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#fff',
        position: 'relative',
        overflow: 'hidden',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}>
        <img
          src="/assets/cert-background.png"
          alt=""
          aria-hidden="true"
          style={{ position: 'absolute', inset: '4mm', width: 'calc(100% - 8mm)', height: 'calc(100% - 8mm)', objectFit: 'fill', zIndex: 0, pointerEvents: 'none' }}
        />
        <div style={{
          height: '289mm',
          border: '2px solid #1a1a1a',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(255,255,255,.55)',
          position: 'relative',
          zIndex: 1,
        }}>
          <div style={{ background: 'linear-gradient(180deg,#e8650f,#d54a08)', padding: '4mm 6mm 3mm', textAlign: 'center', color: '#fff' }}>
            <h1 style={{ fontSize: '24pt', color: '#ffd700', margin: 0 }}>The Optimistic Academy</h1>
            <p style={{ fontSize: '8pt', margin: '1.5mm 0 2mm' }}>DHANAULA, PUNJAB, 148105 | PHONE: 9217521029 | EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
            <span style={{ fontSize: '7pt', background: '#6c1d2f', padding: '1mm 4mm', fontWeight: 600 }}>ISO 9001:2015 CERTIFIED INSTITUTION</span>
          </div>

          <div style={{ textAlign: 'center', padding: '2mm', borderBottom: '1px solid #e8c44a' }}>
            <span style={{ fontSize: '16pt', fontWeight: 'bold', color: '#c0392b', letterSpacing: '4px' }}>MARKSHEET</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3mm 6mm' }}>
            <div style={{ width: '28mm', textAlign: 'center' }}>
              <img src={`/api/qr?size=120&data=${encodeURIComponent(`/?verify=${encodeURIComponent(data.certificateNo)}`)}`} alt="QR" style={{ width: '22mm', height: '22mm' }} />
              <div style={{ fontSize: '6.5pt', color: '#555' }}>Scan to Verify</div>
            </div>
            <img src="/assets/logo.png" alt="Logo" style={{ width: '24mm', height: '24mm', objectFit: 'contain' }} />
            <div style={{ width: '28mm', height: '35mm', border: '1.5px solid #c0392b', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {data.image
                ? <img src={data.image} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <span style={{ fontSize: '14pt', fontWeight: 'bold', color: '#ccc' }}>{initials}</span>}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '3mm', padding: '3mm 6mm', borderTop: '1px solid #e8c44a', borderBottom: '1px solid #e8c44a', fontSize: '9pt' }}>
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
                  <th style={tableCell}>S.No</th>
                  <th style={{ ...tableCell, textAlign: 'left' }}>Module (Subjects)</th>
                  <th style={tableCell} colSpan={2}>Theory</th>
                  <th style={tableCell} colSpan={2}>Practical</th>
                  <th style={tableCell} colSpan={2}>Total</th>
                </tr>
                <tr>
                  <th style={tableCell}></th>
                  <th style={tableCell}></th>
                  <th style={tableCell}>Max</th><th style={tableCell}>Obt.</th>
                  <th style={tableCell}>Max</th><th style={tableCell}>Obt.</th>
                  <th style={tableCell}>Max</th><th style={tableCell}>Obt.</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((module, index) => {
                  const mark = moduleMarks[module.name] || { theoryTotal: 0, theoryObtained: 0, practicalTotal: 0, practicalObtained: 0 }
                  const subjectLabel = module.subjects.length > 0 ? ` (${module.subjects.join(', ')})` : ''
                  return (
                    <tr key={module.name}>
                      <td style={tableCell}>{index + 1}</td>
                      <td style={{ ...tableCell, textAlign: 'left' }}><b>{module.name}</b>{subjectLabel}</td>
                      <td style={tableCell}>{mark.theoryTotal}</td>
                      <td style={tableCell}>{mark.theoryObtained}</td>
                      <td style={tableCell}>{mark.practicalTotal}</td>
                      <td style={tableCell}>{mark.practicalObtained}</td>
                      <td style={tableCell}>{mark.theoryTotal + mark.practicalTotal}</td>
                      <td style={tableCell}>{mark.theoryObtained + mark.practicalObtained}</td>
                    </tr>
                  )
                })}
                <tr style={{ fontWeight: 'bold', background: '#fff2dc' }}>
                  <td style={tableCell} colSpan={2}>GRAND TOTAL</td>
                  <td style={tableCell}>{totals.theoryTotal}</td><td style={tableCell}>{totals.theoryObtained}</td>
                  <td style={tableCell}>{totals.practicalTotal}</td><td style={tableCell}>{totals.practicalObtained}</td>
                  <td style={tableCell}>{totals.total}</td><td style={tableCell}>{totals.obtained}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', padding: '3mm 6mm', borderTop: '1px solid #e8c44a', borderBottom: '1px solid #e8c44a', textAlign: 'center', fontSize: '8pt' }}>
            <div>Percentage<strong style={{ display: 'block', fontSize: '12pt' }}>{totals.percentage.toFixed(2)}%</strong></div>
            <div>Grade<strong style={{ display: 'block', fontSize: '12pt' }}>{totals.grade}</strong></div>
            <div>Result<strong style={{ display: 'block', fontSize: '12pt', color: totals.result === 'PASS' ? '#16803c' : '#b42318' }}>{totals.result}</strong></div>
            <div>Obtained<strong style={{ display: 'block', fontSize: '12pt' }}>{totals.obtained}/{totals.total}</strong></div>
          </div>

          <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '4mm 10mm 3mm', fontSize: '8pt' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '45mm' }}>
              <span style={{ marginBottom: '1mm', color: '#555' }}>Center Stamp</span>
              <img src="/assets/stamp.png" alt="Center Stamp" style={{ width: '28mm', height: '28mm', objectFit: 'contain' }} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 'bold', fontSize: '10pt', marginBottom: '8mm' }}>AUTHORIZED SIGNATORY</div>
              <div style={{ borderTop: '1px solid #333', width: '55mm', paddingTop: '2mm' }}>The Optimistic Academy</div>
            </div>
          </div>
        </div>
      </div>
    )
  }
)

MarksheetDocument.displayName = 'MarksheetDocument'
