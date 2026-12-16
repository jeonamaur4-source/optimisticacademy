'use client';

import type { CertificateData, MarksheetData } from './printTypes';
import { buildModuleMarks, calculateMarksheetTotals } from './resultMarks';

const LOGO_URL = '/assets/logo-final.png';
const STAMP_URL = '/assets/stamp.png';
const SITE_URL = 'https://theoptimisticacademy.in';

export type IDCardData = {
  studentName: string;
  fatherName: string;
  accountNo: string;
  dob: string;
  admissionDate: string;
  courseName: string;
  image?: string | null;
};

function getBaseUrl() {
  if (typeof window !== 'undefined' && window.location.origin) {
    if (
      window.location.hostname.includes('theoptimisticacademy.in') ||
      window.location.hostname.includes('vercel.app')
    ) {
      return SITE_URL;
    }
    return window.location.origin;
  }
  return SITE_URL;
}

function qrUrl(data: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=1&data=${encodeURIComponent(data)}`;
}

// Course period (admission date + course duration), shown in the certificate paragraph
function coursePeriodHTML(admissionDate?: string | null, durationDays?: number | string | null): string {
  if (!admissionDate) return ''
  const text = String(admissionDate).trim()
  let start: Date | null = null
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) {
    start = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  } else {
    const d = new Date(text)
    if (!isNaN(d.getTime())) start = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  }
  if (!start || isNaN(start.getTime())) return ''
  const end = new Date(start.getTime() + (Number(durationDays) || 0) * 86400000)
  const fmt = (d: Date) =>
    `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`
  return ` from <strong>${fmt(start)}</strong> to <strong>${fmt(end)}</strong>`
}

export function generateCertificateHTML(data: CertificateData): string {
  const base = getBaseUrl();
  const logoSrc = `${base}${LOGO_URL}`;
  const stampSrc = `${base}${STAMP_URL}`;
  const bgSrc = `${base}/assets/cert-background.png`;
  const logosBannerSrc = `${base}/assets/cert-logos-clean.png`;
  const verifyUrl = `${SITE_URL}/?verify=${encodeURIComponent(data.certificateNo)}`;
  const qrSrc = qrUrl(verifyUrl);
  const initials = data.studentName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Certificate - ${data.studentName}</title>
  <style>
    @page { size: A4 landscape; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 297mm;
      height: 210mm;
      font-family: Arial, Helvetica, sans-serif;
      background: #fff;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      overflow: hidden;
    }
    .cert-wrapper {
      width: 297mm;
      height: 210mm;
      padding: 4mm;
      position: relative;
      overflow: hidden;
      background: #fff;
    }
    .cert-bg-img {
      position: absolute;
      inset: 4mm;
      width: calc(100% - 8mm);
      height: calc(100% - 8mm);
      object-fit: fill;
      z-index: 0;
      pointer-events: none;
    }
    .cert-border {
      border: 2px solid #1a1a1a;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      z-index: 1;
      background: transparent;
    }
    .cert-header {
      background: linear-gradient(180deg, #e8650f 0%, #d54a08 100%);
      padding: 3mm 6mm 2mm;
      text-align: center;
      color: #fff;
    }
    .cert-institution {
      font-size: 24pt;
      font-weight: bold;
      color: #ffd700;
      letter-spacing: 1px;
      margin: 0;
      line-height: 1.1;
    }
    .cert-contact {
      font-size: 7.5pt;
      color: #fff;
      margin: 1mm 0 1.5mm;
      letter-spacing: 0.3px;
    }
    .cert-badges {
      display: flex;
      flex-direction: column;
      gap: 0.8mm;
      align-items: center;
    }
    .cert-badge {
      font-size: 6.5pt;
      color: #fff;
      padding: 0.8mm 4mm;
      border-radius: 1px;
      font-weight: 600;
      letter-spacing: 0.3px;
    }
    .cert-badge-iso { background: #c0392b; }
    .cert-badge-msme { background: #6c1d2f; }
    .cert-title-bar {
      background: #c0392b;
      color: #fff;
      text-align: center;
      padding: 1.5mm;
      margin: 0;
    }
    .cert-title-bar h2 {
      font-size: 16pt;
      font-weight: bold;
      letter-spacing: 5px;
      margin: 0;
    }
    .cert-qr-logo-photo {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2mm 6mm;
      position: relative;
      z-index: 2;
      background: transparent;
    }
    .cert-qr-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 28mm;
    }
    .cert-qr-img { width: 22mm; height: 22mm; }
    .cert-qr-label { font-size: 6.5pt; color: #555; margin-top: 1mm; text-align: center; }
    .cert-logo-center { display: flex; flex-direction: column; align-items: center; }
    .cert-logo-img { width: 26mm; height: 26mm; object-fit: contain; position: relative; z-index: 3; }
    .cert-logo-text { font-size: 6pt; color: #888; margin-top: 1mm; }
    .cert-photo-box {
      width: 28mm;
      height: 35mm;
      border: 1.5px solid #c0392b;
      border-radius: 2px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
    }
    .cert-photo-img { width: 100%; height: 100%; object-fit: cover; }
    .cert-photo-placeholder { font-size: 14pt; font-weight: bold; color: #ccc; }
    .cert-numbers-row {
      display: flex;
      justify-content: space-between;
      padding: 1.5mm 6mm;
      font-size: 8.5pt;
      font-weight: bold;
      border-top: 1.5px solid #d4a017;
      border-bottom: 1.5px solid #d4a017;
      background: transparent;
    }
    .cert-enrollment, .cert-serial { color: #1a1a1a; }
    .cert-body {
      flex: 1;
      padding: 3mm 10mm;
      text-align: center;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      z-index: 2;
      background: transparent;
    }
    .cert-subtitle {
      font-size: 12pt;
      font-weight: bold;
      color: #1a1a1a;
      margin-bottom: 2mm;
      letter-spacing: 2px;
    }
    .cert-intro { font-size: 10pt; color: #333; margin: 0.5mm 0; line-height: 1.4; }
    .cert-student-name {
      font-size: 20pt;
      font-weight: bold;
      color: #1a1a1a;
      margin: 2mm 0;
      padding-bottom: 1.5mm;
      border-bottom: 1.5px solid #d4a017;
      display: inline-block;
    }
    .cert-body-text {
      font-size: 9.5pt;
      color: #333;
      line-height: 1.55;
      margin: 1.5mm auto;
      text-align: center;
      max-width: 245mm;
    }
    .cert-body-text strong { color: #1a1a1a; }
    .cert-course-name, .cert-grade-text { color: #c0392b; font-weight: bold; }
    .cert-feature-badges {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 1mm 4mm 4mm;
      background: transparent;
      flex-shrink: 0;
    }
    .cert-stamp-sig {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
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
    .cert-sig-img { width: 40mm; height: 14mm; display: flex; align-items: flex-end; justify-content: center; }
    .cert-sig-line {
      border-top: 1.5px solid #1a1a1a;
      margin-top: 2mm;
      padding-top: 1mm;
      font-size: 8pt;
      color: #1a1a1a;
      width: 45mm;
      text-align: center;
      font-weight: 600;
    }
    .cert-bottom-bar {
      display: flex;
      justify-content: space-around;
      background: #1a1a1a;
      color: #fff;
      padding: 2mm 6mm;
      font-size: 7.5pt;
      margin-top: auto;
    }
    .cert-bottom-item { text-align: center; }
    .cert-bottom-label { color: #ffd700; font-size: 6pt; text-transform: uppercase; letter-spacing: 0.5px; }
    .cert-bottom-value { font-weight: bold; font-family: 'Courier New', monospace; font-size: 8.5pt; }
  </style>
</head>
<body>
  <div class="cert-wrapper">
    <img class="cert-bg-img" src="${bgSrc}" alt="" />
    <div class="cert-border">
      <div class="cert-header">
        <h1 class="cert-institution">The Optimistic Academy</h1>
        <p class="cert-contact">DHANAULA, PUNJAB, 148105 | PHONE NO: 9217521029 | EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
        <div class="cert-badges">
          <div class="cert-badge cert-badge-iso">AN ISO 9001:2015 CERTIFIED INSTITUTION</div>
          <div class="cert-badge cert-badge-msme">REGISTERED UNDER MINISTRY OF MICRO, SMALL &amp; MEDIUM ENTERPRISES (MSME) GOVT. OF INDIA</div>
        </div>
      </div>
      <div class="cert-title-bar"><h2>CERTIFICATE</h2></div>
      <div class="cert-qr-logo-photo">
        <div class="cert-qr-box">
          <img class="cert-qr-img" src="${qrSrc}" alt="QR Code" />
          <p class="cert-qr-label">Scan to Verify</p>
        </div>
        <div class="cert-logo-center">
          <img class="cert-logo-img" src="${logoSrc}" alt="Logo" />
          <p class="cert-logo-text">The Optimistic Academy</p>
        </div>
        <div class="cert-photo-box">
          ${data.image ? `<img class="cert-photo-img" src="${data.image}" alt="Student" />` : `<div class="cert-photo-placeholder">${initials}</div>`}
        </div>
      </div>
      <div class="cert-numbers-row">
        <div class="cert-enrollment">Enrollment ${data.accountNo}</div>
        <div class="cert-serial">Serial No. ${data.certificateNo}</div>
      </div>
      <div class="cert-body">
        <div class="cert-subtitle">Certificate Of Completion</div>
        <p class="cert-intro">This is to certify that</p>
        <div><span class="cert-student-name">${data.studentName}</span></div>
        <p class="cert-body-text">
          S/o, D/o <strong>${data.fatherName}</strong> has successfully completed the <strong>${data.courseGroup}</strong> course in <span class="cert-course-name">${data.courseName}</span>${coursePeriodHTML(data.admissionDate, data.duration)}<br />(Duration: ${data.duration} Days / ${Math.round(data.duration / 30)} Months) and has been awarded Grade <span class="cert-grade-text">${data.grade}</span>.
        </p>
        <p class="cert-body-text">
          This certificate is awarded in recognition of successful completion of the course requirements as set forth by <strong>The Optimistic Academy</strong>.
        </p>
      </div>
      <div class="cert-feature-badges">
        <img src="${logosBannerSrc}" alt="Features" style="max-height:11mm;width:auto;max-width:92%;object-fit:contain;" />
      </div>
      <div class="cert-stamp-sig">
        <div class="cert-stamp-block">
          <p class="cert-stamp-label">Center Stamp</p>
          <img class="cert-stamp-img" src="${stampSrc}" alt="Stamp" />
        </div>
        <div class="cert-sig-block">
          <p class="cert-sig-label">Center Signature</p>
          <div class="cert-sig-img"></div>
          <div class="cert-sig-line">Authorised Signatory</div>
        </div>
      </div>
      <div class="cert-bottom-bar">
        <div class="cert-bottom-item"><div class="cert-bottom-label">Enrollment No.</div><div class="cert-bottom-value">${data.accountNo}</div></div>
        <div class="cert-bottom-item"><div class="cert-bottom-label">Certificate No.</div><div class="cert-bottom-value">${data.certificateNo}</div></div>
        <div class="cert-bottom-item"><div class="cert-bottom-label">Issue Date</div><div class="cert-bottom-value">${data.issueDate}</div></div>
      </div>
    </div>
  </div>
</body>
</html>`;
}
export function generateMarksheetHTML(data: MarksheetData): string {
  const base = getBaseUrl();
  const logoSrc = `${base}${LOGO_URL}`;
  const stampSrc = `${base}${STAMP_URL}`;
  const bgSrc = `${base}/assets/cert-background.png`;
  const verifyUrl = `${SITE_URL}/?verify=${encodeURIComponent(data.certificateNo)}`;
  const qrSrc = qrUrl(verifyUrl);
  const initials = data.studentName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const moduleMarks = data.moduleMarks || buildModuleMarks(data.modules, data.result);
  const totals = calculateMarksheetTotals(moduleMarks);

  const moduleRows = data.modules
    .map((mod, idx) => {
      const m = moduleMarks[mod.name] || {
        theoryTotal: 0,
        theoryObtained: 0,
        practicalTotal: 0,
        practicalObtained: 0,
      };
      const subjectText = mod.subjects.length > 0 ? ` (${mod.subjects.join(', ')})` : '';
      return `
      <tr>
        <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #222;padding:1.4mm 2mm;text-align:left;line-height:1.25;"><b>${mod.name}</b>${subjectText}</td>
        <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${m.theoryTotal}</td>
        <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;font-weight:bold;">${m.theoryObtained}</td>
        <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${m.practicalTotal}</td>
        <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;font-weight:bold;">${m.practicalObtained}</td>
        <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${m.theoryTotal + m.practicalTotal}</td>
        <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;font-weight:bold;">${m.theoryObtained + m.practicalObtained}</td>
      </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Marksheet - ${data.studentName}</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 210mm;
      height: 297mm;
      font-family: Arial, Helvetica, sans-serif;
      background: #fff;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      overflow: hidden;
    }
    .ms-wrapper {
      width: 210mm;
      height: 297mm;
      padding: 4mm;
      position: relative;
      overflow: hidden;
      background: #fff;
    }
    .ms-bg-img {
      position: absolute;
      inset: 4mm;
      width: calc(100% - 8mm);
      height: calc(100% - 8mm);
      object-fit: fill;
      z-index: 0;
      pointer-events: none;
    }
    .ms-border {
      height: 100%;
      border: 2px solid #1a1a1a;
      display: flex;
      flex-direction: column;
      background: rgba(255,255,255,0.55);
      position: relative;
      z-index: 1;
    }
  </style>
</head>
<body>
  <div class="ms-wrapper">
    <img class="ms-bg-img" src="${bgSrc}" alt="" />
    <div class="ms-border">
      <div style="background:linear-gradient(180deg,#e8650f,#d54a08);padding:3.5mm 6mm 3mm;text-align:center;color:#fff;">
        <h1 style="font-size:23pt;color:#ffd700;margin:0;letter-spacing:1px;">The Optimistic Academy</h1>
        <p style="font-size:7.5pt;margin:1.2mm 0 2mm;">DHANAULA, PUNJAB, 148105 | PHONE: 9217521029 | EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
        <span style="font-size:7pt;background:#6c1d2f;padding:0.8mm 4mm;font-weight:600;display:inline-block;">ISO 9001:2015 CERTIFIED INSTITUTION</span>
      </div>
      <div style="text-align:center;padding:1.8mm;border-bottom:1px solid #e8c44a;">
        <span style="font-size:15pt;font-weight:bold;color:#c0392b;letter-spacing:4px;">MARKSHEET</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:2.5mm 6mm;">
        <div style="width:28mm;text-align:center;">
          <img src="${qrSrc}" alt="QR" style="width:21mm;height:21mm;display:block;margin:0 auto;" />
          <div style="font-size:6.5pt;color:#555;margin-top:0.5mm;">Scan to Verify</div>
        </div>
        <img src="${logoSrc}" alt="Logo" style="width:23mm;height:23mm;object-fit:contain;" />
        <div style="width:26mm;height:33mm;border:1.5px solid #c0392b;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#f9f9f9;">
          ${data.image ? `<img src="${data.image}" alt="Student" style="width:100%;height:100%;object-fit:cover;" />` : `<span style="font-size:14pt;font-weight:bold;color:#ccc;">${initials}</span>`}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:2.5mm;padding:2.5mm 6mm;border-top:1px solid #e8c44a;border-bottom:1px solid #e8c44a;font-size:8.5pt;line-height:1.35;">
        <div>
          <b>Name of Student:</b><div style="margin-bottom:1mm;">${data.studentName}</div>
          <b>Enrollment No.:</b><div style="margin-bottom:1mm;">${data.accountNo}</div>
          <b>Duration:</b><div>${Math.round(data.duration / 30)} Months</div>
        </div>
        <div>
          <b>Father's Name:</b><div style="margin-bottom:1mm;">${data.fatherName}</div>
          <b>Certificate No.:</b><div style="margin-bottom:1mm;">${data.certificateNo}</div>
          <b>Issue Date:</b><div>${data.issueDate}</div>
        </div>
        <div>
          <b>Date Of Birth:</b><div style="margin-bottom:1mm;">${data.dob || '-'}</div>
          <b>Admission Date:</b><div style="margin-bottom:1mm;">${data.admissionDate}</div>
          <b>Session:</b><div>${new Date().getFullYear()}-${new Date().getFullYear() + 1}</div>
        </div>
      </div>
      <div style="padding:2mm 6mm;text-align:center;font-size:8.5pt;line-height:1.35;">
        <p><strong>Center Name:</strong> The Optimistic Academy</p>
        <p><strong>Address:</strong> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p>
        <p><strong>Course Name:</strong> ${data.courseName}</p>
      </div>
      <div style="padding:0 6mm 2mm;">
        <h3 style="font-size:10.5pt;text-align:center;margin:1mm 0 1.5mm;text-decoration:underline;">Statement Of Marks</h3>
        <table style="width:100%;border-collapse:collapse;font-size:7.8pt;table-layout:fixed;">
          <colgroup>
            <col style="width:6%;" />
            <col style="width:46%;" />
            <col style="width:8%;" />
            <col style="width:8%;" />
            <col style="width:8%;" />
            <col style="width:8%;" />
            <col style="width:8%;" />
            <col style="width:8%;" />
          </colgroup>
          <thead>
            <tr style="background:#f5efe0;">
              <th rowspan="2" style="border:1px solid #222;padding:1.4mm 1mm;">S.No</th>
              <th rowspan="2" style="border:1px solid #222;padding:1.4mm 2mm;text-align:left;">Module (Subjects)</th>
              <th colspan="2" style="border:1px solid #222;padding:1.4mm 1mm;">Theory</th>
              <th colspan="2" style="border:1px solid #222;padding:1.4mm 1mm;">Practical</th>
              <th colspan="2" style="border:1px solid #222;padding:1.4mm 1mm;">Total</th>
            </tr>
            <tr style="background:#faf6eb;font-size:7.2pt;">
              <th style="border:1px solid #222;padding:1mm;">Max</th>
              <th style="border:1px solid #222;padding:1mm;">Obt.</th>
              <th style="border:1px solid #222;padding:1mm;">Max</th>
              <th style="border:1px solid #222;padding:1mm;">Obt.</th>
              <th style="border:1px solid #222;padding:1mm;">Max</th>
              <th style="border:1px solid #222;padding:1mm;">Obt.</th>
            </tr>
          </thead>
          <tbody>
            ${moduleRows}
            <tr style="font-weight:bold;background:#fff2dc;">
              <td colspan="2" style="border:1px solid #222;padding:1.4mm 3mm;text-align:right;">GRAND TOTAL</td>
              <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${totals.theoryTotal}</td>
              <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${totals.theoryObtained}</td>
              <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${totals.practicalTotal}</td>
              <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${totals.practicalObtained}</td>
              <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${totals.total}</td>
              <td style="border:1px solid #222;padding:1.4mm 1mm;text-align:center;">${totals.obtained}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);padding:2.5mm 6mm;border-top:1px solid #e8c44a;border-bottom:1px solid #e8c44a;text-align:center;font-size:8pt;background:rgba(255,255,255,0.7);">
        <div>Percentage<strong style="display:block;font-size:12pt;">${totals.percentage.toFixed(2)}%</strong></div>
        <div>Grade<strong style="display:block;font-size:12pt;">${totals.grade}</strong></div>
        <div>Result<strong style="display:block;font-size:12pt;color:${totals.result === 'PASS' ? '#16803c' : '#b42318'};">${totals.result}</strong></div>
        <div>Obtained<strong style="display:block;font-size:12pt;">${totals.obtained}/${totals.total}</strong></div>
      </div>
      <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;padding:3mm 12mm 4mm;font-size:8pt;">
        <div style="display:flex;flex-direction:column;align-items:center;width:48mm;">
          <img src="${stampSrc}" alt="Stamp" style="width:26mm;height:26mm;object-fit:contain;margin-bottom:1mm;" />
          <span style="color:#333;font-weight:600;">Center Stamp</span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;width:55mm;">
          <div style="height:20mm;display:flex;align-items:flex-end;justify-content:center;padding-bottom:1.5mm;font-weight:bold;font-size:9.5pt;">AUTHORIZED SIGNATORY</div>
          <div style="border-top:1px solid #333;width:100%;padding-top:1.5mm;text-align:center;font-weight:600;color:#333;">The Optimistic Academy</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function generateIDCardHTML(data: IDCardData): string {
  const base = getBaseUrl();
  const logoSrc = `${base}${LOGO_URL}`;
  const verifyUrl = `${SITE_URL}/?verify=${encodeURIComponent(data.accountNo)}`;
  const qrSrc = qrUrl(verifyUrl);
  const initials = data.studentName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>ID Card - ${data.studentName}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, Helvetica, sans-serif; display: flex; justify-content: center; padding-top: 10mm; }
    .id-card {
      width: 54mm;
      height: 86mm;
      border: 1.5px solid #d54a08;
      border-radius: 3mm;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #fff;
    }
    .id-header {
      background: linear-gradient(135deg, #e8650f, #d54a08);
      color: #fff;
      padding: 2.5mm 2mm;
      text-align: center;
    }
    .id-header img { width: 8mm; height: 8mm; object-fit: contain; margin-bottom: 0.5mm; }
    .id-header h1 { font-size: 8.5pt; color: #ffd700; margin: 0; }
    .id-header p { font-size: 5pt; opacity: 0.95; }
    .id-tag { background: #1a1a1a; color: #ffd700; text-align: center; font-size: 6.5pt; font-weight: bold; padding: 0.8mm; letter-spacing: 1px; }
    .id-photo-wrap { display: flex; justify-content: center; padding: 2.5mm 0 1.5mm; }
    .id-photo { width: 18mm; height: 22mm; border: 1px solid #d54a08; border-radius: 1.5mm; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #f5f5f5; }
    .id-photo img { width: 100%; height: 100%; object-fit: cover; }
    .id-name { text-align: center; font-size: 9pt; font-weight: bold; color: #1a1a1a; padding: 0 2mm; }
    .id-details { padding: 1.5mm 3mm; font-size: 6pt; line-height: 1.45; color: #333; flex: 1; }
    .id-details div { display: flex; justify-content: space-between; border-bottom: 0.5px dashed #eee; padding: 0.4mm 0; }
    .id-footer { display: flex; align-items: center; justify-content: space-between; padding: 1.5mm 3mm; background: #fff7ed; border-top: 1px solid #fed7aa; }
    .id-footer img { width: 11mm; height: 11mm; }
    .id-footer span { font-size: 5.5pt; color: #9a3412; font-weight: bold; text-align: right; }
  </style>
</head>
<body>
  <div class="id-card">
    <div class="id-header">
      <img src="${logoSrc}" alt="Logo" />
      <h1>The Optimistic Academy</h1>
      <p>Dhanaula, Punjab - 148105 | Ph: 9217521029</p>
    </div>
    <div class="id-tag">STUDENT IDENTITY CARD</div>
    <div class="id-photo-wrap">
      <div class="id-photo">
        ${data.image ? `<img src="${data.image}" alt="Student" />` : `<span style="font-weight:bold;color:#bbb;">${initials}</span>`}
      </div>
    </div>
    <div class="id-name">${data.studentName}</div>
    <div class="id-details">
      <div><b>Father:</b> <span>${data.fatherName}</span></div>
      <div><b>Enroll No:</b> <span>${data.accountNo}</span></div>
      <div><b>Course:</b> <span>${data.courseName}</span></div>
      <div><b>DOB:</b> <span>${data.dob || '-'}</span></div>
      <div><b>Admission:</b> <span>${data.admissionDate}</span></div>
    </div>
    <div class="id-footer">
      <img src="${qrSrc}" alt="QR" />
      <span>Valid Student ID<br/>Scan to Verify</span>
    </div>
  </div>
</body>
</html>`;
}

export function printHTML(htmlContent: string) {
  const existing = document.getElementById('__oa_print_frame__');
  if (existing) existing.remove();

  const iframe = document.createElement('iframe');
  iframe.id = '__oa_print_frame__';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    alert('Unable to initialize print frame.');
    return;
  }

  doc.open();
  doc.write(htmlContent);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.print();
    }
    setTimeout(() => {
      iframe.remove();
    }, 1500);
  };

  const images = Array.from(doc.images);
  if (images.length === 0) {
    setTimeout(triggerPrint, 250);
    return;
  }

  let loadedCount = 0;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    setTimeout(triggerPrint, 200);
  };

  images.forEach((img) => {
    if (img.complete) {
      loadedCount++;
      if (loadedCount >= images.length) finish();
    } else {
      img.onload = () => {
        loadedCount++;
        if (loadedCount >= images.length) finish();
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount >= images.length) finish();
      };
    }
  });

  setTimeout(finish, 3000);
}
