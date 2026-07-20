'use client'

import type { CertificateData, MarksheetData } from './printTypes'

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
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  return ''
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
  const verifyUrl = `${base}/?verify=${data.certificateNo}`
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
      <div class="cert-stamp-sig">
        <div class="cert-stamp-block">
          <p class="cert-stamp-label">Center Stamp</p>
          <img src="${stampSrc}" alt="Stamp" class="cert-stamp-img" />
        </div>
        <div class="cert-sig-block">
          <p class="cert-sig-label">Center Signature</p>
          <div class="cert-sig-img"></div>
          <div class="cert-sig-line">Authorised Signatory</div>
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
  // QR contains the full verification URL so scanners open the verify page
  const verifyUrl = `${base}/?verify=${data.accountNo}`
  const qrSrc = qrUrl(verifyUrl)
  const initials = data.studentName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()

  // Course modules are authoritative. One row = one course module.
  // Exam results are matched to modules by module/exam name.
  const normalize = (value: unknown) =>
    String(value ?? '')
      .trim()
      .toLowerCase()
      .replace(/module\s*\d+\s*[:\-.]?\s*/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()

  const courseModules = (Array.isArray(data.modules) ? data.modules : [])
    .map((m: any) => {
      if (typeof m === 'string') return { name: m }
      return { name: m?.name || m?.title || m?.moduleName || '' }
    })
    .filter((m: any) => m.name)

  const latestByExam = new Map<string, NonNullable<MarksheetData['examResults']>[number]>()
  for (const r of Array.isArray(data.examResults) ? data.examResults : []) {
    const key = r.exam?.id || r.exam?.title || ''
    if (!key) continue
    const prev = latestByExam.get(key)
    if (!prev || new Date(r.takenAt || 0).getTime() > new Date(prev.takenAt || 0).getTime()) {
      latestByExam.set(key, r)
    }
  }
  const results = Array.from(latestByExam.values())
  const usedResults = new Set<any>()

  const moduleRows = courseModules.length > 0
    ? courseModules.map((m: any, i: number) => {
        const wanted = normalize(m.name)
        const result = results.find((r: any) => {
          if (usedResults.has(r)) return false
          const title = normalize(r.exam?.title)
          return title === wanted || title.includes(wanted) || wanted.includes(title)
        })
        if (result) usedResults.add(result)
        const max = result ? Number(result.exam?.totalMarks || 100) : 100
        const obtained = result ? Math.max(0, Number(result.score || 0)) : 0
        return {
          sno: i + 1,
          module: m.name,
          max,
          obtained,
          total: obtained,
          status: result?.status || 'PENDING',
        }
      })
    : results.map((r: any, i: number) => ({
        sno: i + 1,
        module: r.exam?.title || `Module ${i + 1}`,
        max: Number(r.exam?.totalMarks || 100),
        obtained: Math.max(0, Number(r.score || 0)),
        total: Math.max(0, Number(r.score || 0)),
        status: r.status || 'FAIL',
      }))

  const subjectRows = moduleRows.length > 0
    ? moduleRows.map((r: any) => `<tr>
          <td class="td-sno">${r.sno}</td>
          <td class="td-subject">${r.module}</td>
          <td>${r.max}</td>
          <td class="td-obt">${r.obtained}</td>
          <td>-</td><td>-</td>
          <td class="td-total">${r.total}</td>
        </tr>`).join('')
    : `<tr><td colspan="7" style="padding:4mm;text-align:center;color:#999;">No module results available</td></tr>`

  const grandTotal = moduleRows.reduce((sum: number, r: any) => sum + r.obtained, 0)
  const maxTotal = moduleRows.reduce((sum: number, r: any) => sum + r.max, 0) || 100
  const percentage = moduleRows.length > 0 ? Math.round((grandTotal / maxTotal) * 100) : 0
  const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : 'D'
  const result = percentage >= 40 ? 'PASS' : 'FAIL'

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Marksheet - ${data.studentName}</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: Arial, sans-serif; background: transparent; }
  .ms-page {
    width: 210mm; height: 297mm; padding: 4mm;
    background-image: url('${bgSrc}');
    background-size: 100% 100%;
    background-repeat: no-repeat;
    background-position: center;
    position: relative;
    overflow: hidden;
  }
  .ms-border {
    border: 2px solid #1a1a1a;
    height: 289mm;
    display: flex; flex-direction: column;
    position: relative; z-index: 1;
    background: transparent;
  }

  /* Orange Header */
  .ms-header {
    background: linear-gradient(180deg, #e8650f 0%, #d54a08 100%);
    padding: 4mm 6mm 3mm; text-align: center; color: #fff;
  }
  .ms-institution { font-size: 24pt; font-weight: bold; color: #ffd700; letter-spacing: 1px; margin: 0; line-height: 1.1; }
  .ms-contact { font-size: 8pt; color: #fff; margin: 1.5mm 0 2mm; }
  .ms-badges { display: flex; flex-direction: column; gap: 1mm; align-items: center; }
  .ms-badge { font-size: 7pt; color: #fff; padding: 1mm 4mm; border-radius: 1px; font-weight: 600; }
  .ms-badge-iso { background: #c0392b; }
  .ms-badge-msme { background: #6c1d2f; }

  /* Marksheet Title */
  .ms-title-bar { background: transparent; text-align: center; padding: 2mm; border-bottom: 1px solid #e8c44a; }
  .ms-title { display: inline-block; font-size: 16pt; font-weight: bold; color: #c0392b; letter-spacing: 4px; background: transparent; padding: 0 8mm; }

  /* QR / Logo / Photo Row */
  .ms-qr-logo-photo {
    display: flex; align-items: center; justify-content: space-between;
    padding: 3mm 6mm; background: transparent;
  }
  .ms-qr-box { display: flex; flex-direction: column; align-items: center; width: 28mm; }
  .ms-qr-img { width: 22mm; height: 22mm; }
  .ms-qr-label { font-size: 6.5pt; color: #555; margin-top: 1mm; }
  .ms-logo-center { display: flex; flex-direction: column; align-items: center; }
  .ms-logo-img { width: 24mm; height: 24mm; object-fit: contain; }
  .ms-logo-text { font-size: 6pt; color: #888; margin-top: 1mm; }
  .ms-photo-box {
    width: 28mm; height: 35mm; border: 1.5px solid #c0392b; border-radius: 2px;
    overflow: hidden; display: flex; align-items: center; justify-content: center; background: transparent;
  }
  .ms-photo-img { width: 100%; height: 100%; object-fit: cover; }
  .ms-photo-placeholder { font-size: 14pt; font-weight: bold; color: #ccc; }

  /* Student Details Grid */
  .ms-student-grid {
    display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm;
    padding: 3mm 6mm; background: transparent; border-top: 1px solid #e8c44a; border-bottom: 1px solid #e8c44a;
  }
  .ms-field { display: flex; flex-direction: column; margin-bottom: 1.5mm; }
  .ms-field-label { font-size: 7.5pt; color: #555; font-weight: bold; }
  .ms-field-value { font-size: 9.5pt; color: #1a1a1a; font-weight: 600; padding-bottom: 0.5mm; }

  /* Center Details */
  .ms-center-details { padding: 2mm 6mm; text-align: center; font-size: 9pt; color: #1a1a1a; }
  .ms-center-details strong { font-weight: bold; }

  /* Marks Table */
  .ms-table-section { padding: 0 6mm 3mm; }
  .ms-table-title { font-size: 11pt; font-weight: bold; color: #1a1a1a; text-align: center; margin: 1mm 0 2mm; text-decoration: underline; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; }
  th { border: 1px solid #1a1a1a; padding: 1.5mm 2mm; text-align: center; font-weight: bold; color: #1a1a1a; background: transparent; }
  td { border: 1px solid #1a1a1a; padding: 1.5mm 2mm; text-align: center; color: #333; }
  .td-sno { font-weight: bold; } .td-subject { text-align: left; }
  .td-obt { font-weight: 600; color: #1a6b1a; } .td-total { font-weight: bold; background: transparent; }
  .ms-total-row td { background: #d4a017 !important; color: #fff !important; font-weight: bold; font-size: 10pt; }
  .ms-grand-label { text-align: right !important; padding-right: 4mm !important; }

  /* Result */
  .ms-result-section { padding: 0 6mm 2mm; }
  .ms-result-box { display: flex; justify-content: space-around; padding: 3mm; background: transparent; border: 1.5px solid #d4a017; border-radius: 2px; }
  .ms-result-item { display: flex; align-items: center; gap: 2mm; }
  .ms-result-label { font-size: 10pt; font-weight: 600; color: #555; }
  .ms-result-value { font-size: 12pt; font-weight: bold; color: #1a1a1a; }
  .ms-grade-badge { display: inline-block; width: 8mm; height: 8mm; line-height: 8mm; text-align: center; background: #d4a017; color: #fff; border-radius: 50%; font-size: 11pt; }
  .ms-pass { color: #1a6b1a; font-size: 14pt; } .ms-fail { color: #c0392b; font-size: 14pt; }

  /* Stamp (LEFT) + Signature (RIGHT) */
  .ms-stamp-sig { display: flex; justify-content: space-between; align-items: flex-start; padding: 4mm 15mm 3mm; margin-top: auto; }
  .ms-stamp-block { display: flex; flex-direction: column; align-items: center; width: 55mm; }
  .ms-stamp-label { font-size: 8pt; color: #555; margin-bottom: 2mm; font-weight: 600; }
  .ms-stamp-img { width: 30mm; height: 30mm; object-fit: contain; }
  .ms-sig-block { display: flex; flex-direction: column; align-items: center; width: 55mm; }
  .ms-sig-label { font-size: 8pt; color: #555; margin-bottom: 2mm; font-weight: 600; }
  .ms-sig-text { width: 32mm; height: 18mm; }
  .ms-sig-line { border-top: 1px solid #333; margin-top: 8mm; padding-top: 1mm; font-size: 8pt; color: #555; width: 40mm; text-align: center; }

  /* Bottom Bar */
  .ms-bottom-bar { display: flex; justify-content: space-around; background: #1a1a1a; color: #fff; padding: 2.5mm 6mm; font-size: 8pt; }
  .ms-bottom-item { text-align: center; }
  .ms-bottom-label { color: #ffd700; font-size: 6.5pt; text-transform: uppercase; }
  .ms-bottom-value { color: #fff; font-weight: bold; font-family: 'Courier New', monospace; font-size: 9pt; }
</style>
</head>
<body>
  <div class="ms-page">
    <div class="ms-border">

      <!-- Orange Header -->
      <div class="ms-header">
        <h1 class="ms-institution">The Optimistic Academy</h1>
        <p class="ms-contact">DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
        <div class="ms-badges">
          <span class="ms-badge ms-badge-iso">ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span>
          <span class="ms-badge ms-badge-msme">AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span>
        </div>
      </div>

      <!-- Marksheet Title -->
      <div class="ms-title-bar">
        <span class="ms-title">MARKSHEET</span>
      </div>

      <!-- QR / Logo / Photo -->
      <div class="ms-qr-logo-photo">
        <div class="ms-qr-box">
          <img src="${qrSrc}" alt="QR" class="ms-qr-img" />
          <p class="ms-qr-label">Scan to Verify</p>
        </div>
        <div class="ms-logo-center">
          <img src="${logoSrc}" alt="Logo" class="ms-logo-img" />
          <p class="ms-logo-text">The Optimistic Academy</p>
        </div>
        <div class="ms-photo-box">
          ${data.image
            ? `<img src="${data.image}" alt="Student" class="ms-photo-img" />`
            : `<div class="ms-photo-placeholder">${initials}</div>`
          }
        </div>
      </div>

      <!-- Student Details -->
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

      <!-- Center Details -->
      <div class="ms-center-details">
        <p><strong>Center Name :</strong> The Optimistic Academy</p>
        <p><strong>Address :</strong> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p>
        <p><strong>Course Name:</strong> ${data.courseName}</p>
      </div>

      <!-- Marks Table -->
      <div class="ms-table-section">
        <h3 class="ms-table-title">Statement Of Marks</h3>
        <table>
          <thead>
            <tr>
              <th>S.No</th><th>Module</th>
              <th colspan="2">Theory</th><th colspan="2">Practical</th><th>Total</th>
            </tr>
            <tr>
              <th></th><th></th>
              <th style="font-size:7pt;">Total</th><th style="font-size:7pt;">Obt.</th>
              <th style="font-size:7pt;">Total</th><th style="font-size:7pt;">Obt.</th>
              <th></th>
            </tr>
          </thead>
          <tbody>${subjectRows}</tbody>
          <tfoot>
            <tr class="ms-total-row">
              <td colspan="5" class="ms-grand-label">GRAND TOTAL</td>
              <td>${maxTotal}</td>
              <td>${grandTotal}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Result -->
      <div class="ms-result-section">
        <div class="ms-result-box">
          <div class="ms-result-item"><span class="ms-result-label">Percentage:</span><span class="ms-result-value">${percentage}%</span></div>
          <div class="ms-result-item"><span class="ms-result-label">Grade:</span><span class="ms-result-value ms-grade-badge">${grade}</span></div>
          <div class="ms-result-item"><span class="ms-result-label">Result:</span><span class="ms-result-value ${result === 'PASS' ? 'ms-pass' : 'ms-fail'}">${result}</span></div>
        </div>
      </div>

      <!-- Stamp LEFT + Signature RIGHT -->
      <div class="ms-stamp-sig">
        <div class="ms-stamp-block">
          <p class="ms-stamp-label">Center Stamp</p>
          <img src="${stampSrc}" alt="Stamp" class="ms-stamp-img" />
        </div>
        <div class="ms-sig-block">
          <p class="ms-sig-label">Center Signature</p>
          <div class="ms-sig-text"></div>
          <div class="ms-sig-line">Authorised Signatory</div>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="ms-bottom-bar">
        <div class="ms-bottom-item">
          <div class="ms-bottom-label">Enrollment No.</div>
          <div class="ms-bottom-value">${data.accountNo}</div>
        </div>
        <div class="ms-bottom-item">
          <div class="ms-bottom-label">Certificate No.</div>
          <div class="ms-bottom-value">${data.certificateNo}</div>
        </div>
        <div class="ms-bottom-item">
          <div class="ms-bottom-label">Issue Date</div>
          <div class="ms-bottom-value">${data.issueDate}</div>
        </div>
      </div>

    </div>
  </div>
</body>
</html>`
}

/**
 * Open a new window with the given HTML and print it.
 * Waits for ALL images to load before triggering print.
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

  // Wait for all images (QR code, logos, stamp, photo) to load before printing
  const waitForImages = () => {
    const imgs = Array.from(printWindow.document.querySelectorAll('img'))
    if (imgs.length === 0) {
      // No images, print immediately
      setTimeout(() => {
        printWindow.focus()
        printWindow.print()
        setTimeout(() => printWindow.close(), 500)
      }, 500)
      return
    }

    let loadedCount = 0
    const total = imgs.length

    const checkDone = () => {
      loadedCount++
      if (loadedCount >= total) {
        // All images loaded (or failed), now print
        setTimeout(() => {
          printWindow.focus()
          printWindow.print()
          setTimeout(() => printWindow.close(), 500)
        }, 300)
      }
    }

    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) {
        // Already loaded
        checkDone()
      } else {
        img.addEventListener('load', checkDone, { once: true })
        img.addEventListener('error', checkDone, { once: true })
      }
    })

    // Safety timeout: print after 3 seconds regardless
    setTimeout(() => {
      if (loadedCount < total) {
        printWindow.focus()
        printWindow.print()
        setTimeout(() => printWindow.close(), 500)
      }
    }, 3000)
  }

  printWindow.onload = () => {
    setTimeout(waitForImages, 200)
  }
}

/**
 * Generate ID card HTML
 */
export function generateIDCardHTML(data: IDCardData): string {
  const base = getBaseUrl()
  const logoSrc = `${base}${LOGO_URL}`
  // QR contains the full verification URL so scanners open the verify page
  const verifyUrl = `${base}/?verify=${data.accountNo}`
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
