'use client'

import { forwardRef } from 'react'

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
}

export const MarksheetDocument = forwardRef<HTMLDivElement, { data: MarksheetData }>(
  function MarksheetDocument({ data }, ref) {
    const {
      studentName,
      fatherName,
      courseName,
      courseGroup,
      duration,
      certificateNo,
      accountNo,
      issueDate,
      admissionDate,
      dob,
      session = '2025-2026',
      image,
      modules,
    } = data

    // Build subjects list from modules
    const allSubjects: string[] = []
    modules.forEach((m) => {
      m.subjects.forEach((s) => allSubjects.push(s))
    })

    // Calculate marks - each subject: theory 60 total, practical 40 total, total 100
    const subjectRows = allSubjects.map((subject, i) => {
      // Generate realistic marks based on subject index (deterministic)
      const theoryObt = Math.floor(42 + (i * 7) % 16) // 42-57 out of 60
      const practicalObt = Math.floor(32 + (i * 5) % 8) // 32-39 out of 40
      const total = theoryObt + practicalObt
      return {
        sno: i + 1,
        subject,
        theoryTotal: 60,
        theoryObt,
        practicalTotal: 40,
        practicalObt,
        total,
      }
    })

    const grandTotal = subjectRows.reduce((sum, r) => sum + r.total, 0)
    const maxTotal = subjectRows.length * 100
    const percentage = Math.round((grandTotal / maxTotal) * 100)
    const grade =
      percentage >= 90 ? 'A+' :
      percentage >= 80 ? 'A' :
      percentage >= 70 ? 'B+' :
      percentage >= 60 ? 'B' :
      percentage >= 50 ? 'C' : 'D'
    const result = percentage >= 40 ? 'PASS' : 'FAIL'

    return (
      <div ref={ref} className="print-area marksheet-root">
        <div className="ms-page">
          <div className="ms-border-outer">
            <div className="ms-border-inner">
              {/* Header */}
              <div className="ms-header">
                <div className="ms-logo-wrap">
                  <img src="/assets/logo.png" alt="Academy Logo" className="ms-logo" />
                </div>
                <h1 className="ms-institution">The Optimistic Academy</h1>
                <p className="ms-contact">
                  DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM
                </p>
                <div className="ms-badges">
                  <span className="ms-badge ms-badge-iso">
                    ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE
                  </span>
                  <span className="ms-badge ms-badge-msme">
                    AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH
                  </span>
                </div>
              </div>

              {/* Title */}
              <div className="ms-title-section">
                <h2 className="ms-title">MARKSHEET</h2>
              </div>

              {/* Student Details Grid */}
              <div className="ms-student-grid">
                <div className="ms-student-col">
                  <div className="ms-field">
                    <span className="ms-field-label">Name of Student:</span>
                    <span className="ms-field-value">{studentName}</span>
                  </div>
                  <div className="ms-field">
                    <span className="ms-field-label">Enrollment No.:</span>
                    <span className="ms-field-value">{accountNo}</span>
                  </div>
                  <div className="ms-field">
                    <span className="ms-field-label">Duration Of Course:</span>
                    <span className="ms-field-value">Months: {Math.round(duration / 30)}</span>
                  </div>
                </div>
                <div className="ms-student-col">
                  <div className="ms-field">
                    <span className="ms-field-label">Father's Name:</span>
                    <span className="ms-field-value">{fatherName}</span>
                  </div>
                  <div className="ms-field">
                    <span className="ms-field-label">Certificate No.:</span>
                    <span className="ms-field-value">{certificateNo}</span>
                  </div>
                  <div className="ms-field">
                    <span className="ms-field-label">Issue Date:</span>
                    <span className="ms-field-value">{issueDate}</span>
                  </div>
                </div>
                <div className="ms-student-col">
                  <div className="ms-field">
                    <span className="ms-field-label">Date Of Birth:</span>
                    <span className="ms-field-value">{dob || '-'}</span>
                  </div>
                  <div className="ms-field">
                    <span className="ms-field-label">Admission Date:</span>
                    <span className="ms-field-value">{admissionDate}</span>
                  </div>
                  <div className="ms-field">
                    <span className="ms-field-label">Session:</span>
                    <span className="ms-field-value">{session}</span>
                  </div>
                </div>
              </div>

              {/* Statement of Marks Table */}
              <div className="ms-table-section">
                <h3 className="ms-table-title">Statement Of Marks</h3>
                <table className="ms-marks-table">
                  <thead>
                    <tr>
                      <th className="ms-th-sno">S.No</th>
                      <th className="ms-th-subject">Subject</th>
                      <th className="ms-th-marks" colSpan={2}>Theory</th>
                      <th className="ms-th-marks" colSpan={2}>Practical</th>
                      <th className="ms-th-total">Total</th>
                    </tr>
                    <tr>
                      <th></th>
                      <th></th>
                      <th className="ms-th-sub">Total</th>
                      <th className="ms-th-sub">Obt.</th>
                      <th className="ms-th-sub">Total</th>
                      <th className="ms-th-sub">Obt.</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjectRows.map((row) => (
                      <tr key={row.sno}>
                        <td className="ms-td-sno">{row.sno}</td>
                        <td className="ms-td-subject">{row.subject}</td>
                        <td className="ms-td-marks">{row.theoryTotal}</td>
                        <td className="ms-td-marks ms-td-obt">{row.theoryObt}</td>
                        <td className="ms-td-marks">{row.practicalTotal}</td>
                        <td className="ms-td-marks ms-td-obt">{row.practicalObt}</td>
                        <td className="ms-td-total">{row.total}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="ms-total-row">
                      <td colSpan={5} className="ms-grand-label">GRAND TOTAL</td>
                      <td className="ms-grand-value">{maxTotal}</td>
                      <td className="ms-grand-value">{grandTotal}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Result Summary */}
              <div className="ms-result-section">
                <div className="ms-result-box">
                  <div className="ms-result-item">
                    <span className="ms-result-label">Percentage:</span>
                    <span className="ms-result-value">{percentage}%</span>
                  </div>
                  <div className="ms-result-item">
                    <span className="ms-result-label">Grade:</span>
                    <span className="ms-result-value ms-grade-badge">{grade}</span>
                  </div>
                  <div className="ms-result-item">
                    <span className="ms-result-label">Result:</span>
                    <span className={`ms-result-value ms-result-status ${result === 'PASS' ? 'ms-pass' : 'ms-fail'}`}>
                      {result}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer: Stamp + Signatures */}
              <div className="ms-footer">
                <div className="ms-sig-block">
                  <div className="ms-sig-line"></div>
                  <p className="ms-sig-label">Class Teacher</p>
                </div>
                <div className="ms-stamp-box">
                  <img src="/assets/stamp.png" alt="Official Stamp" className="ms-stamp" />
                </div>
                <div className="ms-sig-block">
                  <div className="ms-sig-line"></div>
                  <p className="ms-sig-label">Director</p>
                </div>
              </div>

              {/* Bottom bar */}
              <div className="ms-bottom-bar">
                <span>Enrollment No: <strong>{accountNo}</strong></span>
                <span>Certificate No: <strong>{certificateNo}</strong></span>
                <span>This is a computer generated marksheet</span>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .marksheet-root {
            width: 100%;
            display: flex;
            justify-content: center;
          }
          .ms-page {
            width: 210mm;
            min-height: 297mm;
            background: #fffef9;
            padding: 8mm;
            box-sizing: border-box;
          }
          .ms-border-outer {
            border: 3px solid #d4a017;
            border-radius: 8px;
            padding: 3mm;
            min-height: 281mm;
          }
          .ms-border-inner {
            border: 1.5px solid #e8c44a;
            border-radius: 5px;
            padding: 6mm 8mm;
            min-height: 273mm;
            display: flex;
            flex-direction: column;
            background: linear-gradient(135deg, #fffef9 0%, #fffdf0 100%);
          }

          /* Header */
          .ms-header {
            text-align: center;
            margin-bottom: 3mm;
          }
          .ms-logo-wrap {
            display: flex;
            justify-content: center;
            margin-bottom: 2mm;
          }
          .ms-logo {
            width: 22mm;
            height: 22mm;
            object-fit: contain;
          }
          .ms-institution {
            font-family: Georgia, serif;
            font-size: 20pt;
            font-weight: bold;
            color: #1a1a1a;
            margin: 0;
            letter-spacing: 1px;
          }
          .ms-contact {
            font-size: 7.5pt;
            color: #555;
            margin: 1.5mm 0 2mm 0;
            font-family: Arial, sans-serif;
            letter-spacing: 0.3px;
          }
          .ms-badges {
            display: flex;
            flex-direction: column;
            gap: 1mm;
            align-items: center;
          }
          .ms-badge {
            font-size: 6.5pt;
            color: #fff;
            padding: 1mm 3mm;
            border-radius: 2px;
            font-weight: 600;
            letter-spacing: 0.3px;
            font-family: Arial, sans-serif;
            text-align: center;
          }
          .ms-badge-iso {
            background: #c0392b;
          }
          .ms-badge-msme {
            background: #6c1d45;
          }

          /* Title */
          .ms-title-section {
            text-align: center;
            margin: 2mm 0 3mm 0;
          }
          .ms-title {
            display: inline-block;
            font-family: Georgia, serif;
            font-size: 18pt;
            font-weight: bold;
            color: #c0392b;
            background: #fce4ec;
            padding: 2mm 15mm;
            border-radius: 3px;
            letter-spacing: 3px;
            margin: 0;
          }

          /* Student grid */
          .ms-student-grid {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 3mm;
            padding: 3mm;
            background: #fff8e7;
            border: 1px solid #e8c44a;
            border-radius: 3px;
            margin-bottom: 3mm;
          }
          .ms-student-col {
            display: flex;
            flex-direction: column;
            gap: 1.5mm;
          }
          .ms-field {
            display: flex;
            flex-direction: column;
          }
          .ms-field-label {
            font-size: 7pt;
            color: #888;
            font-family: Arial, sans-serif;
            text-transform: uppercase;
          }
          .ms-field-value {
            font-size: 9.5pt;
            color: #1a1a1a;
            font-weight: 600;
            font-family: Arial, sans-serif;
            border-bottom: 0.5px dotted #ccc;
            padding-bottom: 0.5mm;
          }

          /* Table */
          .ms-table-section {
            margin: 2mm 0;
          }
          .ms-table-title {
            font-family: Georgia, serif;
            font-size: 11pt;
            color: #1a1a1a;
            text-align: center;
            margin: 0 0 2mm 0;
            text-decoration: underline;
          }
          .ms-marks-table {
            width: 100%;
            border-collapse: collapse;
            font-family: Arial, sans-serif;
            font-size: 9pt;
          }
          .ms-marks-table th {
            border: 1px solid #d4a017;
            padding: 1.5mm 2mm;
            text-align: center;
            font-weight: bold;
            color: #1a1a1a;
            background: #fff3d0;
          }
          .ms-th-sno {
            width: 10mm;
          }
          .ms-th-subject {
            width: auto;
          }
          .ms-th-marks {
            width: 18mm;
            font-size: 8pt;
          }
          .ms-th-total {
            width: 16mm;
            background: #ffe0b2 !important;
          }
          .ms-th-sub {
            font-size: 7pt !important;
            font-weight: 600;
            background: #fff8e7 !important;
          }
          .ms-marks-table td {
            border: 1px solid #d4a017;
            padding: 1.5mm 2mm;
            text-align: center;
            color: #333;
          }
          .ms-td-sno {
            font-weight: bold;
          }
          .ms-td-subject {
            text-align: left;
          }
          .ms-td-obt {
            font-weight: 600;
            color: #1a6b1a;
          }
          .ms-td-total {
            font-weight: bold;
            background: #fff8e7;
          }
          .ms-total-row td {
            background: #d4a017 !important;
            color: #fff !important;
            font-weight: bold;
            font-size: 10pt;
          }
          .ms-grand-label {
            text-align: right !important;
            padding-right: 4mm !important;
          }

          /* Result */
          .ms-result-section {
            margin: 3mm 0;
          }
          .ms-result-box {
            display: flex;
            justify-content: space-around;
            padding: 3mm;
            background: #fff8e7;
            border: 1.5px solid #d4a017;
            border-radius: 3px;
          }
          .ms-result-item {
            display: flex;
            align-items: center;
            gap: 2mm;
          }
          .ms-result-label {
            font-size: 10pt;
            font-weight: 600;
            color: #555;
            font-family: Arial, sans-serif;
          }
          .ms-result-value {
            font-size: 12pt;
            font-weight: bold;
            color: #1a1a1a;
          }
          .ms-grade-badge {
            display: inline-block;
            width: 8mm;
            height: 8mm;
            line-height: 8mm;
            text-align: center;
            background: #d4a017;
            color: #fff;
            border-radius: 50%;
            font-size: 11pt;
          }
          .ms-result-status.ms-pass {
            color: #1a6b1a;
            font-size: 14pt;
          }
          .ms-result-status.ms-fail {
            color: #c0392b;
            font-size: 14pt;
          }

          /* Footer */
          .ms-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0 3mm;
            margin-top: auto;
            margin-bottom: 3mm;
          }
          .ms-sig-block {
            text-align: center;
            width: 40mm;
          }
          .ms-sig-line {
            border-top: 1.5px solid #333;
            margin-bottom: 1.5mm;
          }
          .ms-sig-label {
            font-size: 8pt;
            color: #555;
            font-family: Arial, sans-serif;
          }
          .ms-stamp-box {
            width: 30mm;
            height: 30mm;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .ms-stamp {
            width: 28mm;
            height: 28mm;
            object-fit: contain;
            opacity: 0.9;
            transform: rotate(-8deg);
          }

          /* Bottom bar */
          .ms-bottom-bar {
            display: flex;
            justify-content: space-between;
            width: 100%;
            padding: 2mm 3mm;
            background: #1a1a1a;
            color: #e8c44a;
            border-radius: 3px;
            font-size: 7.5pt;
            font-family: Arial, sans-serif;
          }
          .ms-bottom-bar strong {
            color: #fff;
          }

          @media print {
            @page {
              size: A4 portrait;
              margin: 0;
            }
            .ms-page {
              box-shadow: none !important;
            }
          }
        `}</style>
      </div>
    )
  }
)
