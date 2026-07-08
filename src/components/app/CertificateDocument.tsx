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
      dob,
      image,
    } = data

    return (
      <div ref={ref} className="print-area certificate-root">
        <div className="cert-page">
          {/* Decorative border */}
          <div className="cert-border-outer">
            <div className="cert-border-inner">
              {/* Header */}
              <div className="cert-header">
                <div className="cert-logo-wrap">
                  <img src="/assets/logo.png" alt="Academy Logo" className="cert-logo" />
                </div>
                <h1 className="cert-institution">The Optimistic Academy</h1>
                <p className="cert-address">
                  Dhanaula, Punjab, 148105 &nbsp;|&nbsp; Phone: 9217521029 &nbsp;|&nbsp; Email: theoptimisticacademy@gmail.com
                </p>
                <div className="cert-badges">
                  <span className="cert-badge cert-badge-iso">
                    ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE
                  </span>
                  <span className="cert-badge cert-badge-msme">
                    AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH
                  </span>
                </div>
              </div>

              {/* QR + Photo row */}
              <div className="cert-qr-photo">
                <div className="cert-qr-box">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/?verify=${certificateNo}` : `CertNo:${certificateNo}|Enroll:${accountNo}`)}`}
                    alt="QR Code"
                    className="cert-qr-img"
                  />
                  <p className="cert-qr-label">Scan to Verify</p>
                </div>
                <div className="cert-photo-box">
                  {image ? (
                    <img src={image} alt="Student" className="cert-photo-img" />
                  ) : (
                    <div className="cert-photo-placeholder">
                      {studentName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                  )}
                </div>
              </div>

              {/* Title */}
              <div className="cert-title-section">
                <h2 className="cert-title-main">CERTIFICATE</h2>
                <p className="cert-title-sub">Certificate Of Completion</p>
                <div className="cert-divider"></div>
              </div>

              {/* Body */}
              <div className="cert-body">
                <p className="cert-intro">This is to certify that</p>
                <h3 className="cert-student-name">{studentName}</h3>
                <p className="cert-intro">
                  S/o, D/o <span className="cert-father">{fatherName}</span>
                </p>
                <p className="cert-course-text">
                  has successfully completed the <strong>{courseGroup}</strong> course in
                </p>
                <h4 className="cert-course-name">{courseName}</h4>
                <p className="cert-duration">
                  (Duration: {duration} Days / {Math.round(duration / 30)} Months)
                </p>

                {/* Grade circle */}
                <div className="cert-grade-section">
                  <div className="cert-grade-circle">
                    <span className="cert-grade-label">Grade</span>
                    <span className="cert-grade-value">{grade}</span>
                  </div>
                </div>
              </div>

              {/* Footer: Stamp + Signatures */}
              <div className="cert-footer">
                <div className="cert-signature-block">
                  <div className="cert-sig-line"></div>
                  <p className="cert-sig-label">Director's Signature</p>
                </div>

                <div className="cert-stamp-box">
                  <img src="/assets/stamp.png" alt="Official Stamp" className="cert-stamp" />
                </div>

                <div className="cert-signature-block">
                  <div className="cert-sig-line"></div>
                  <p className="cert-sig-label">Authorised Signatory</p>
                </div>
              </div>

              {/* Bottom info bar */}
              <div className="cert-bottom-bar">
                <div className="cert-bottom-item">
                  <span className="cert-bottom-label">Certificate No:</span>
                  <span className="cert-bottom-value">{certificateNo}</span>
                </div>
                <div className="cert-bottom-item">
                  <span className="cert-bottom-label">Enrollment No:</span>
                  <span className="cert-bottom-value">{accountNo}</span>
                </div>
                <div className="cert-bottom-item">
                  <span className="cert-bottom-label">Issue Date:</span>
                  <span className="cert-bottom-value">{issueDate}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style jsx>{`
          .certificate-root {
            width: 100%;
            display: flex;
            justify-content: center;
          }
          .cert-page {
            width: 210mm;
            min-height: 297mm;
            background: #fffdf5;
            padding: 8mm;
            box-sizing: border-box;
            position: relative;
          }
          .cert-border-outer {
            border: 3px solid #d4a017;
            border-radius: 8px;
            padding: 3mm;
            height: 100%;
            min-height: 281mm;
          }
          .cert-border-inner {
            border: 1.5px solid #e8c44a;
            border-radius: 5px;
            padding: 8mm 10mm;
            height: 100%;
            min-height: 273mm;
            display: flex;
            flex-direction: column;
            align-items: center;
            background: linear-gradient(135deg, #fffef9 0%, #fffdf0 100%);
          }

          /* Header */
          .cert-header {
            text-align: center;
            width: 100%;
          }
          .cert-logo-wrap {
            display: flex;
            justify-content: center;
            margin-bottom: 4mm;
          }
          .cert-logo {
            width: 28mm;
            height: 28mm;
            object-fit: contain;
          }
          .cert-institution {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 24pt;
            font-weight: bold;
            color: #1a1a1a;
            margin: 0;
            letter-spacing: 1px;
          }
          .cert-address {
            font-size: 8.5pt;
            color: #555;
            margin: 2mm 0 3mm 0;
            font-family: Arial, sans-serif;
          }
          .cert-badges {
            display: flex;
            flex-direction: column;
            gap: 1.5mm;
            align-items: center;
            margin-bottom: 4mm;
          }
          .cert-badge {
            font-size: 7pt;
            color: #fff;
            padding: 1.2mm 4mm;
            border-radius: 2px;
            font-weight: 600;
            letter-spacing: 0.3px;
            font-family: Arial, sans-serif;
            text-align: center;
          }
          .cert-badge-iso {
            background: #c0392b;
          }
          .cert-badge-msme {
            background: #6c1d45;
          }

          /* QR + Photo */
          .cert-qr-photo {
            display: flex;
            justify-content: space-between;
            width: 100%;
            padding: 0 10mm;
            margin-bottom: 4mm;
          }
          .cert-qr-box,
          .cert-photo-box {
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .cert-qr-img {
            width: 25mm;
            height: 25mm;
          }
          .cert-qr-label {
            font-size: 6.5pt;
            color: #888;
            margin-top: 1mm;
            font-family: Arial, sans-serif;
          }
          .cert-photo-box {
            width: 30mm;
            height: 38mm;
            border: 1.5px solid #d4a017;
            border-radius: 3px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f5f5f5;
          }
          .cert-photo-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .cert-photo-placeholder {
            font-size: 16pt;
            font-weight: bold;
            color: #ccc;
            font-family: Arial, sans-serif;
          }

          /* Title */
          .cert-title-section {
            text-align: center;
            width: 100%;
            margin: 2mm 0;
          }
          .cert-title-main {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 28pt;
            font-weight: bold;
            color: #1a1a1a;
            margin: 0;
            letter-spacing: 4px;
          }
          .cert-title-sub {
            font-family: Georgia, serif;
            font-size: 13pt;
            color: #d4a017;
            font-style: italic;
            margin: 1mm 0 0 0;
          }
          .cert-divider {
            width: 60mm;
            height: 2px;
            background: linear-gradient(90deg, transparent, #d4a017, transparent);
            margin: 3mm auto;
          }

          /* Body */
          .cert-body {
            text-align: center;
            width: 100%;
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 0 8mm;
          }
          .cert-intro {
            font-family: Georgia, serif;
            font-size: 12pt;
            color: #333;
            margin: 1mm 0;
          }
          .cert-student-name {
            font-family: 'Brush Script MT', 'Lucida Handwriting', cursive;
            font-size: 32pt;
            color: #1a1a1a;
            margin: 3mm 0 2mm 0;
            border-bottom: 1.5px solid #d4a017;
            padding-bottom: 2mm;
            display: inline-block;
            min-width: 120mm;
          }
          .cert-father {
            font-weight: bold;
            color: #1a1a1a;
          }
          .cert-course-text {
            font-family: Georgia, serif;
            font-size: 11pt;
            color: #333;
            margin: 2mm 0 1mm 0;
          }
          .cert-course-name {
            font-family: Georgia, serif;
            font-size: 16pt;
            font-weight: bold;
            color: #c0392b;
            margin: 1mm 0;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          .cert-duration {
            font-size: 9pt;
            color: #777;
            font-style: italic;
            margin: 1mm 0;
            font-family: Arial, sans-serif;
          }

          /* Grade */
          .cert-grade-section {
            margin: 4mm 0;
          }
          .cert-grade-circle {
            width: 20mm;
            height: 20mm;
            border-radius: 50%;
            border: 2.5px solid #d4a017;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: #fffef5;
          }
          .cert-grade-label {
            font-size: 7pt;
            color: #888;
            font-family: Arial, sans-serif;
            text-transform: uppercase;
          }
          .cert-grade-value {
            font-size: 18pt;
            font-weight: bold;
            color: #c0392b;
            font-family: Georgia, serif;
          }

          /* Footer */
          .cert-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            width: 100%;
            padding: 0 5mm;
            margin-top: auto;
            margin-bottom: 4mm;
          }
          .cert-signature-block {
            text-align: center;
            width: 45mm;
          }
          .cert-sig-line {
            border-top: 1.5px solid #333;
            margin-bottom: 1.5mm;
          }
          .cert-sig-label {
            font-size: 8pt;
            color: #555;
            font-family: Arial, sans-serif;
          }
          .cert-stamp-box {
            width: 35mm;
            height: 35mm;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .cert-stamp {
            width: 32mm;
            height: 32mm;
            object-fit: contain;
            opacity: 0.9;
            transform: rotate(-8deg);
          }

          /* Bottom bar */
          .cert-bottom-bar {
            display: flex;
            justify-content: space-around;
            width: 100%;
            padding: 3mm 5mm;
            background: #1a1a1a;
            border-radius: 3px;
            margin-top: 2mm;
          }
          .cert-bottom-item {
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .cert-bottom-label {
            font-size: 6.5pt;
            color: #e8c44a;
            font-family: Arial, sans-serif;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .cert-bottom-value {
            font-size: 9pt;
            color: #fff;
            font-weight: bold;
            font-family: 'Courier New', monospace;
            margin-top: 0.5mm;
          }

          /* Print styles */
          @media print {
            @page {
              size: A4 portrait;
              margin: 0;
            }
            .cert-page {
              width: 210mm;
              min-height: 297mm;
              box-shadow: none !important;
            }
          }
        `}</style>
      </div>
    )
  }
)
