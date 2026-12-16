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

// Course period (admission date + course duration), shown in the certificate paragraph
function getCoursePeriod(admissionDate?: string | null, durationDays?: number | string | null): { from: string; to: string } | null {
  if (!admissionDate) return null
  const text = String(admissionDate).trim()
  let start: Date | null = null
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) {
    start = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  } else {
    const d = new Date(text)
    if (!isNaN(d.getTime())) start = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  }
  if (!start || isNaN(start.getTime())) return null
  const end = new Date(start.getTime() + (Number(durationDays) || 0) * 86400000)
  const fmt = (d: Date) =>
    `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`
  return { from: fmt(start), to: fmt(end) }
}

const SITE_URL = 'https://theoptimisticacademy.in'

export const CertificateDocument = forwardRef<
  HTMLDivElement,
  { data: CertificateData }
>(function CertificateDocument({ data }, ref) {
  const {
    studentName,
    fatherName,
    courseName,
    courseGroup,
    duration,
    grade,
    certificateNo,
    accountNo,
    issueDate,
    admissionDate,
    image,
  } = data
  const period = getCoursePeriod(admissionDate, duration)

  const verifyUrl = `${SITE_URL}/?verify=${encodeURIComponent(certificateNo)}`

  const initials = studentName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div
      ref={ref}
      className="print-area certificate-print-area"
      style={{
        padding: '4mm',
        fontFamily: 'Arial, sans-serif',
        backgroundImage: 'url(/assets/cert-background.png)',
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        width: '297mm',
        height: '210mm',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          border: '2px solid #1a1a1a',
          height: '202mm',
          display: 'flex',
          flexDirection: 'column',
          background: 'transparent',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div
          style={{
            background: 'linear-gradient(180deg, #e8650f, #d54a08)',
            padding: '3mm 6mm 2mm',
            textAlign: 'center',
            color: '#fff',
          }}
        >
          <h1
            style={{
              fontSize: '26pt',
              fontWeight: 'bold',
              color: '#ffd700',
              margin: 0,
              letterSpacing: '1px',
            }}
          >
            The Optimistic Academy
          </h1>
          <p style={{ fontSize: '8pt', color: '#fff', margin: '1mm 0 0' }}>
            DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029
            &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM
          </p>
        </div>

        <div
          style={{
            background: '#c0392b',
            color: '#fff',
            textAlign: 'center',
            padding: '1.5mm',
          }}
        >
          <h2
            style={{
              fontSize: '18pt',
              fontWeight: 'bold',
              letterSpacing: '6px',
              margin: 0,
            }}
          >
            CERTIFICATE
          </h2>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '2mm 10mm',
            borderBottom: '1px solid #e8c44a',
            position: 'relative',
            zIndex: 2,
            background: 'transparent',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '28mm',
            }}
          >
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=1&data=${encodeURIComponent(
                verifyUrl
              )}`}
              alt="QR"
              style={{ width: '22mm', height: '22mm' }}
            />
            <p style={{ fontSize: '6.5pt', color: '#555', marginTop: '1mm' }}>
              Scan to Verify
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <img
              src="/assets/logo.png"
              alt="Logo"
              style={{ width: '26mm', height: '26mm', objectFit: 'contain' }}
            />
            <p style={{ fontSize: '6pt', color: '#888', marginTop: '1mm' }}>
              The Optimistic Academy
            </p>
          </div>

          <div
            style={{
              width: '28mm',
              height: '35mm',
              border: '1.5px solid #c0392b',
              borderRadius: '2px',
              overflow: 'hidden',
              background: '#f5f5f5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {image ? (
              <img
                src={image}
                alt="Student"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span
                style={{ fontSize: '14pt', fontWeight: 'bold', color: '#ccc' }}
              >
                {initials}
              </span>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '1.5mm 10mm',
            fontSize: '8.5pt',
            fontWeight: 'bold',
            borderBottom: '1px solid #e8c44a',
            background: 'transparent',
          }}
        >
          <span>Enrollment {accountNo}</span>
          <span>Serial No. {certificateNo}</span>
        </div>

        <div
          style={{
            flex: 1,
            padding: '3mm 18mm',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 2,
            background: 'transparent',
          }}
        >
          <p
            style={{
              fontSize: '12pt',
              fontWeight: 'bold',
              marginBottom: '2mm',
              letterSpacing: '2px',
            }}
          >
            Certificate Of Completion
          </p>
          <p style={{ fontSize: '10pt', color: '#333', margin: '0.5mm 0' }}>
            This is to certify that
          </p>
          <div style={{ marginBottom: '2mm' }}>
            <span
              style={{
                fontSize: '20pt',
                fontWeight: 'bold',
                borderBottom: '1.5px solid #d4a017',
                paddingBottom: '1.5mm',
                display: 'inline-block',
              }}
            >
              {studentName}
            </span>
          </div>
          <p
            style={{
              fontSize: '9.5pt',
              color: '#333',
              lineHeight: 1.55,
              textAlign: 'center',
              margin: '1.5mm auto',
              maxWidth: '245mm',
            }}
          >
            S/o, D/o <strong>{fatherName}</strong> has successfully completed the{' '}
            <strong>{courseGroup}</strong> course in{' '}
            <span style={{ color: '#c0392b', fontWeight: 'bold' }}>
              {courseName}
            </span>
            {period && (
              <>
                {' '}from <strong>{period.from}</strong> to <strong>{period.to}</strong>
              </>
            )}
            <br />
            (Duration: {duration} Days / {Math.round(duration / 30)} Months) and
            has been awarded Grade{' '}
            <span style={{ color: '#c0392b', fontWeight: 'bold' }}>
              {grade}
            </span>
            .
          </p>
          <p
            style={{
              fontSize: '9.5pt',
              color: '#333',
              lineHeight: 1.5,
              textAlign: 'center',
              margin: '1mm auto',
              maxWidth: '245mm',
            }}
          >
            This certificate is awarded in recognition of successful completion
            of the course requirements as set forth by{' '}
            <strong>The Optimistic Academy</strong>.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            padding: '2mm 35mm 3mm',
            background: 'transparent',
            position: 'relative',
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '55mm',
            }}
          >
            <p
              style={{
                fontSize: '7.5pt',
                color: '#444',
                marginBottom: '1mm',
                fontWeight: 600,
              }}
            >
              Center Stamp
            </p>
            <img
              src="/assets/stamp.png"
              alt="Stamp"
              style={{ width: '25mm', height: '25mm', objectFit: 'contain' }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '55mm',
            }}
          >
            <p
              style={{
                fontSize: '7.5pt',
                color: '#444',
                marginBottom: '1mm',
                fontWeight: 600,
              }}
            >
              Center Signature
            </p>
            <div style={{ width: '28mm', height: '14mm' }} />
            <div
              style={{
                borderTop: '1px solid #333',
                paddingTop: '1mm',
                fontSize: '7.5pt',
                color: '#444',
                width: '40mm',
                textAlign: 'center',
              }}
            >
              Authorised Signatory
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            background: '#1a1a1a',
            color: '#fff',
            padding: '2mm 6mm',
            marginTop: 'auto',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                color: '#ffd700',
                fontSize: '6pt',
                textTransform: 'uppercase',
              }}
            >
              Enrollment No.
            </div>
            <div
              style={{
                fontWeight: 'bold',
                fontFamily: "'Courier New', monospace",
                fontSize: '8.5pt',
              }}
            >
              {accountNo}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                color: '#ffd700',
                fontSize: '6pt',
                textTransform: 'uppercase',
              }}
            >
              Certificate No.
            </div>
            <div
              style={{
                fontWeight: 'bold',
                fontFamily: "'Courier New', monospace",
                fontSize: '8.5pt',
              }}
            >
              {certificateNo}
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                color: '#ffd700',
                fontSize: '6pt',
                textTransform: 'uppercase',
              }}
            >
              Issue Date
            </div>
            <div
              style={{
                fontWeight: 'bold',
                fontFamily: "'Courier New', monospace",
                fontSize: '8.5pt',
              }}
            >
              {issueDate}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
