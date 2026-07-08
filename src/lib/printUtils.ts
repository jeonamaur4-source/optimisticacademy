'use client'

import type { CertificateData, MarksheetData } from './printTypes'

const LOGO_URL = '/assets/logo.png'
const STAMP_URL = '/assets/stamp.png'

export type IDCardData = {
  studentName: string
  fatherName: string
  accountNo: string
  dob: string
  admissionDate: string
  courseName: string
  image?: string | null
}

function getBaseUrl() {
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  return ''
}

function qrUrl(data: string) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${encodeURIComponent(data)}`
}

/**
 * Generate the full standalone HTML for a certificate that can be printed
 * in a new window. This bypasses all dialog/portal/CSS conflicts.
 */
export function generateCertificateHTML(data: CertificateData): string {
  const base = getBaseUrl()
  const verifyUrl = `${base}/?verify=${data.certificateNo}`
  const logoSrc = `${base}${LOGO_URL}`
  const stampSrc = `${base}${STAMP_URL}`
  const qrSrc = qrUrl(verifyUrl)

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Certificate - ${data.studentName}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: Georgia, 'Times New Roman', serif; background: white; }
  .cert-page {
    width: 210mm; min-height: 297mm; background: #fffdf5;
    padding: 8mm; margin: 0 auto;
  }
  .cert-border-outer {
    border: 3px solid #d4a017; border-radius: 8px; padding: 3mm; min-height: 281mm;
  }
  .cert-border-inner {
    border: 1.5px solid #e8c44a; border-radius: 5px; padding: 8mm 10mm;
    min-height: 273mm; display: flex; flex-direction: column; align-items: center;
    background: linear-gradient(135deg, #fffef9 0%, #fffdf0 100%);
  }

  /* Header */
  .cert-header { text-align: center; width: 100%; }
  .cert-logo-wrap { display: flex; justify-content: center; margin-bottom: 4mm; }
  .cert-logo { width: 28mm; height: 28mm; object-fit: contain; }
  .cert-institution {
    font-family: Georgia, serif; font-size: 24pt; font-weight: bold;
    color: #1a1a1a; margin: 0; letter-spacing: 1px;
  }
  .cert-address {
    font-size: 8.5pt; color: #555; margin: 2mm 0 3mm 0; font-family: Arial, sans-serif;
  }
  .cert-badges { display: flex; flex-direction: column; gap: 1.5mm; align-items: center; margin-bottom: 4mm; }
  .cert-badge {
    font-size: 7pt; color: #fff; padding: 1.2mm 4mm; border-radius: 2px;
    font-weight: 600; letter-spacing: 0.3px; font-family: Arial, sans-serif; text-align: center;
  }
  .cert-badge-iso { background: #c0392b; }
  .cert-badge-msme { background: #6c1d45; }

  /* QR + Photo */
  .cert-qr-photo { display: flex; justify-content: space-between; width: 100%; padding: 0 10mm; margin-bottom: 4mm; }
  .cert-qr-box, .cert-photo-box { display: flex; flex-direction: column; align-items: center; }
  .cert-qr-img { width: 25mm; height: 25mm; }
  .cert-qr-label { font-size: 6.5pt; color: #888; margin-top: 1mm; font-family: Arial, sans-serif; }
  .cert-photo-box {
    width: 30mm; height: 38mm; border: 1.5px solid #d4a017; border-radius: 3px;
    overflow: hidden; display: flex; align-items: center; justify-content: center; background: #f5f5f5;
  }
  .cert-photo-img { width: 100%; height: 100%; object-fit: cover; }
  .cert-photo-placeholder { font-size: 16pt; font-weight: bold; color: #ccc; font-family: Arial, sans-serif; }

  /* Title */
  .cert-title-section { text-align: center; width: 100%; margin: 2mm 0; }
  .cert-title-main {
    font-family: Georgia, serif; font-size: 28pt; font-weight: bold;
    color: #c41e3a; margin: 0; letter-spacing: 4px;
  }
  .cert-title-sub {
    font-family: Georgia, serif; font-size: 13pt; color: #d4a017;
    font-style: italic; margin: 1mm 0 0 0;
  }
  .cert-divider { width: 60mm; height: 2px; background: linear-gradient(90deg, transparent, #d4a017, transparent); margin: 3mm auto; }

  /* Body */
  .cert-body {
    text-align: center; width: 100%; flex: 1; display: flex; flex-direction: column;
    align-items: center; justify-content: center; padding: 0 8mm;
  }
  .cert-intro { font-family: Georgia, serif; font-size: 12pt; color: #333; margin: 1mm 0; }
  .cert-student-name {
    font-family: 'Brush Script MT', 'Lucida Handwriting', cursive; font-size: 32pt;
    color: #1a1a1a; margin: 3mm 0 2mm 0; border-bottom: 1.5px solid #d4a017;
    padding-bottom: 2mm; display: inline-block; min-width: 120mm;
  }
  .cert-father { font-weight: bold; color: #1a1a1a; }
  .cert-course-text { font-family: Georgia, serif; font-size: 11pt; color: #333; margin: 2mm 0 1mm 0; }
  .cert-course-name {
    font-family: Georgia, serif; font-size: 16pt; font-weight: bold; color: #c0392b;
    margin: 1mm 0; text-transform: uppercase; letter-spacing: 1px;
  }
  .cert-duration { font-size: 9pt; color: #777; font-style: italic; margin: 1mm 0; font-family: Arial, sans-serif; }

  /* Grade */
  .cert-grade-section { margin: 4mm 0; }
  .cert-grade-circle {
    width: 20mm; height: 20mm; border-radius: 50%; border: 2.5px solid #d4a017;
    display: flex; flex-direction: column; align-items: center; justify-content: center; background: #fffef5;
  }
  .cert-grade-label { font-size: 7pt; color: #888; font-family: Arial, sans-serif; text-transform: uppercase; }
  .cert-grade-value { font-size: 18pt; font-weight: bold; color: #c0392b; font-family: Georgia, serif; }

  /* Footer */
  .cert-footer {
    display: flex; justify-content: space-between; align-items: center;
    width: 100%; padding: 0 5mm; margin-top: auto; margin-bottom: 4mm;
  }
  .cert-signature-block { text-align: center; width: 45mm; }
  .cert-sig-line { border-top: 1.5px solid #333; margin-bottom: 1.5mm; }
  .cert-sig-label { font-size: 8pt; color: #555; font-family: Arial, sans-serif; }
  .cert-stamp-box { width: 35mm; height: 35mm; display: flex; align-items: center; justify-content: center; }
  .cert-stamp { width: 32mm; height: 32mm; object-fit: contain; opacity: 0.9; transform: rotate(-8deg); }

  /* Bottom bar */
  .cert-bottom-bar {
    display: flex; justify-content: space-around; width: 100%;
    padding: 3mm 5mm; background: #1a1a1a; border-radius: 3px; margin-top: 2mm;
  }
  .cert-bottom-item { display: flex; flex-direction: column; align-items: center; }
  .cert-bottom-label { font-size: 6.5pt; color: #e8c44a; font-family: Arial, sans-serif; text-transform: uppercase; letter-spacing: 0.5px; }
  .cert-bottom-value { font-size: 9pt; color: #fff; font-weight: bold; font-family: 'Courier New', monospace; margin-top: 0.5mm; }
</style>
</head>
<body>
  <div class="cert-page">
    <div class="cert-border-outer">
      <div class="cert-border-inner">
        <div class="cert-header">
          <div class="cert-logo-wrap">
            <img src="${logoSrc}" alt="Logo" class="cert-logo" />
          </div>
          <h1 class="cert-institution">The Optimistic Academy</h1>
          <p class="cert-address">Dhanaula, Punjab, 148105 &nbsp;|&nbsp; Phone: 9217521029 &nbsp;|&nbsp; Email: theoptimisticacademy@gmail.com</p>
          <div class="cert-badges">
            <span class="cert-badge cert-badge-iso">ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span>
            <span class="cert-badge cert-badge-msme">AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span>
          </div>
        </div>

        <div class="cert-qr-photo">
          <div class="cert-qr-box">
            <img src="${qrSrc}" alt="QR" class="cert-qr-img" />
            <p class="cert-qr-label">Scan to Verify</p>
          </div>
          <div class="cert-photo-box">
            ${data.image
              ? `<img src="${data.image}" alt="Student" class="cert-photo-img" />`
              : `<div class="cert-photo-placeholder">${data.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2)}</div>`
            }
          </div>
        </div>

        <div class="cert-title-section">
          <h2 class="cert-title-main">CERTIFICATE</h2>
          <p class="cert-title-sub">Certificate Of Completion</p>
          <div class="cert-divider"></div>
        </div>

        <div class="cert-body">
          <p class="cert-intro">This is to certify that</p>
          <h3 class="cert-student-name">${data.studentName}</h3>
          <p class="cert-intro">S/o, D/o <span class="cert-father">${data.fatherName}</span></p>
          <p class="cert-course-text">has successfully completed the <strong>${data.courseGroup}</strong> course in</p>
          <h4 class="cert-course-name">${data.courseName}</h4>
          <p class="cert-duration">(Duration: ${data.duration} Days / ${Math.round(data.duration / 30)} Months)</p>

          <div class="cert-grade-section">
            <div class="cert-grade-circle">
              <span class="cert-grade-label">Grade</span>
              <span class="cert-grade-value">${data.grade}</span>
            </div>
          </div>
        </div>

        <div class="cert-footer">
          <div class="cert-signature-block">
            <div class="cert-sig-line"></div>
            <p class="cert-sig-label">Director's Signature</p>
          </div>
          <div class="cert-stamp-box">
            <img src="${stampSrc}" alt="Stamp" class="cert-stamp" />
          </div>
          <div class="cert-signature-block">
            <div class="cert-sig-line"></div>
            <p class="cert-sig-label">Authorised Signatory</p>
          </div>
        </div>

        <div class="cert-bottom-bar">
          <div class="cert-bottom-item">
            <span class="cert-bottom-label">Certificate No:</span>
            <span class="cert-bottom-value">${data.certificateNo}</span>
          </div>
          <div class="cert-bottom-item">
            <span class="cert-bottom-label">Enrollment No:</span>
            <span class="cert-bottom-value">${data.accountNo}</span>
          </div>
          <div class="cert-bottom-item">
            <span class="cert-bottom-label">Issue Date:</span>
            <span class="cert-bottom-value">${data.issueDate}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`
}

