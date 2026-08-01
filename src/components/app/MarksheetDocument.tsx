'use client'

import { forwardRef } from 'react'
import { buildModuleMarks } from '@/lib/resultMarks'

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
  moduleMarks?: any
  result?: any
}

export const MarksheetDocument = forwardRef<HTMLDivElement, { data: MarksheetData }>(
  function MarksheetDocument({ data }, ref) {
    const {
      studentName, fatherName, courseName, courseGroup, duration,
      certificateNo, accountNo, issueDate, admissionDate, dob, session = '2025-2026', image, modules, subjectMarks,
    } = data

    // Build proper subject rows with REAL marks from database (always module-wise)
    const subjectRows: { 
      sno: number; 
      subject: string; 
      theoryTotal: number;
      theoryObt: number | string;
      practicalTotal: number;
      practicalObt: number | string;
      total: number | string;
    }[] = []

    const finalSubjectMarks = buildModuleMarks(modules, subjectMarks || data.moduleMarks || data.result)

    if (finalSubjectMarks && finalSubjectMarks.length > 0) {
      console.log('[MARKSHEET] Using finalSubjectMarks:', finalSubjectMarks)
      
      finalSubjectMarks.forEach((mark, i) => {
        const theoryObt = mark.theoryObtained ?? 0
        const theoryTotal = mark.theoryTotal ?? 60
        const practicalObt = mark.practicalObtained ?? 0
        const practicalTotal = mark.practicalTotal ?? 40
        const total = mark.totalObtained ?? (theoryObt + practicalObt)
        
        const hasMarks = mark.theoryObtained !== undefined || mark.practicalObtained !== undefined;
        const displayName = mark.name
        
        subjectRows.push({
          sno: i + 1,
          subject: displayName,
          theoryTotal: theoryTotal || 60,
          theoryObt: hasMarks ? Math.round(theoryObt) : '-',
          practicalTotal: practicalTotal || 40,
          practicalObt: hasMarks ? Math.round(practicalObt) : '-',
          total: hasMarks ? Math.round(total) : '-',
        })
      })
    }
    // PRIORITY 2: Use module structure (from course)
    else if (modules && modules.length > 0) {
      console.log('[MARKSHEET] Using modules:', modules)
      
      let sno = 1
      modules.forEach((mod) => {
        if (mod.subjects && mod.subjects.length > 0) {
          mod.subjects.forEach((sub) => {
            // Format: "Subject (Module)"
            const displayName = typeof sub === 'string' ? `${sub} (${mod.name})` : sub
            subjectRows.push({
              sno: sno++,
              subject: displayName,
              theoryTotal: 60,
              theoryObt: '-',
              practicalTotal: 40,
              practicalObt: '-',
              total: '-',
            })
          })
        }
      })
      
      // Fallback if no subjects in modules
      if (subjectRows.length === 0) {
        subjectRows.push({
          sno: 1,
          subject: `${courseName} - Final Examination`,
          theoryTotal: 100,
          theoryObt: '-',
          practicalTotal: 0,
          practicalObt: '-',
          total: '-',
        })
      }
    }
    // PRIORITY 3: Final fallback
    else {
      console.log('[MARKSHEET] Using fallback')
      subjectRows.push({
        sno: 1,
        subject: `${courseName} - Final Examination`,
        theoryTotal: 100,
        theoryObt: '-',
        practicalTotal: 0,
        practicalObt: '-',
        total: '-',
      })
    }

    // Calculate totals
    const theoryTotalMax = subjectRows.reduce((sum, r) => sum + r.theoryTotal, 0)
    const theoryObtainedTotal = subjectRows.reduce((sum, r) => sum + (typeof r.theoryObt === 'number' ? r.theoryObt : 0), 0)
    const practicalTotalMax = subjectRows.reduce((sum, r) => sum + r.practicalTotal, 0)
    const practicalObtainedTotal = subjectRows.reduce((sum, r) => sum + (typeof r.practicalObt === 'number' ? r.practicalObt : 0), 0)
    const maxTotal = theoryTotalMax + practicalTotalMax
    const grandTotal = subjectRows.reduce((sum, r) => sum + (typeof r.total === 'number' ? r.total : 0), 0)

    const percentage = maxTotal > 0 && grandTotal > 0 ? Math.round((grandTotal / maxTotal) * 100) : 0
    const grade = grandTotal > 0 ? (
      percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : 'D'
    ) : '-'
    const result = grandTotal > 0 ? (percentage >= 40 ? 'PASS' : 'FAIL') : '-'
    const initials = studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const verifyUrl = `${origin}/verify?accountNo=${accountNo}`

    console.log('[MARKSHEET] Calculated:', { grandTotal, maxTotal, percentage, grade, result })

    return (
      <div ref={ref} className="print-area" style={{ 
        padding: '4mm', 
        fontFamily: 'Arial, sans-serif', 
        backgroundImage: 'url(/assets/cert-background.png)', 
        backgroundSize: '100% 100%', 
        backgroundRepeat: 'no-repeat', 
        backgroundPosition: 'center', 
        width: '210mm', 
        height: '297mm', 
        overflow: 'hidden' 
      }}>
        <div style={{ 
          border: '2px solid #1a1a1a', 
          height: '289mm', 
          display: 'flex', 
          flexDirection: 'column', 
          background: 'transparent', 
          position: 'relative', 
          zIndex: 1 
        }}>

          {/* Orange Header */}
          <div style={{ 
            background: 'linear-gradient(180deg, #e8650f, #d54a08)', 
            padding: '4mm 6mm 3mm', 
            textAlign: 'center', 
            color: '#fff' 
          }}>
            <h1 style={{ 
              fontSize: '22pt', 
              fontWeight: 'bold', 
              color: '#ffd700', 
              margin: 0, 
              letterSpacing: '2px' 
            }}>The Optimistic Academy</h1>
            <p style={{ fontSize: '7pt', color: '#fff', margin: '1mm 0 2mm' }}>
              DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1mm', alignItems: 'center' }}>
              <span style={{ fontSize: '6.5pt', color: '#fff', background: '#c0392b', padding: '1mm 4mm', fontWeight: 600 }}>
                ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE
              </span>
              <span style={{ fontSize: '6.5pt', color: '#fff', background: '#6c1d2f', padding: '1mm 4mm', fontWeight: 600 }}>
                AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH
              </span>
            </div>
          </div>

          {/* MARKSHEET Title */}
          <div style={{ 
            background: 'transparent', 
            textAlign: 'center', 
            padding: '2.5mm', 
            borderBottom: '1px solid #c0392b' 
          }}>
            <span style={{ 
              fontSize: '18pt', 
              fontWeight: 'bold', 
              color: '#8B0000', 
              letterSpacing: '6px' 
            }}>MARKSHEET</span>
          </div>

          {/* QR / Logo / Photo Row */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            padding: '3mm 6mm', 
            background: 'transparent' 
          }}>
            {/* QR Code - Links to verification page */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28mm' }}>
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(verifyUrl)}`}
                alt="QR" 
                style={{ width: '24mm', height: '24mm', border: '1px solid #ccc' }} 
              />
              <p style={{ fontSize: '6pt', color: '#666', marginTop: '1mm' }}>Scan to Verify</p>
            </div>
            
            {/* Logo */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img
                src="/assets/logo-final.png"
                alt="Logo"
                style={{ width: '28mm', height: '28mm', objectFit: 'contain' }}
              />
              <p style={{ fontSize: '6pt', color: '#888', marginTop: '1.5mm' }}>The Optimistic Academy</p>
            </div>
            
            {/* Student Photo */}
            <div style={{ 
              width: '30mm', 
              height: '38mm', 
              border: '2px solid #8B0000', 
              overflow: 'hidden', 
              background: '#f5f5f5', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center' 
            }}>
              {image ? (
                <img src={image} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '16pt', fontWeight: 'bold', color: '#ccc' }}>{initials}</span>
              )}
            </div>
          </div>

          {/* Student Details */}
          <div style={{ 
            padding: '2mm 6mm', 
            fontSize: '8pt',
            background: 'transparent'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2mm 4mm' }}>
              {/* Row 1 */}
              <div>
                <span style={{ color: '#555' }}>Name of Student:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{studentName}</span>
              </div>
              <div>
                <span style={{ color: '#555' }}>Father's Name:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{fatherName}</span>
              </div>
              <div>
                <span style={{ color: '#555' }}>Date Of Birth:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{dob || '-'}</span>
              </div>
              
              {/* Row 2 */}
              <div>
                <span style={{ color: '#555' }}>Enrollment No.:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{accountNo}</span>
              </div>
              <div>
                <span style={{ color: '#555' }}>Certificate No.:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{certificateNo}</span>
              </div>
              <div>
                <span style={{ color: '#555' }}>Admission Date:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{admissionDate}</span>
              </div>
              
              {/* Row 3 */}
              <div>
                <span style={{ color: '#555' }}>Duration Of Course:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>Months: {Math.round(duration / 30)}</span>
              </div>
              <div>
                <span style={{ color: '#555' }}>Issue Date:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{issueDate}</span>
              </div>
              <div>
                <span style={{ color: '#555' }}>Session:</span><br/>
                <span style={{ fontWeight: 'bold', color: '#000', fontSize: '9pt' }}>{session}</span>
              </div>
            </div>
          </div>

          {/* Center Details */}
          <div style={{ 
            padding: '2mm 6mm', 
            textAlign: 'center', 
            fontSize: '8pt', 
            color: '#333',
            borderTop: '1px solid #ddd',
            paddingTop: '2mm'
          }}>
            <p><strong>Center Name :</strong> The Optimistic Academy</p>
            <p><strong>Address :</strong> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p>
            <p><strong>Course Name:</strong> {courseName}</p>
          </div>

          {/* Statement Of Marks Table */}
          <div style={{ padding: '0 6mm 2mm', flex: 1 }}>
            <h3 style={{ 
              fontSize: '11pt', 
              fontWeight: 'bold', 
              textAlign: 'center', 
              margin: '1mm 0 2mm',
              textDecoration: 'underline'
            }}>Statement Of Marks</h3>
            
            <table style={{ 
              width: '100%', 
              borderCollapse: 'collapse', 
              fontSize: '8pt',
              border: '2px solid #333'
            }}>
              <thead>
                <tr style={{ background: '#f0f0f0' }}>
                  <th style={{ border: '1px solid #333', padding: '2mm', fontWeight: 'bold' }}>S.No</th>
                  <th style={{ border: '1px solid #333', padding: '2mm', fontWeight: 'bold', textAlign: 'left' }}>Subject</th>
                  <th colSpan={2} style={{ border: '1px solid #333', padding: '2mm', fontWeight: 'bold', textAlign: 'center' }}>Theory</th>
                  <th colSpan={2} style={{ border: '1px solid #333', padding: '2mm', fontWeight: 'bold', textAlign: 'center' }}>Practical</th>
                  <th colSpan={2} style={{ border: '1px solid #333', padding: '2mm', fontWeight: 'bold', textAlign: 'center' }}>Total</th>
                </tr>
                <tr style={{ background: '#f8f8f8', fontSize: '7pt' }}>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}></th>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}></th>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}>Max</th>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}>Obt.</th>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}>Max</th>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}>Obt.</th>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}>Max</th>
                  <th style={{ border: '1px solid #333', padding: '1mm' }}>Obt.</th>
                </tr>
              </thead>
              <tbody>
                {subjectRows.map((r) => (
                  <tr key={r.sno}>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontWeight: 'bold' }}>{r.sno}</td>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'left' }}>{r.subject}</td>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center' }}>{r.theoryTotal}</td>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontWeight: 'bold', color: '#1a6b1a' }}>{r.theoryObt}</td>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center' }}>{r.practicalTotal}</td>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontWeight: 'bold', color: '#1a6b1a' }}>{r.practicalObt}</td>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center' }}>{r.theoryTotal + r.practicalTotal}</td>
                    <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontWeight: 'bold', color: '#1a6b1a' }}>{r.total}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#DAA520', color: '#000', fontWeight: 'bold' }}>
                  <td colSpan={2} style={{ border: '1px solid #333', padding: '2mm', textAlign: 'right', fontSize: '10pt' }}>
                    GRAND TOTAL
                  </td>
                  <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontSize: '10pt' }}>{theoryTotalMax}</td>
                  <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontSize: '10pt', fontWeight: 'bold' }}>
                    {grandTotal > 0 ? theoryObtainedTotal : '-'}
                  </td>
                  <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontSize: '10pt' }}>{practicalTotalMax}</td>
                  <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontSize: '10pt', fontWeight: 'bold' }}>
                    {grandTotal > 0 ? practicalObtainedTotal : '-'}
                  </td>
                  <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontSize: '10pt' }}>{maxTotal}</td>
                  <td style={{ border: '1px solid #333', padding: '2mm', textAlign: 'center', fontSize: '10pt', fontWeight: 'bold' }}>
                    {grandTotal > 0 ? grandTotal : '-'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Result Section */}
          <div style={{ 
            padding: '2mm 6mm', 
            display: 'flex', 
            justifyContent: 'space-around',
            alignItems: 'center',
            margin: '0 6mm',
            border: '1px solid #999',
            borderRadius: '3px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2mm' }}>
              <span style={{ fontSize: '10pt', fontWeight: '600', color: '#333' }}>Percentage:</span>
              <span style={{ fontSize: '14pt', fontWeight: 'bold', color: '#000' }}>
                {grandTotal > 0 ? `${percentage}%` : '-'}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2mm' }}>
              <span style={{ fontSize: '10pt', fontWeight: '600', color: '#333' }}>Grade:</span>
              <span style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                width: '22px', 
                height: '22px', 
                borderRadius: '50%', 
                background: '#DAA520', 
                color: '#000', 
                fontSize: '12pt', 
                fontWeight: 'bold' 
              }}>
                {grade}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2mm' }}>
              <span style={{ fontSize: '10pt', fontWeight: '600', color: '#333' }}>Result:</span>
              <span style={{ 
                fontSize: '16pt', 
                fontWeight: 'bold', 
                color: result === 'PASS' ? '#228B22' : result === 'FAIL' ? '#FF0000' : '#333' 
              }}>
                {result}
              </span>
            </div>
          </div>

          {/* Stamp & Signature */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'flex-end', 
            padding: '4mm 20mm 3mm',
            marginTop: 'auto'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm' }}>Center Stamp</p>
              <img
                src="/assets/stamp.png"
                alt="Stamp"
                style={{ width: '35mm', height: '35mm', objectFit: 'contain' }}
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm' }}>Center Signature</p>
              <div style={{ width: '45mm', height: '20mm' }}></div>
              <div style={{ 
                borderTop: '1px solid #333', 
                paddingTop: '1mm', 
                fontSize: '8pt', 
                color: '#555', 
                width: '50mm', 
                textAlign: 'center' 
              }}>
                Authorised Signatory
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-around', 
            background: '#1a1a1a', 
            color: '#fff', 
            padding: '2.5mm 6mm',
            fontSize: '7pt'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#DAA520', textTransform: 'uppercase', fontSize: '6pt' }}>Enrollment No.</div>
              <div style={{ fontWeight: 'bold', fontFamily: "'Courier New', monospace", fontSize: '9pt' }}>{accountNo}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#DAA520', textTransform: 'uppercase', fontSize: '6pt' }}>Certificate No.</div>
              <div style={{ fontWeight: 'bold', fontFamily: "'Courier New', monospace", fontSize: '9pt' }}>{certificateNo}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#DAA520', textTransform: 'uppercase', fontSize: '6pt' }}>Issue Date</div>
              <div style={{ fontWeight: 'bold', fontFamily: "'Courier New', monospace", fontSize: '9pt' }}>{issueDate}</div>
            </div>
          </div>

        </div>
      </div>
    )
  }
)