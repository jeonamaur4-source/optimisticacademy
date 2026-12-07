'use client'

import { forwardRef } from 'react'
import {
  buildModuleMarks,
  calculateMarksheetTotals,
  type ModuleMarks,
} from '@/lib/resultMarks'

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

const SITE_URL = 'https://theoptimisticacademy.in'

const tableCell: React.CSSProperties = {
  border: '1px solid #222',
  padding: '1.4mm 1mm',
  textAlign: 'center',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap',
}

export const MarksheetDocument = forwardRef<
  HTMLDivElement,
  { data: MarksheetData }
>(function MarksheetDocument({ data }, ref) {
  const modules = data.modules || []
  const moduleMarks = data.moduleMarks || buildModuleMarks(modules, data.result)
  const totals = calculateMarksheetTotals(moduleMarks)
  const verifyUrl = `${SITE_URL}/?verify=${encodeURIComponent(
    data.certificateNo
  )}`
  const initials = data.studentName
    .split(' ')
    .map((name) => name[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <>
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            width: 210mm !important;
            height: 297mm !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-area {
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-area * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      <div
        ref={ref}
        className="print-area"
        style={{
          boxSizing: 'border-box',
          width: '210mm',
          height: '297mm',
          padding: '4mm',
          fontFamily: 'Arial, sans-serif',
          backgroundColor: '#fff',
          position: 'relative',
          overflow: 'hidden',
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact',
        }}
      >
        {/* Background Image */}
        <img
          src="/assets/cert-background.png"
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '4mm',
            width: 'calc(100% - 8mm)',
            height: 'calc(100% - 8mm)',
            objectFit: 'fill',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />

        {/* Main Border Box */}
        <div
          style={{
            boxSizing: 'border-box',
            height: '100%',
            border: '2px solid #1a1a1a',
            display: 'flex',
            flexDirection: 'column',
            background: 'rgba(255,255,255,.55)',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(180deg,#e8650f,#d54a08)',
              padding: '3.5mm 6mm 3mm',
              textAlign: 'center',
              color: '#fff',
            }}
          >
            <h1
              style={{
                fontSize: '23pt',
                color: '#ffd700',
                margin: 0,
                letterSpacing: '1px',
              }}
            >
              The Optimistic Academy
            </h1>
            <p style={{ fontSize: '7.5pt', margin: '1.2mm 0 2mm' }}>
              DHANAULA, PUNJAB, 148105 | PHONE: 9217521029 | EMAIL:
              THEOPTIMISTICACADEMY@GMAIL.COM
            </p>
            <span
              style={{
                fontSize: '7pt',
                background: '#6c1d2f',
                padding: '0.8mm 4mm',
                fontWeight: 600,
                display: 'inline-block',
              }}
            >
              ISO 9001:2015 CERTIFIED INSTITUTION
            </span>
          </div>

          {/* MARKSHEET Title */}
          <div
            style={{
              textAlign: 'center',
              padding: '1.8mm',
              borderBottom: '1px solid #e8c44a',
            }}
          >
            <span
              style={{
                fontSize: '15pt',
                fontWeight: 'bold',
                color: '#c0392b',
                letterSpacing: '4px',
              }}
            >
              MARKSHEET
            </span>
          </div>

          {/* QR, Logo, Student Photo */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '2.5mm 6mm',
            }}
          >
            <div style={{ width: '28mm', textAlign: 'center' }}>
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=1&data=${encodeURIComponent(
                  verifyUrl
                )}`}
                alt="QR"
                style={{
                  width: '21mm',
                  height: '21mm',
                  display: 'block',
                  margin: '0 auto',
                }}
              />
              <div
                style={{
                  fontSize: '6.5pt',
                  color: '#555',
                  marginTop: '0.5mm',
                }}
              >
                Scan to Verify
              </div>
            </div>
            <img
              src="/assets/logo.png"
              alt="Logo"
              style={{ width: '23mm', height: '23mm', objectFit: 'contain' }}
            />
            <div
              style={{
                width: '26mm',
                height: '33mm',
                border: '1.5px solid #c0392b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                background: '#f9f9f9',
              }}
            >
              {data.image ? (
                <img
                  src={data.image}
                  alt="Student"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span
                  style={{
                    fontSize: '14pt',
                    fontWeight: 'bold',
                    color: '#ccc',
                  }}
                >
                  {initials}
                </span>
              )}
            </div>
          </div>

          {/* Student Details Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '2.5mm',
              padding: '2.5mm 6mm',
              borderTop: '1px solid #e8c44a',
              borderBottom: '1px solid #e8c44a',
              fontSize: '8.5pt',
              lineHeight: 1.35,
            }}
          >
            <div>
              <b>Name of Student:</b>
              <div style={{ marginBottom: '1mm' }}>{data.studentName}</div>
              <b>Enrollment No.:</b>
              <div style={{ marginBottom: '1mm' }}>{data.accountNo}</div>
              <b>Duration:</b>
              <div>{Math.round(data.duration / 30)} Months</div>
            </div>
            <div>
              <b>Father&apos;s Name:</b>
              <div style={{ marginBottom: '1mm' }}>{data.fatherName}</div>
              <b>Certificate No.:</b>
              <div style={{ marginBottom: '1mm' }}>{data.certificateNo}</div>
              <b>Issue Date:</b>
              <div>{data.issueDate}</div>
            </div>
            <div>
              <b>Date Of Birth:</b>
              <div style={{ marginBottom: '1mm' }}>{data.dob || '-'}</div>
              <b>Admission Date:</b>
              <div style={{ marginBottom: '1mm' }}>{data.admissionDate}</div>
              <b>Session:</b>
              <div>
                {data.session ||
                  `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}
              </div>
            </div>
          </div>

          {/* Center & Course Info */}
          <div
            style={{
              padding: '2mm 6mm',
              textAlign: 'center',
              fontSize: '8.5pt',
              lineHeight: 1.35,
            }}
          >
            <p style={{ margin: 0 }}>
              <strong>Center Name:</strong> The Optimistic Academy
            </p>
            <p style={{ margin: 0 }}>
              <strong>Address:</strong> Near Leaf Store, Bangehar Patti Road,
              Dhanaula, Punjab, 148105
            </p>
            <p style={{ margin: 0 }}>
              <strong>Course Name:</strong> {data.courseName}
            </p>
          </div>

          {/* Statement Of Marks Table */}
          <div style={{ padding: '0 6mm 2mm' }}>
            <h3
              style={{
                fontSize: '10.5pt',
                textAlign: 'center',
                margin: '1mm 0 1.5mm',
                textDecoration: 'underline',
              }}
            >
              Statement Of Marks
            </h3>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '7.8pt',
                tableLayout: 'fixed',
              }}
            >
              <colgroup>
                <col style={{ width: '6%' }} />
                <col style={{ width: '46%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '8%' }} />
              </colgroup>
              <thead>
                <tr style={{ background: '#f5efe0' }}>
                  <th rowSpan={2} style={tableCell}>
                    S.No
                  </th>
                  <th
                    rowSpan={2}
                    style={{
                      ...tableCell,
                      textAlign: 'left',
                      paddingLeft: '2mm',
                    }}
                  >
                    Module (Subjects)
                  </th>
                  <th style={tableCell} colSpan={2}>
                    Theory
                  </th>
                  <th style={tableCell} colSpan={2}>
                    Practical
                  </th>
                  <th style={tableCell} colSpan={2}>
                    Total
                  </th>
                </tr>
                <tr style={{ background: '#faf6eb', fontSize: '7.2pt' }}>
                  <th style={tableCell}>Max</th>
                  <th style={tableCell}>Obt.</th>
                  <th style={tableCell}>Max</th>
                  <th style={tableCell}>Obt.</th>
                  <th style={tableCell}>Max</th>
                  <th style={tableCell}>Obt.</th>
                </tr>
              </thead>
              <tbody>
                {modules.map((module, index) => {
                  const mark = moduleMarks[module.name] || {
                    theoryTotal: 0,
                    theoryObtained: 0,
                    practicalTotal: 0,
                    practicalObtained: 0,
                  }
                  const subjectLabel =
                    module.subjects.length > 0
                      ? ` (${module.subjects.join(', ')})`
                      : ''
                  return (
                    <tr key={module.name}>
                      <td style={tableCell}>{index + 1}</td>
                      <td
                        style={{
                          ...tableCell,
                          textAlign: 'left',
                          paddingLeft: '2mm',
                          whiteSpace: 'normal',
                          wordBreak: 'break-word',
                          lineHeight: 1.25,
                        }}
                      >
                        <b>{module.name}</b> {subjectLabel}
                      </td>
                      <td style={tableCell}>{mark.theoryTotal}</td>
                      <td style={{ ...tableCell, fontWeight: 'bold' }}>
                        {mark.theoryObtained}
                      </td>
                      <td style={tableCell}>{mark.practicalTotal}</td>
                      <td style={{ ...tableCell, fontWeight: 'bold' }}>
                        {mark.practicalObtained}
                      </td>
                      <td style={tableCell}>
                        {mark.theoryTotal + mark.practicalTotal}
                      </td>
                      <td style={{ ...tableCell, fontWeight: 'bold' }}>
                        {mark.theoryObtained + mark.practicalObtained}
                      </td>
                    </tr>
                  )
                })}
                <tr style={{ fontWeight: 'bold', background: '#fff2dc' }}>
                  <td
                    style={{
                      ...tableCell,
                      textAlign: 'right',
                      paddingRight: '3mm',
                    }}
                    colSpan={2}
                  >
                    GRAND TOTAL
                  </td>
                  <td style={tableCell}>{totals.theoryTotal}</td>
                  <td style={tableCell}>{totals.theoryObtained}</td>
                  <td style={tableCell}>{totals.practicalTotal}</td>
                  <td style={tableCell}>{totals.practicalObtained}</td>
                  <td style={tableCell}>{totals.total}</td>
                  <td style={tableCell}>{totals.obtained}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Summary Strip (Percentage / Grade / Result / Obtained) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              padding: '2.5mm 6mm',
              borderTop: '1px solid #e8c44a',
              borderBottom:
borderBottom: '1px solid #e8c44a',
              textAlign: 'center',
              fontSize: '8pt',
              background: 'rgba(255,255,255,0.7)',
            }}
          >
            <div>
              Percentage
              <strong
                style={{
                  display: 'block',
                  fontSize: '12pt',
                  whiteSpace: 'nowrap',
                }}
              >
                {totals.percentage.toFixed(2)}%
              </strong>
            </div>
            <div>
              Grade
              <strong
                style={{
                  display: 'block',
                  fontSize: '12pt',
                  whiteSpace: 'nowrap',
                }}
              >
                {totals.grade}
              </strong>
            </div>
            <div>
              Result
              <strong
                style={{
                  display: 'block',
                  fontSize: '12pt',
                  whiteSpace: 'nowrap',
                  color: totals.result === 'PASS' ? '#16803c' : '#b42318',
                }}
              >
                {totals.result}
              </strong>
            </div>
            <div>
              Obtained
              <strong
                style={{
                  display: 'block',
                  fontSize: '12pt',
                  whiteSpace: 'nowrap',
                }}
              >
                {totals.obtained}/{totals.total}
              </strong>
            </div>
          </div>

          {/* Stamp & Signature Footer */}
          <div
            style={{
              marginTop: 'auto',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              padding: '3mm 12mm 4mm',
              fontSize: '8pt',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '48mm',
              }}
            >
              <img
                src="/assets/stamp.png"
                alt="Center Stamp"
                style={{
                  width: '26mm',
                  height: '26mm',
                  objectFit: 'contain',
                  marginBottom: '1mm',
                }}
              />
              <span style={{ color: '#333', fontWeight: 600 }}>
                Center Stamp
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '55mm',
              }}
            >
              <div
                style={{
                  height: '20mm',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  paddingBottom: '1.5mm',
                  fontWeight: 'bold',
                  fontSize: '9.5pt',
                  color: '#1a1a1a',
                }}
              >
                AUTHORIZED SIGNATORY
              </div>
              <div
                style={{
                  borderTop: '1px solid #333',
                  width: '100%',
                  paddingTop: '1.5mm',
                  textAlign: 'center',
                  fontWeight: 600,
                  color: '#333',
                }}
              >
                The Optimistic Academy
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
})

MarksheetDocument.displayName = 'MarksheetDocument'