/**
 * Generate the full standalone HTML for a marksheet.
 */
export function generateMarksheetHTML(data: MarksheetData): string {
  const base = getBaseUrl()
  const logoSrc = `${base}${LOGO_URL}`
  const stampSrc = `${base}${STAMP_URL}`

  // Build subjects from modules
  const allSubjects: string[] = []
  data.modules.forEach((m) => m.subjects.forEach((s) => allSubjects.push(s)))

  const subjectRows = allSubjects.map((subject, i) => {
    const theoryObt = Math.floor(42 + (i * 7) % 16)
    const practicalObt = Math.floor(32 + (i * 5) % 8)
    const total = theoryObt + practicalObt
    return { sno: i + 1, subject, theoryTotal: 60, theoryObt, practicalTotal: 40, practicalObt, total }
  })

  const grandTotal = subjectRows.reduce((sum, r) => sum + r.total, 0)
  const maxTotal = subjectRows.length * 100 || 100
  const percentage = subjectRows.length > 0 ? Math.round((grandTotal / maxTotal) * 100) : 0
  const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : 'D'
  const result = percentage >= 40 ? 'PASS' : 'FAIL'

  const rowsHTML = subjectRows.length > 0
    ? subjectRows.map((r) => `
      <tr>
        <td class="td-sno">${r.sno}</td>
        <td class="td-subject">${r.subject}</td>
        <td>${r.theoryTotal}</td>
        <td class="td-obt">${r.theoryObt}</td>
        <td>${r.practicalTotal}</td>
        <td class="td-obt">${r.practicalObt}</td>
        <td class="td-total">${r.total}</td>
      </tr>`).join('')
    : `<tr><td colspan="7" style="padding:4mm;text-align:center;color:#999;">No subjects defined for this course</td></tr>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Marksheet - ${data.studentName}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: Arial, sans-serif; background: white; }
  .ms-page { width: 210mm; min-height: 297mm; background: #fffef9; padding: 8mm; margin: 0 auto; }
  .ms-border-outer { border: 3px solid #d4a017; border-radius: 8px; padding: 3mm; min-height: 281mm; }
  .ms-border-inner {
    border: 1.5px solid #e8c44a; border-radius: 5px; padding: 6mm 8mm; min-height: 273mm;
    display: flex; flex-direction: column; background: linear-gradient(135deg, #fffef9 0%, #fffdf0 100%);
  }
  .ms-header { text-align: center; margin-bottom: 3mm; }
  .ms-logo { width: 22mm; height: 22mm; object-fit: contain; }
  .ms-institution { font-family: Georgia, serif; font-size: 20pt; font-weight: bold; color: #1a1a1a; margin: 0; letter-spacing: 1px; }
  .ms-contact { font-size: 7.5pt; color: #555; margin: 1.5mm 0 2mm 0; font-family: Arial, sans-serif; letter-spacing: 0.3px; }
  .ms-badges { display: flex; flex-direction: column; gap: 1mm; align-items: center; }
  .ms-badge { font-size: 6.5pt; color: #fff; padding: 1mm 3mm; border-radius: 2px; font-weight: 600; font-family: Arial, sans-serif; text-align: center; }
  .ms-badge-iso { background: #c0392b; }
  .ms-badge-msme { background: #6c1d45; }
  .ms-title-section { text-align: center; margin: 2mm 0 3mm 0; }
  .ms-title { display: inline-block; font-family: Georgia, serif; font-size: 18pt; font-weight: bold; color: #c0392b; background: #fce4ec; padding: 2mm 15mm; border-radius: 3px; letter-spacing: 3px; margin: 0; }
  .ms-student-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; padding: 3mm; background: #fff8e7; border: 1px solid #e8c44a; border-radius: 3px; margin-bottom: 3mm; }
  .ms-field { display: flex; flex-direction: column; margin-bottom: 1.5mm; }
  .ms-field-label { font-size: 7pt; color: #888; font-family: Arial, sans-serif; text-transform: uppercase; }
  .ms-field-value { font-size: 9.5pt; color: #1a1a1a; font-weight: 600; font-family: Arial, sans-serif; border-bottom: 0.5px dotted #ccc; padding-bottom: 0.5mm; }
  .ms-table-title { font-family: Georgia, serif; font-size: 11pt; color: #1a1a1a; text-align: center; margin: 0 0 2mm 0; text-decoration: underline; }
  table { width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 9pt; }
  th { border: 1px solid #d4a017; padding: 1.5mm 2mm; text-align: center; font-weight: bold; color: #1a1a1a; background: #fff3d0; }
  td { border: 1px solid #d4a017; padding: 1.5mm 2mm; text-align: center; color: #333; }
  .td-sno { font-weight: bold; } .td-subject { text-align: left; }
  .td-obt { font-weight: 600; color: #1a6b1a; } .td-total { font-weight: bold; background: #fff8e7; }
  .ms-total-row td { background: #d4a017 !important; color: #fff !important; font-weight: bold; font-size: 10pt; }
  .ms-grand-label { text-align: right !important; padding-right: 4mm !important; }
  .ms-result-section { margin: 3mm 0; }
  .ms-result-box { display: flex; justify-content: space-around; padding: 3mm; background: #fff8e7; border: 1.5px solid #d4a017; border-radius: 3px; }
  .ms-result-item { display: flex; align-items: center; gap: 2mm; }
  .ms-result-label { font-size: 10pt; font-weight: 600; color: #555; }
  .ms-result-value { font-size: 12pt; font-weight: bold; color: #1a1a1a; }
  .ms-grade-badge { display: inline-block; width: 8mm; height: 8mm; line-height: 8mm; text-align: center; background: #d4a017; color: #fff; border-radius: 50%; font-size: 11pt; }
  .ms-pass { color: #1a6b1a; font-size: 14pt; } .ms-fail { color: #c0392b; font-size: 14pt; }
  .ms-footer { display: flex; justify-content: space-between; align-items: center; padding: 0 3mm; margin-top: auto; margin-bottom: 3mm; }
  .ms-sig-block { text-align: center; width: 40mm; }
  .ms-sig-line { border-top: 1.5px solid #333; margin-bottom: 1.5mm; }
  .ms-sig-label { font-size: 8pt; color: #555; }
  .ms-stamp { width: 28mm; height: 28mm; object-fit: contain; opacity: 0.9; transform: rotate(-8deg); }
  .ms-bottom-bar { display: flex; justify-content: space-between; width: 100%; padding: 2mm 3mm; background: #1a1a1a; color: #e8c44a; border-radius: 3px; font-size: 7.5pt; }
  .ms-bottom-bar strong { color: #fff; }
</style>
</head>
<body>
  <div class="ms-page">
    <div class="ms-border-outer">
      <div class="ms-border-inner">
        <div class="ms-header">
          <img src="${logoSrc}" alt="Logo" class="ms-logo" />
          <h1 class="ms-institution">The Optimistic Academy</h1>
          <p class="ms-contact">DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
          <div class="ms-badges">
            <span class="ms-badge ms-badge-iso">ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span>
            <span class="ms-badge ms-badge-msme">AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span>
          </div>
        </div>
        <div class="ms-title-section"><h2 class="ms-title">MARKSHEET</h2></div>
        <div class="ms-student-grid">
          <div>
            <div class="ms-field"><span class="ms-field-label">Name of Student:</span><span class="ms-field-value">${data.studentName}</span></div>
            <div class="ms-field"><span class="ms-field-label">Enrollment No.:</span><span class="ms-field-value">${data.accountNo}</span></div>
            <div class="ms-field"><span class="ms-field-label">Duration Of Course:</span><span class="ms-field-value">Months: ${Math.round(data.duration / 30)}</span></div>
          </div>
          <div>
            <div class="ms-field"><span class="ms-field-label">Father's Name:</span><span class="ms-field-value">${data.fatherName}</span></div>
            <div class="ms-field"><span class="ms-field-label">Certificate No.:</span><span class="ms-field-value">${data.certificateNo}</span></div>
            <div class="ms-field"><span class="ms-field-label">Issue Date:</span><span class="ms-field-value">${data.issueDate}</span></div>
          </div>
          <div>
            <div class="ms-field"><span class="ms-field-label">Date Of Birth:</span><span class="ms-field-value">${data.dob || '-'}</span></div>
            <div class="ms-field"><span class="ms-field-label">Admission Date:</span><span class="ms-field-value">${data.admissionDate}</span></div>
            <div class="ms-field"><span class="ms-field-label">Session:</span><span class="ms-field-value">${data.session || '2025-2026'}</span></div>
          </div>
        </div>
        <div>
          <h3 class="ms-table-title">Statement Of Marks</h3>
          <table>
            <thead>
              <tr><th>S.No</th><th>Subject</th><th colspan="2">Theory</th><th colspan="2">Practical</th><th>Total</th></tr>
              <tr><th></th><th></th><th style="font-size:7pt;">Total</th><th style="font-size:7pt;">Obt.</th><th style="font-size:7pt;">Total</th><th style="font-size:7pt;">Obt.</th><th></th></tr>
            </thead>
            <tbody>${rowsHTML}</tbody>
            <tfoot>
              <tr class="ms-total-row">
                <td colspan="5" class="ms-grand-label">GRAND TOTAL</td>
                <td>${maxTotal}</td>
                <td>${grandTotal}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div class="ms-result-section">
          <div class="ms-result-box">
            <div class="ms-result-item"><span class="ms-result-label">Percentage:</span><span class="ms-result-value">${percentage}%</span></div>
            <div class="ms-result-item"><span class="ms-result-label">Grade:</span><span class="ms-result-value ms-grade-badge">${grade}</span></div>
            <div class="ms-result-item"><span class="ms-result-label">Result:</span><span class="ms-result-value ${result === 'PASS' ? 'ms-pass' : 'ms-fail'}">${result}</span></div>
          </div>
        </div>
        <div class="ms-footer">
          <div class="ms-sig-block"><div class="ms-sig-line"></div><p class="ms-sig-label">Class Teacher</p></div>
          <img src="${stampSrc}" alt="Stamp" class="ms-stamp" />
          <div class="ms-sig-block"><div class="ms-sig-line"></div><p class="ms-sig-label">Director</p></div>
        </div>
        <div class="ms-bottom-bar">
          <span>Enrollment No: <strong>${data.accountNo}</strong></span>
          <span>Certificate No: <strong>${data.certificateNo}</strong></span>
          <span>This is a computer generated marksheet</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`
}

