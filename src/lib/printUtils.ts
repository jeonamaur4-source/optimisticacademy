'use client'

import type { CertificateData, MarksheetData } from './printTypes'
import { buildModuleMarks, calculateMarksheetTotals } from './resultMarks'

const LOGO_URL = '/assets/logo-final.png'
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
  return 'https://optimisticacademy.vercel.app'
}

// Generate QR code URL - using reliable external API
// This API has been stable for years and works in print windows
function qrUrl(data: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=1&data=${encodeURIComponent(data)}`
}

/**
 * Generate the full standalone HTML for a certificate - EXACTLY matching the sample.
 * Key layout: Orange header, QR left / Logo center / Photo right,
 * Stamp on LEFT, Signature on RIGHT.
 */
export function generateCertificateHTML(data: CertificateData): string {
  const base = getBaseUrl()
  const logoSrc = `${base}${LOGO_URL}`
  const stampSrc = `${base}${STAMP_URL}`
  const bgSrc = `${base}/assets/cert-background.png`
  const logosBannerSrc = `${base}/assets/cert-logos-clean.png`
  const verifyUrl = `${base}/verify?verify=${data.certificateNo}`
  const qrSrc = qrUrl(verifyUrl)
  const initials = data.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Certificate - ${data.studentName}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  html, body { width: 210mm; height: 297mm; overflow: hidden; }
  body { font-family: Arial, 'Helvetica', sans-serif; }
  .cert-page {
    width: 210mm; height: 297mm; padding: 4mm;
    background-image: url('${bgSrc}');
    background-size: 100% 100%;
    background-repeat: no-repeat;
    background-position: center;
    position: relative;
    overflow: hidden;
  }
  .cert-border {
    border: 2px solid #1a1a1a;
    height: 289mm;
    display: flex; flex-direction: column;
    position: relative;
    z-index: 1;
    background: transparent;
  }

  /* ===== ORANGE HEADER ===== */
  .cert-header {
    background: linear-gradient(180deg, #e8650f 0%, #d54a08 100%);
    padding: 3mm 6mm 2mm; text-align: center;
    color: #fff;
  }
  .cert-institution {
    font-size: 24pt; font-weight: bold; color: #ffd700;
    letter-spacing: 1px; margin: 0; line-height: 1.1;
  }
  .cert-contact {
    font-size: 7.5pt; color: #fff; margin: 1mm 0 1.5mm;
    letter-spacing: 0.3px;
  }
  .cert-badges { display: flex; flex-direction: column; gap: 0.8mm; align-items: center; }
  .cert-badge {
    font-size: 6.5pt; color: #fff; padding: 0.8mm 4mm; border-radius: 1px;
    font-weight: 600; letter-spacing: 0.3px;
  }
  .cert-badge-iso { background: #c0392b; }
  .cert-badge-msme { background: #6c1d2f; }

  /* ===== CERTIFICATE TITLE BAR ===== */
  .cert-title-bar {
    background: #c0392b; color: #fff; text-align: center;
    padding: 1.5mm; margin: 0;
  }
  .cert-title-bar h2 {
    font-size: 16pt; font-weight: bold; letter-spacing: 5px; margin: 0;
  }

  /* ===== QR / LOGO / PHOTO ROW ===== */
  .cert-qr-logo-photo {
    display: flex; align-items: center; justify-content: space-between;
    padding: 2mm 6mm;
    position: relative; z-index: 2;
    background: transparent;
  }
  .cert-qr-box { display: flex; flex-direction: column; align-items: center; width: 28mm; }
  .cert-qr-img { width: 22mm; height: 22mm; }
  .cert-qr-label { font-size: 6.5pt; color: #555; margin-top: 1mm; text-align: center; }
  .cert-logo-center { display: flex; flex-direction: column; align-items: center; }
  .cert-logo-img { width: 26mm; height: 26mm; object-fit: contain; position: relative; z-index: 3; }
  .cert-logo-text { font-size: 6pt; color: #888; margin-top: 1mm; }
  .cert-photo-box {
    width: 28mm; height: 35mm; border: 1.5px solid #c0392b; border-radius: 2px;
    overflow: hidden; display: flex; align-items: center; justify-content: center;
    background: transparent;
  }
  .cert-photo-img { width: 100%; height: 100%; object-fit: cover; }
  .cert-photo-placeholder {
    font-size: 14pt; font-weight: bold; color: #ccc;
  }

  /* ===== ENROLLMENT / SERIAL ROW ===== */
  .cert-numbers-row {
    display: flex; justify-content: space-between;
    padding: 1.5mm 6mm; font-size: 8.5pt; font-weight: bold;
    border-top: 1.5px solid #d4a017;
    border-bottom: 1.5px solid #d4a017;
    background: transparent;
  }
  .cert-enrollment { color: #1a1a1a; }
  .cert-serial { color: #1a1a1a; }

  /* ===== BODY ===== */
  .cert-body {
    flex: 1; padding: 3mm 10mm; text-align: center;
    display: flex; flex-direction: column; justify-content: center;
    position: relative; z-index: 2;
    background: transparent;
  }
  .cert-subtitle {
    font-size: 12pt; font-weight: bold; color: #1a1a1a;
    margin-bottom: 2mm; letter-spacing: 2px;
  }
  .cert-intro { font-size: 10pt; color: #333; margin: 0.5mm 0; line-height: 1.4; }
  .cert-student-name {
    font-size: 20pt; font-weight: bold; color: #1a1a1a;
    margin: 2mm 0; padding-bottom: 1.5mm;
    border-bottom: 1.5px solid #d4a017; display: inline-block;
  }
  .cert-body-text {
    font-size: 10pt; color: #333; line-height: 1.5;
    margin: 1mm 0; text-align: justify;
  }
  .cert-body-text strong { color: #1a1a1a; }
  .cert-course-name { color: #c0392b; font-weight: bold; }
  .cert-grade-text { color: #c0392b; font-weight: bold; }

  /* ===== BADGES ROW (actual logos image) ===== */
  .cert-feature-badges {
    display: flex; justify-content: center; align-items: center;
    padding: 1mm 4mm 4mm;
    background: transparent;
    flex-shrink: 0;
  }

  /* ===== STAMP + SIGNATURE ROW ===== */
  .cert-stamp-sig {
    display: flex; justify-content: space-between; align-items: flex-end;
    padding: 3mm 15mm 4mm;
    margin-top: auto;
    flex-shrink: 0;
    background: transparent;
  }
  .cert-stamp-block { display: flex; flex-direction: column; align-items: center; width: 55mm; }
  .cert-stamp-label { font-size: 7.5pt; color: #444; margin-bottom: 1.5mm; font-weight: 600; }
  .cert-stamp-img { width: 28mm; height: 28mm; object-fit: contain; position: relative; z-index: 3; }
  .cert-sig-block { display: flex; flex-direction: column; align-items: center; width: 55mm; }
  .cert-sig-label { font-size: 7.5pt; color: #444; margin-bottom: 1.5mm; font-weight: 600; }
  .cert-sig-img {
    width: 40mm; height: 14mm; display: flex; align-items: flex-end; justify-content: center;
  }
  .cert-sig-line { border-top: 1.5px solid #1a1a1a; margin-top: 2mm; padding-top: 1mm; font-size: 8pt; color: #1a1a1a; width: 45mm; text-align: center; font-weight: 600; }

  /* ===== BOTTOM INFO BAR ===== */
  .cert-bottom-bar {
    display: flex; justify-content: space-around;
    background: #1a1a1a; color: #fff;
    padding: 2mm 6mm; font-size: 7.5pt;
    margin-top: auto;
  }
  .cert-bottom-item { text-align: center; }
  .cert-bottom-label { color: #ffd700; font-size: 6pt; text-transform: uppercase; letter-spacing: 0.5px; }
  .cert-bottom-value { color: #fff; font-weight: bold; font-family: 'Courier New', monospace; font-size: 8.5pt; }
</style>
</head>
<body>
  <div class="cert-page">
    <div class="cert-border">

      <!-- Orange Header -->
      <div class="cert-header">
        <h1 class="cert-institution">The Optimistic Academy</h1>
        <p class="cert-contact">DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
        <div class="cert-badges">
          <span class="cert-badge cert-badge-iso">ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span>
          <span class="cert-badge cert-badge-msme">AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span>
        </div>
      </div>

      <!-- Certificate Title Bar -->
      <div class="cert-title-bar">
        <h2>CERTIFICATE</h2>
      </div>

      <!-- QR / Logo / Photo Row -->
      <div class="cert-qr-logo-photo">
        <div class="cert-qr-box">
          <img src="${qrSrc}" alt="QR" class="cert-qr-img" />
          <p class="cert-qr-label">Scan to Verify</p>
        </div>
        <div class="cert-logo-center">
          <img src="${logoSrc}" alt="Logo" class="cert-logo-img" />
          <p class="cert-logo-text">The Optimistic Academy</p>
        </div>
        <div class="cert-photo-box">
          ${data.image
            ? `<img src="${data.image}" alt="Student" class="cert-photo-img" />`
            : `<div class="cert-photo-placeholder">${initials}</div>`
          }
        </div>
      </div>

      <!-- Enrollment / Serial Numbers -->
      <div class="cert-numbers-row">
        <span class="cert-enrollment">Enrollment ${data.accountNo}</span>
        <span class="cert-serial">Serial No. ${data.certificateNo}</span>
      </div>

      <!-- Body -->
      <div class="cert-body">
        <p class="cert-subtitle">Certificate Of Completion</p>
        <p class="cert-intro">This is to certify that</p>
        <div><span class="cert-student-name">${data.studentName}</span></div>
        <p class="cert-body-text">
          S/o, D/o <strong>${data.fatherName}</strong> has successfully completed the
          <strong>${data.courseGroup}</strong> course in
          <span class="cert-course-name">${data.courseName}</span>
          (Duration: ${data.duration} Days / ${Math.round(data.duration / 30)} Months)
          and has been awarded Grade <span class="cert-grade-text">${data.grade}</span>.
        </p>
        <p class="cert-body-text">
          This certificate is awarded in recognition of successful completion of the course
          requirements as set forth by <strong>The Optimistic Academy</strong>.
        </p>
      </div>

      <!-- Feature Badges - actual logos from sample -->
      <div class="cert-feature-badges">
        <img src="${logosBannerSrc}" alt="Certification Badges" style="width: 100%; max-width: 175mm; max-height: 35mm; height: auto; object-fit: contain;" />
      </div>

      <!-- Stamp (LEFT) + Signature (RIGHT) -->
      <div class="cert-stamp-sig" style="display:flex; justify-content:space-between; align-items:flex-end; padding:2mm 15mm 2mm; margin-top:auto; flex-shrink:0; background:transparent">
        <div class="cert-stamp-block" style="display:flex; flex-direction:column; align-items:center; width:50mm">
          <p class="cert-stamp-label" style="font-size:7.5pt; color:#444; margin-bottom:1mm; font-weight:600">Center Stamp</p>
          <img src="${stampSrc}" alt="Stamp" class="cert-stamp-img" style="width:28mm; height:28mm; object-fit:contain; position:relative; z-index:3" />
        </div>
        <div class="cert-sig-block" style="display:flex; flex-direction:column; align-items:center; width:50mm">
          <p class="cert-sig-label" style="font-size:7.5pt; color:#444; margin-bottom:1mm; font-weight:600">Center Signature</p>
          <div class="cert-sig-img" style="width:40mm; height:14mm"></div>
          <div class="cert-sig-line" style="border-top:1px solid #333; padding-top:1mm; font-size:7.5pt; color:#444; width:45mm; text-align:center; font-weight:600">Authorised Signatory</div>
        </div>
      </div>

      <!-- Bottom Info Bar -->
      <div class="cert-bottom-bar">
        <div class="cert-bottom-item">
          <div class="cert-bottom-label">Enrollment No.</div>
          <div class="cert-bottom-value">${data.accountNo}</div>
        </div>
        <div class="cert-bottom-item">
          <div class="cert-bottom-label">Certificate No.</div>
          <div class="cert-bottom-value">${data.certificateNo}</div>
        </div>
        <div class="cert-bottom-item">
          <div class="cert-bottom-label">Issue Date</div>
          <div class="cert-bottom-value">${data.issueDate}</div>
        </div>
      </div>

    </div>
  </div>
</body>
</html>`
}

