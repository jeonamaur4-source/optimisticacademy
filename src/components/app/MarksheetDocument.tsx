'use client'

import { forwardRef } from 'react'

type SubjectMark = {
  name: string
  moduleName?: string
  theoryTotal?: number
  theoryObtained?: number
  practicalTotal?: number
  practicalObtained?: number
  totalObtained?: number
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
  modules?: { name: string; subjects: string[] }[]
  subjectMarks?: SubjectMark[]
}

export const MarksheetDocument = forwardRef<HTMLDivElement, { data: MarksheetData }>(
  function MarksheetDocument({ data }, ref) {
    const {
      studentName, fatherName, courseName, courseGroup, duration,
      certificateNo, accountNo, issueDate, admissionDate, dob, session = '2025-2026', image, modules, subjectMarks,
    } = data

    // Build subject rows - PRIORITY: actual marks > module subjects > fallback
    const subjectRows: { 
      sno: number; 
      subject: string; 
      theoryObt: number; 
      theoryTotal: number;
      practicalObt: number; 
      practicalTotal: number;
      total: number 
    }[] = []

    if (subjectMarks && subjectMarks.length > 0) {
      // ✅ PRIORITY 1: Use actual exam marks from database
      subjectMarks.forEach((mark, i) => {
        const theoryObt = mark.theoryObtained ?? 0
        const theoryTotal = mark.theoryTotal ?? 60
        const practicalObt = mark.practicalObtained ?? 0
        const practicalTotal = mark.practicalTotal ?? 40
        const total = mark.totalObtained ?? (theoryObt + practicalObt)
        
        // Format: "Subject Name (Module Name)" or just "Subject Name"
        const displayName = mark.moduleName 
          ? `${mark.name} (${mark.moduleName})` 
          : mark.name
        
        subjectRows.push({
          sno: i + 1,
          subject: displayName,
          theoryObt,
          theoryTotal,
          practicalObt,
          practicalTotal,
          total,
        })
      })
    } else if (modules && modules.length > 0) {
      // ✅ PRIORITY 2: Show ALL module subjects with module name in brackets (no marks yet)
      let sno = 1
      modules.forEach((mod) => {
        if (mod.subjects && mod.subjects.length > 0) {
          mod.subjects.forEach((sub) => {
            // Format: "Subject Name (Module Name)"
            const displayName = `${sub} (${mod.name})`
            subjectRows.push({
              sno: sno++,
              subject: displayName,
              theoryObt: 0,
              theoryTotal: 60,
              practicalObt: 0,
              practicalTotal: 40,
              total: 0,
            })
          })
        }
      })
      
      // If still no subjects from modules, add course name as fallback
      if (subjectRows.length === 0) {
        subjectRows.push({
          sno: 1,
          subject: `${courseName} - Final Examination`,
          theoryObt: 0,
          theoryTotal: 60,
          practicalObt: 0,
          practicalTotal: 40,
          total: 0,
        })
      }
    } else {
      // ✅ FALLBACK: Just show course name
      subjectRows.push({
        sno: 1,
        subject: `${courseName} - Final Examination`,
        theoryObt: 0,
        theoryTotal: 60,
        practicalObt: 0,
        practicalTotal: 40,
        total: 0,
      })
    }

    const grandTotal = subjectRows.reduce((sum, r) => sum + r.total, 0)
    const maxTotal = subjectRows.reduce((sum, r) => sum + r.theoryTotal + r.practicalTotal, 0) || 100
    const percentage = maxTotal > 0 ? Math.round((grandTotal / maxTotal) * 100) : 0
    const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : 'D'
    const result = percentage >= 40 ? 'PASS' : 'FAIL'
    const initials = studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

    return (
      <div ref={ref} className="print-area" style={{ padding: '4mm', fontFamily: 'Arial, sans-serif', backgroundImage: 'url(/assets/cert-background.png)', backgroundSize: '100% 100%', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', width: '210mm', height: '297mm', overflow: 'hidden' }}>
        <div style={{ border: '2px solid #1a1a1a', height: '289mm', display: 'flex', flexDirection: 'column', background: 'transparent', position: 'relative', zIndex: 1 }}>

          {/* Orange Header */}
          <div style={{ background: 'linear-gradient(180deg, #e8650f, #d54a08)', padding: '4mm 6mm 3mm', textAlign: 'center', color: '#fff' }}>
            <h1 style={{ fontSize: '24pt', fontWeight: 'bold', color: '#ffd700', margin: 0, letterSpacing: '1px' }}>The Optimistic Academy</h1>
            <p style={{ fontSize: '8pt', color: '#fff', margin: '1.5mm 0 2mm' }}>
              DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1mm', alignItems: 'center' }}>
              <span style={{ fontSize: '7pt', color: '#fff', background: '#c0392b', padding: '1mm 4mm', fontWeight: 600 }}>ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span>
              <span style={{ fontSize: '7pt', color: '#fff', background: '#6c1d2f', padding: '1mm 4mm', fontWeight: 600 }}>AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span>
            </div>
          </div>

          {/* Marksheet Title */}
          <div style={{ background: 'transparent', textAlign: 'center', padding: '2mm', borderBottom: '1px solid #e8c44a' }}>
            <span style={{ fontSize: '16pt', fontWeight: 'bold', color: '#c0392b', letterSpacing: '4px', padding: '0 8mm' }}>MARKSHEET</span>
          </div>

          {/* QR / Logo / Photo */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3mm 6mm', background: 'transparent' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28mm' }}>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(accountNo)}`} alt="QR" style={{ width: '22mm', height: '22mm' }} />
              <p style={{ fontSize: '6.5pt', color: '#555', marginTop: '1mm' }}>Scan to Verify</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img src="/assets/logo.png" alt="Logo" style={{ width: '24mm', height: '24mm', objectFit: 'contain' }} />
              <p style={{ fontSize: '6pt', color: '#888', marginTop: '1mm' }}>The Optimistic Academy</p>
            </div>
            <div style={{ width: '28mm', height: '35mm', border: '1.5px solid #c0392b', borderRadius: '2px', overflow: 'hidden', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {image ? <img src={image} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: '14pt', fontWeight: 'bold', color: '#ccc' }}>{initials}</span>}
            </div>
          </div>

          {/* Student Details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '3mm', padding: '3mm 6mm', background: 'transparent', borderTop: '1px solid #e8c44a', borderBottom: '1px solid #e8c44a' }}>
            <div>
              <div style={{ marginBottom: '1.5mm' }}>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Name of Student:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{studentName}</span>
              </div>
              <div style={{ marginBottom: '1.5mm' }}>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Enrollment No.:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{accountNo}</span>
              </div>
              <div>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Duration Of Course:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>Months: {Math.round(duration / 30)}</span>
              </div>
            </div>
            <div>
              <div style={{ marginBottom: '1.5mm' }}>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Father&apos;s Name:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{fatherName}</span>
              </div>
              <div style={{ marginBottom: '1.5mm' }}>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Certificate No.:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{certificateNo}</span>
              </div>
              <div>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Issue Date:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{issueDate}</span>
              </div>
            </div>
            <div>
              <div style={{ marginBottom: '1.5mm' }}>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Date Of Birth:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{dob || '-'}</span>
              </div>
              <div style={{ marginBottom: '1.5mm' }}>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Admission Date:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{admissionDate}</span>
              </div>
              <div>
                <span style={{ fontSize: '7.5pt', color: '#555', fontWeight: 'bold', display: 'block' }}>Session:</span>
                <span style={{ fontSize: '9.5pt', color: '#1a1a1a', fontWeight: 600, paddingBottom: '0.5mm', display: 'block' }}>{session}</span>
              </div>
            </div>
          </div>

          {/* Center Details */}
          <div style={{ padding: '2mm 6mm', textAlign: 'center', fontSize: '9pt', color: '#1a1a1a' }}>
            <p><strong>Center Name :</strong> The Optimistic Academy</p>
            <p><strong>Address :</strong> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p>
            <p><strong>Course Name:</strong> {courseName}</p>
          </div>

          {/* Marks Table - Shows ALL subjects with Module names in brackets */}
          <div style={{ padding: '0 6mm 3mm' }}>
            <h3 style={{ fontSize: '11pt', fontWeight: 'bold', color: '#1a1a1a', textAlign: 'center', margin: '1mm 0 2mm', textDecoration: 'underline' }}>Statement Of Marks</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8.5pt' }}>
              <thead>
                <tr>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', background: 'transparent' }}>S.No</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', background: 'transparent' }}>Subject (Module)</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', background: 'transparent', fontSize: '7pt' }} colSpan={2}>Theory</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', background: 'transparent', fontSize: '7pt' }} colSpan={2}>Practical</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', background: 'transparent' }}>Total</th>
                </tr>
                <tr>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1mm' }}></th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1mm' }}></th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1mm', fontSize: '7pt', background: 'transparent' }}>Total</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1mm', fontSize: '7pt', background: 'transparent' }}>Obt.</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1mm', fontSize: '7pt', background: 'transparent' }}>Total</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1mm', fontSize: '7pt', background: 'transparent' }}>Obt.</th>
                  <th style={{ border: '1px solid #1a1a1a', padding: '1mm' }}></th>
                </tr>
              </thead>
              <tbody>
                {subjectRows.length > 0 ? subjectRows.map((r) => (
                  <tr key={r.sno}>
                    <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center', fontWeight: 'bold' }}>{r.sno}</td>
                    <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'left', fontSize: '8pt' }}>{r.subject}</td>
                    <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center' }}>{r.theoryTotal}</td>
                    <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center', fontWeight: 600, color: '#1a6b1a' }}>{r.theoryObt || '-'}</td>
                    <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center' }}>{r.practicalTotal}</td>
                    <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center', fontWeight: 600, color: '#1a6b1a' }}>{r.practicalObt || '-'}</td>
                    <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center', fontWeight: 'bold', background: 'transparent' }}>{r.total || '-'}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={7} style={{ border: '1px solid #1a1a1a', padding: '4mm', textAlign: 'center', color: '#999' }}>No subjects defined for this course</td></tr>
                )}
              </tbody>
              <tfoot>
                <tr style={{ background: '#d4a017', color: '#fff' }}>
                  <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'right', fontWeight: 'bold', fontSize: '10pt' }} colSpan={5}>GRAND TOTAL</td>
                  <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center', fontWeight: 'bold', fontSize: '10pt' }}>{maxTotal}</td>
                  <td style={{ border: '1px solid #1a1a1a', padding: '1.5mm 2mm', textAlign: 'center', fontWeight: 'bold', fontSize: '10pt' }}>{grandTotal || '-'}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Result */}
          <div style={{ padding: '0 6mm 2mm' }}>
            <div style={{ display: 'flex', justifyContent: 'space-around', padding: '3mm', background: 'transparent', border: '1.5px solid #d4a017', borderRadius: '2px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2mm' }}>
                <span style={{ fontSize: '10pt', fontWeight: 600, color: '#555' }}>Percentage:</span>
                <span style={{ fontSize: '12pt', fontWeight: 'bold', color: '#1a1a1a' }}>{grandTotal > 0 ? `${percentage}%` : '-'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2mm' }}>
                <span style={{ fontSize: '10pt', fontWeight: 600, color: '#555' }}>Grade:</span>
                <span style={{ display: 'inline-block', width: '8mm', height: '8mm', lineHeight: '8mm', textAlign: 'center', background: '#d4a017', color: '#fff', borderRadius: '50%', fontSize: '11pt', fontWeight: 'bold' }}>{grandTotal > 0 ? grade : '-'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2mm' }}>
                <span style={{ fontSize: '10pt', fontWeight: 600, color: '#555' }}>Result:</span>
                <span style={{ fontSize: '14pt', fontWeight: 'bold', color: grandTotal > 0 ? (result === 'PASS' ? '#1a6b1a' : '#c0392b') : '#999' }}>{grandTotal > 0 ? result : '-'}</span>
              </div>
            </div>
          </div>

          {/* Stamp LEFT + Signature RIGHT */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '4mm 15mm 3mm', marginTop: 'auto' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '55mm' }}>
              <p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm', fontWeight: 600 }}>Center Stamp</p>
              <img src="/assets/stamp.png" alt="Stamp" style={{ width: '30mm', height: '30mm', objectFit: 'contain' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '55mm' }}>
              <p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm', fontWeight: 600 }}>Center Signature</p>
              <div style={{ width: '32mm', height: '18mm' }}></div>
              <div style={{ borderTop: '1px solid #333', marginTop: '8mm', paddingTop: '1mm', fontSize: '8pt', color: '#555', width: '40mm', textAlign: 'center' }}>Authorised Signatory</div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-around', background: '#1a1a1a', color: '#fff', padding: '2.5mm 6mm' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#ffd700', fontSize: '6.5pt', textTransform: 'uppercase' }}>Enrollment No.</div>
              <div style={{ color: '#fff', fontWeight: 'bold', fontFamily: "'Courier New', monospace", fontSize: '9pt' }}>{accountNo}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#ffd700', fontSize: '6.5pt', textTransform: 'uppercase' }}>Certificate No.</div>
              <div style={{ color: '#fff', fontWeight: 'bold', fontFamily: "'Courier New', monospace", fontSize: '9pt' }}>{certificateNo}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#ffd700', fontSize: '6.5pt', textTransform: 'uppercase' }}>Issue Date</div>
              <div style={{ color: '#fff', fontWeight: 'bold', fontFamily: "'Courier New', monospace", fontSize: '9pt' }}>{issueDate}</div>
            </div>
          </div>

        </div>
      </div>
    )
  }
)
