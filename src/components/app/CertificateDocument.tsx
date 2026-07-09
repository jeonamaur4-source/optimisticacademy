'use client'

import { forwardRef } from 'react'

type CertificateData = {
  studentName: string
  fatherName: string
  courseName: string
  courseGroup: string
  duration: number
  grade: string
  certificateNo: string
  accountNo: string
  issueDate: string
  admissionDate: string
  dob: string
  image?: string | null
}

export const CertificateDocument = forwardRef<HTMLDivElement, { data: CertificateData }>(
  function CertificateDocument({ data }, ref) {
    const {
      studentName, fatherName, courseName, courseGroup, duration, grade,
      certificateNo, accountNo, issueDate, image,
    } = data

    const verifyUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/?verify=${certificateNo}`
      : `/?verify=${certificateNo}`
    const initials = studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

    return (
      <div ref={ref} className="print-area" style={{ background: '#fffef5', padding: '5mm', fontFamily: 'Arial, sans-serif' }}>
        <div style={{ border: '2px solid #1a1a1a', minHeight: '287mm', display: 'flex', flexDirection: 'column' }}>

          {/* Orange Header */}
          <div style={{ background: 'linear-gradient(180deg, #e8650f, #d54a08)', padding: '4mm 6mm 3mm', textAlign: 'center', color: '#fff' }}>
            <h1 style={{ fontSize: '26pt', fontWeight: 'bold', color: '#ffd700', margin: 0, letterSpacing: '1px' }}>
              The Optimistic Academy
            </h1>
            <p style={{ fontSize: '8pt', color: '#fff', margin: '1.5mm 0 2mm' }}>
              DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1mm', alignItems: 'center' }}>
              <span style={{ fontSize: '7pt', color: '#fff', background: '#c0392b', padding: '1mm 4mm', fontWeight: 600 }}>
                ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE
              </span>
              <span style={{ fontSize: '7pt', color: '#fff', background: '#6c1d2f', padding: '1mm 4mm', fontWeight: 600 }}>
                AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH
              </span>
            </div>
          </div>

          {/* Certificate Title Bar */}
          <div style={{ background: '#c0392b', color: '#fff', textAlign: 'center', padding: '2mm' }}>
            <h2 style={{ fontSize: '18pt', fontWeight: 'bold', letterSpacing: '6px', margin: 0 }}>CERTIFICATE</h2>
          </div>

          {/* QR / Logo / Photo Row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '3mm 6mm', background: '#fffef5', borderBottom: '1px solid #e8c44a' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28mm' }}>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(verifyUrl)}`} alt="QR" style={{ width: '22mm', height: '22mm' }} />
              <p style={{ fontSize: '6.5pt', color: '#555', marginTop: '1mm' }}>Scan to Verify</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <img src="/assets/logo.png" alt="Logo" style={{ width: '26mm', height: '26mm', objectFit: 'contain' }} />
              <p style={{ fontSize: '6pt', color: '#888', marginTop: '1mm' }}>The Optimistic Academy</p>
            </div>
            <div style={{ width: '28mm', height: '35mm', border: '1.5px solid #c0392b', borderRadius: '2px', overflow: 'hidden', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {image ? (
                <img src={image} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: '14pt', fontWeight: 'bold', color: '#ccc' }}>{initials}</span>
              )}
            </div>
          </div>

          {/* Enrollment / Serial Numbers */}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '2mm 6mm', fontSize: '9pt', fontWeight: 'bold', background: '#fff8e7', borderBottom: '1px solid #e8c44a' }}>
            <span>Enrollment {accountNo}</span>
            <span>Serial No. {certificateNo}</span>
          </div>

          {/* Body */}
          <div style={{ flex: 1, padding: '5mm 10mm', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <p style={{ fontSize: '13pt', fontWeight: 'bold', marginBottom: '4mm', letterSpacing: '2px' }}>Certificate Of Completion</p>
            <p style={{ fontSize: '11pt', color: '#333', margin: '1mm 0' }}>This is to certify that</p>
            <div style={{ marginBottom: '3mm' }}>
              <span style={{ fontSize: '22pt', fontWeight: 'bold', borderBottom: '1.5px solid #d4a017', paddingBottom: '2mm', display: 'inline-block' }}>
                {studentName}
              </span>
            </div>
            <p style={{ fontSize: '11pt', color: '#333', lineHeight: 1.7, textAlign: 'justify', margin: '2mm 0' }}>
              S/o, D/o <strong>{fatherName}</strong> has successfully completed the <strong>{courseGroup}</strong> course in{' '}
              <span style={{ color: '#c0392b', fontWeight: 'bold' }}>{courseName}</span>{' '}
              (Duration: {duration} Days / {Math.round(duration / 30)} Months) and has been awarded Grade{' '}
              <span style={{ color: '#c0392b', fontWeight: 'bold' }}>{grade}</span>.
            </p>
            <p style={{ fontSize: '11pt', color: '#333', lineHeight: 1.7, textAlign: 'justify', margin: '2mm 0' }}>
              This certificate is awarded in recognition of successful completion of the course requirements as set forth by <strong>The Optimistic Academy</strong>.
            </p>
          </div>

          {/* Feature Badges - circular logos like sample */}
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-start', padding: '3mm 4mm', borderTop: '1px solid #e8c44a', borderBottom: '1px solid #e8c44a', background: '#fff8e7' }}>
            {[
              { bg: '#1a5276', text: 'ISO\n9001:2015', label: 'CERTIFIED QUALITY\nMANAGEMENT' },
              { bg: '#c0392b', text: 'PRACTICAL\nSKILLS', label: 'PRACTICAL\nSKILLS' },
              { bg: '#d4a017', text: 'MSME', label: 'MICRO, SMALL &\nMEDIUM ENTERPRISES' },
              { bg: '#1e8449', text: 'DIGITAL\nSYSTEM', label: 'FIRST IN\nINDIA' },
              { bg: '#d4a017', text: 'TOA', label: 'THE OPTIMISTIC\nACADEMY' },
              { bg: '#1e8449', text: '✓ VERIFIED', label: 'ONLINE\nVERIFIED' },
            ].map((b, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28mm' }}>
                <div style={{ width: '16mm', height: '16mm', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5mm', border: '1.5px solid #fff', boxShadow: '0 0 0 1px #d4a017' }}>
                  <div style={{ width: '14mm', height: '14mm', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '6pt', fontWeight: 'bold', textAlign: 'center', lineHeight: 1.1, background: b.bg, whiteSpace: 'pre-line' }}>
                    {b.text}
                  </div>
                </div>
                <div style={{ fontSize: '5.5pt', color: '#555', textAlign: 'center', lineHeight: 1.2, whiteSpace: 'pre-line' }}>{b.label}</div>
              </div>
            ))}
          </div>

          {/* Verification */}
          <div style={{ padding: '2mm 6mm', fontSize: '7.5pt', color: '#555', textAlign: 'center', lineHeight: 1.5, background: '#fffef5' }}>
            <strong>To verify this certificate:</strong> Scan the QR code or visit our website and enter the Serial Number.<br />
            Website: www.theoptimisticacademy.com &nbsp;|&nbsp; Email: theoptimisticacademy@gmail.com &nbsp;|&nbsp; Phone: 9217521029
          </div>

          {/* Stamp LEFT + Signature RIGHT */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '4mm 15mm 4mm', background: '#fffef5' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '55mm' }}>
              <p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm', fontWeight: 600 }}>Center Stamp</p>
              <img src="/assets/stamp.png" alt="Stamp" style={{ width: '32mm', height: '32mm', objectFit: 'contain' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '55mm' }}>
              <p style={{ fontSize: '8pt', color: '#555', marginBottom: '2mm', fontWeight: 600 }}>Center Signature</p>
              <div style={{ width: '32mm', height: '20mm' }}></div>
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