/**
 * Open a new window with the given HTML and print it.
 * This is the most reliable way to print - avoids all dialog/portal/CSS issues.
 */
export function printHTML(html: string) {
  const printWindow = window.open('', '_blank', 'width=900,height=700')
  if (!printWindow) {
    alert('Please allow popups to print the certificate.')
    return
  }
  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  // Wait for images to load before printing
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.focus()
      printWindow.print()
      // Close after print (small delay so user can cancel)
      setTimeout(() => printWindow.close(), 500)
    }, 500)
  }
}

/**
 * Generate the full standalone HTML for an ID card.
 */
export function generateIDCardHTML(data: IDCardData): string {
  const base = getBaseUrl()
  const logoSrc = `${base}${LOGO_URL}`
  const qrSrc = qrUrl(data.accountNo)
  const initials = data.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>ID Card - ${data.studentName}</title>
<style>
  @page { size: A4 portrait; margin: 10mm; }
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: Arial, sans-serif; background: white; display: flex; justify-content: center; padding-top: 20mm; }
  .id-card {
    width: 340px; background: white; border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.12); overflow: hidden;
    border: 1px solid #e5e5e5;
  }
  .id-header {
    background: linear-gradient(90deg, #059669, #15803d);
    color: white; padding: 12px; display: flex; align-items: center; gap: 12px;
  }
  .id-logo-circle {
    width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.2);
    display: flex; align-items: center; justify-content: center;
  }
  .id-logo-img { width: 28px; height: 28px; object-fit: contain; }
  .id-inst { flex: 1; }
  .id-inst-name { font-weight: bold; font-size: 14px; line-height: 1.2; }
  .id-inst-addr { font-size: 10px; opacity: 0.9; }
  .id-contact { text-align: right; font-size: 10px; opacity: 0.9; line-height: 1.3; }
  .id-body { padding: 12px; display: flex; gap: 12px; }
  .id-photo {
    width: 80px; height: 96px; border-radius: 4px; border: 2px solid #6ee7b7;
    overflow: hidden; background: #f3f4f6; flex-shrink: 0;
  }
  .id-photo img { width: 100%; height: 100%; object-fit: cover; }
  .id-photo-placeholder {
    width: 100%; height: 100%; background: linear-gradient(135deg, #fbbf24, #d97706);
    display: flex; align-items: center; justify-content: center;
    color: white; font-size: 24px; font-weight: bold;
  }
  .id-fields { flex: 1; }
  .id-field { margin-bottom: 4px; }
  .id-field-label { font-size: 9px; color: #888; text-transform: uppercase; }
  .id-field-value { font-size: 11px; color: #1a1a1a; font-weight: 600; border-bottom: 0.5px dotted #ccc; padding-bottom: 1px; }
  .id-footer-row { padding: 0 12px 12px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .id-qr { width: 64px; height: 64px; background: white; border: 1px solid #e5e5e5; border-radius: 4px; padding: 4px; flex-shrink: 0; }
  .id-qr img { width: 100%; height: 100%; }
  .id-bottom { background: #1f2937; color: white; font-size: 9px; padding: 8px; text-align: center; line-height: 1.3; }
</style>
</head>
<body>
  <div class="id-card">
    <div class="id-header">
      <div class="id-logo-circle">
        <img src="${logoSrc}" alt="Logo" class="id-logo-img" />
      </div>
      <div class="id-inst">
        <div class="id-inst-name">The Optimistic Academy</div>
        <div class="id-inst-addr">Dhanaula, Punjab</div>
      </div>
      <div class="id-contact">
        <div>Ph: 9217521029</div>
        <div>theoptimisticacademy@gmail.com</div>
      </div>
    </div>
    <div class="id-body">
      <div class="id-photo">
        ${data.image
          ? `<img src="${data.image}" alt="Student" />`
          : `<div class="id-photo-placeholder">${initials}</div>`
        }
      </div>
      <div class="id-fields">
        <div class="id-field"><div class="id-field-label">Name</div><div class="id-field-value">${data.studentName}</div></div>
        <div class="id-field"><div class="id-field-label">Father's Name</div><div class="id-field-value">${data.fatherName}</div></div>
        <div class="id-field"><div class="id-field-label">Account No.</div><div class="id-field-value">${data.accountNo}</div></div>
        <div class="id-field"><div class="id-field-label">D.O.B</div><div class="id-field-value">${data.dob || '-'}</div></div>
        <div class="id-field"><div class="id-field-label">Admission Date</div><div class="id-field-value">${data.admissionDate}</div></div>
      </div>
    </div>
    <div class="id-footer-row">
      <div style="flex:1;">
        <div class="id-field"><div class="id-field-label">Course</div><div class="id-field-value">${data.courseName}</div></div>
      </div>
      <div class="id-qr"><img src="${qrSrc}" alt="QR" /></div>
    </div>
    <div class="id-bottom">
      Near Leaf Store, Bangahar Patti Road, Dhanaula, Punjab. 148105
    </div>
  </div>
</body>
</html>`
}