/**
 * Generate the full standalone HTML for a marksheet - EXACTLY matching the sample.
 */
export function generateMarksheetHTML(data: MarksheetData): string {
  const base = getBaseUrl()
  const logoSrc = `${base}${LOGO_URL}`
  const stampSrc = `${base}${STAMP_URL}`
  const bgSrc = `${base}/assets/cert-background.png`
  const verifyUrl = `${base}/verify?accountNo=${data.accountNo}`
  const qrSrc = qrUrl(verifyUrl)
  const initials = data.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  // ✅ FIXED: Correct order of arguments (modules first, results second)
  const moduleMarks = buildModuleMarks(data.modules, data.moduleMarks || data.subjectMarks || data.result)
  const totals = calculateMarksheetTotals(moduleMarks)
  const grade = totals.grade
  const result = totals.result

  // ✅ FIXED: Use extremely robust array lookup (by moduleName or name) instead of invalid string indexing
  const rows = data.modules.length > 0 ? data.modules.map((module, index) => {
    const m = moduleMarks.find((mark: any) =>
      (mark.moduleName && module.name && mark.moduleName.trim().toLowerCase() === module.name.trim().toLowerCase()) ||
      (mark.name && module.name && mark.name.trim().toLowerCase().includes(module.name.trim().toLowerCase())) ||
      (mark.name && module.name && module.name.trim().toLowerCase().includes(mark.name.trim().toLowerCase()))
    ) || {
      theoryTotal: 60,
      theoryObtained: '-',
      practicalTotal: 40,
      practicalObtained: '-',
      totalObtained: '-'
    }
    const tObt = m.theoryObtained !== undefined && m.theoryObtained !== '-' ? m.theoryObtained : '-'
    const pObt = m.practicalObtained !== undefined && m.practicalObtained !== '-' ? m.practicalObtained : '-'
    const totalObt = (tObt !== '-' || pObt !== '-') ? ((tObt === '-' ? 0 : tObt) + (pObt === '-' ? 0 : pObt)) : '-'

    return `<tr>
      <td>${index + 1}</td>
      <td style="text-align:left"><b>${module.name}</b>${module.subjects && module.subjects.length ? ` (${module.subjects.join(', ')})` : ''}</td>
      <td>${m.theoryTotal ?? 60}</td><td>${tObt}</td>
      <td>${m.practicalTotal ?? 40}</td><td>${pObt}</td>
      <td>${(m.theoryTotal ?? 60) + (m.practicalTotal ?? 40)}</td><td>${totalObt}</td>
    </tr>`
  }).join('') : `<tr><td colspan="8">No modules defined</td></tr>`

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><title>Marksheet - ${data.studentName}</title>
<style>
@page{size:A4 portrait;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}body{margin:0;font-family:Arial,sans-serif}.page{width:210mm;min-height:297mm;padding:4mm;background:url('${bgSrc}') center/100% 100% no-repeat}.border{min-height:289mm;border:2px solid #1a1a1a;background:transparent;display:flex;flex-direction:column}.header{background:linear-gradient(180deg,#e8650f,#d54a08);padding:4mm 6mm 3mm;text-align:center;color:#fff}.header h1{font-size:24pt;color:#ffd700;margin:0}.header p{font-size:8pt;margin:1.5mm 0 2mm}.badge{font-size:7pt;background:#6c1d2f;padding:1mm 4mm;font-weight:600}.title{text-align:center;padding:2mm;border-bottom:1px solid #e8c44a;font-size:16pt;font-weight:bold;color:#c0392b;letter-spacing:4px}.top{display:flex;align-items:center;justify-content:space-between;padding:3mm 6mm}.qr{width:22mm;height:22mm}.photo{width:28mm;height:35mm;border:1.5px solid #c0392b;overflow:hidden;display:flex;align-items:center;justify-content:center}.photo img{width:100%;height:100%;object-fit:cover}.details{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3mm;padding:3mm 6mm;border-top:1px solid #e8c44a;border-bottom:1px solid #e8c44a;font-size:9pt}.details b{font-size:7.5pt;color:#555}.details div div{margin-bottom:1.5mm}.center{text-align:center;font-size:9pt;padding:2mm 6mm}.marks{padding:0 6mm 3mm}.marks h3{text-align:center;text-decoration:underline;font-size:11pt}.marks table{width:100%;border-collapse:collapse;font-size:8pt}.marks th,.marks td{border:1px solid #222;padding:1.6mm 1.5mm;text-align:center}.marks th{font-weight:bold}.marks .total{font-weight:bold;background:#fff2dc}.result{display:grid;grid-template-columns:repeat(4,1fr);padding:3mm 6mm;border-top:1px solid #e8c44a;border-bottom:1px solid #e8c44a;text-align:center;font-size:8pt}.result strong{display:block;font-size:12pt;margin-top:1mm}.sign{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;padding:8mm 10mm 4mm;font-size:8pt}.line{border-top:1px solid #333;padding-top:2mm;text-align:center}
@media print {
  body, .page, .border {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
</style></head><body><div class="page"><div class="border">
<div class="header"><h1>The Optimistic Academy</h1><p>DHANAULA, PUNJAB, 148105 | PHONE: 9217521029 | EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p><span class="badge">ISO 9001:2015 CERTIFIED INSTITUTION</span></div>
<div class="title">MARKSHEET</div>
<div class="top"><div><img class="qr" src="${qrSrc}" alt="QR"><div style="font-size:6.5pt;color:#555;text-align:center">Scan to Verify</div></div><img src="${logoSrc}" style="width:24mm;height:24mm;object-fit:contain" alt="Logo"><div class="photo">${data.image ? `<img src="${data.image}" alt="Student">` : `<b>${initials}</b>`}</div></div>
<div class="details"><div><b>Name of Student:</b><div>${data.studentName}</div><b>Enrollment No.:</b><div>${data.accountNo}</div><b>Duration:</b><div>${Math.round(data.duration / 30)} Months</div></div><div><b>Father's Name:</b><div>${data.fatherName}</div><b>Certificate No.:</b><div>${data.certificateNo}</div><b>Issue Date:</b><div>${data.issueDate}</div></div><div><b>Date Of Birth:</b><div>${data.dob || '-'}</div><b>Admission Date:</b><div>${data.admissionDate}</div><b>Session:</b><div>${data.session || `${new Date().getFullYear()}-${new Date().getFullYear()+1}`}</div></div></div>
<div class="center"><p><b>Center Name:</b> The Optimistic Academy</p><p><b>Address:</b> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p><p><b>Course Name:</b> ${data.courseName}</p></div>
<div class="marks"><h3>Statement Of Marks</h3><table><thead><tr><th>S.No</th><th style="text-align:left">Module (Subjects)</th><th colspan="2">Theory</th><th colspan="2">Practical</th><th colspan="2">Total</th></tr><tr><th></th><th></th><th>Max</th><th>Obt.</th><th>Max</th><th>Obt.</th><th>Max</th><th>Obt.</th></tr></thead><tbody>${rows}<tr class="total"><td colspan="2">GRAND TOTAL</td><td>${totals.theoryTotal}</td><td>${totals.theoryObtained}</td><td>${totals.practicalTotal}</td><td>${totals.practicalObtained}</td><td>${totals.total}</td><td>${totals.obtained}</td></tr></tbody></table></div>
<div class="result"><div>Percentage<strong>${totals.percentage.toFixed(2)}%</strong></div><div>Grade<strong>${grade}</strong></div><div>Result<strong>${result}</strong></div><div>Obtained<strong>${totals.obtained}/${totals.total}</strong></div></div>

<!-- ✅ FIXED: Perfectly aligned 2-column footer with stamp on LEFT & signature on RIGHT -->
<div class="sign" style="display:flex; justify-content:space-between; align-items:flex-end; padding:2mm 15mm 2mm; margin-top:auto">
  <div style="display:flex; flex-direction:column; align-items:center; width:50mm">
    <p style="font-size:8pt; color:#555; margin-bottom:1mm">Center Stamp</p>
    <img src="${stampSrc}" alt="Stamp" style="width:28mm; height:28mm; object-fit:contain" />
  </div>
  <div style="display:flex; flex-direction:column; align-items:center; width:50mm">
    <p style="font-size:8pt; color:#555; margin-bottom:1mm">Center Signature</p>
    <div style="width:40mm; height:14mm"></div>
    <div class="line" style="border-top:1px solid #333; padding-top:1mm; font-size:8pt; color:#555; width:45mm; text-align:center">Authorised Signatory</div>
  </div>
</div>

</div></div></body></html>`
}

/**
 * Generate ID card HTML
 */
export function generateIDCardHTML(data: IDCardData): string {
  const base = getBaseUrl()
  const logoSrc = `${base}${LOGO_URL}`
  // QR contains the full verification URL so scanners open the verify page
  const verifyUrl = `${base}/verify?accountNo=${data.accountNo}`
  const qrSrc = qrUrl(verifyUrl)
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
  .id-card { width: 340px; background: white; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.12); overflow: hidden; border: 1px solid #e5e5e5; }
  .id-header { background: linear-gradient(90deg, #e8650f, #d54a08); color: white; padding: 12px; display: flex; align-items: center; gap: 12px; }
  .id-logo-circle { width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; }
  .id-logo-img { width: 28px; height: 28px; object-fit: contain; }
  .id-inst { flex: 1; }
  .id-inst-name { font-weight: bold; font-size: 14px; line-height: 1.2; color: #ffd700; }
  .id-inst-addr { font-size: 10px; opacity: 0.9; }
  .id-contact { text-align: right; font-size: 10px; opacity: 0.9; line-height: 1.3; }
  .id-body { padding: 12px; display: flex; gap: 12px; }
  .id-photo { width: 80px; height: 96px; border-radius: 4px; border: 2px solid #e8650f; overflow: hidden; background: #f3f4f6; flex-shrink: 0; }
  .id-photo img { width: 100%; height: 100%; object-fit: cover; }
  .id-photo-placeholder { width: 100%; height: 100%; background: linear-gradient(135deg, #fbbf24, #d97706); display: flex; align-items: center; justify-content: center; color: white; font-size: 24px; font-weight: bold; }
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
      <div class="id-logo-circle"><img src="${logoSrc}" alt="Logo" class="id-logo-img" /></div>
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
        ${data.image ? `<img src="${data.image}" alt="Student" />` : `<div class="id-photo-placeholder">${initials}</div>`}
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
      <div style="flex:1;"><div class="id-field"><div class="id-field-label">Course</div><div class="id-field-value">${data.courseName}</div></div></div>
      <div class="id-qr"><img src="${qrSrc}" alt="QR" /></div>
    </div>
    <div class="id-bottom">Near Leaf Store, Bangahar Patti Road, Dhanaula, Punjab. 148105</div>
  </div>
</body>
</html>`
}

/**
 * Open generated HTML in a new window and print it.
 */
export function printHTML(html: string): void {
  if (typeof window === 'undefined') return

  const printWindow = window.open('', '_blank')

  if (!printWindow) {
    alert('Please allow popups to print this document.')
    return
  }

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()

  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.focus()
      printWindow.print()
    }, 300)
  }
}
