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
    // Use official custom domain in production so QR codes always point to theoptimisticacademy.in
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

export function generateCertificateHTML(data: CertificateData): string {
  const base = getBaseUrl();
  const logoSrc = `${base}${LOGO_URL}`;
  const stampSrc = `${base}${STAMP_URL}`;
  const bgSrc = `${base}/assets/cert-background.png`; const logosBannerSrc = `${base}/assets/cert-logos-clean.png`;
  const verifyUrl = `${SITE_URL}/?verify=${encodeURIComponent(data.certificateNo)}`;
  const qrSrc = qrUrl(verifyUrl);
  const initials = data.studentName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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
      position: relative; overflow: hidden;
    }
    .cert-border {
      border: 2px solid #1a1a1a; height: 289mm;
      display: flex; flex-direction: column;
      position: relative; z-index: 1; background: transparent;
    }
    .cert-header {
      background: linear-gradient(180deg, #e8650f 0%, #d54a08 100%);
      padding: 3mm 6mm 2mm; text-align: center; color: #fff;
    }
    .cert-institution { font-size: 24pt; font-weight: bold; color: #ffd700; letter-spacing: 1px; margin: 0; line-height: 1.1; }
    .cert-contact { font-size: 7.5pt; color: #fff; margin: 1mm 0 1.5mm; letter-spacing: 0.3px; }
    .cert-badges { display: flex; flex-direction: column; gap: 0.8mm; align-items: center; }
    .cert-badge { font-size: 6.5pt; color: #fff; padding: 0.8mm 4mm; border-radius: 1px; font-weight: 600; letter-spacing: 0.3px; }
    .cert-badge-iso { background: #c0392b; }
    .cert-badge-msme { background: #6c1d2f; }
    .cert-title-bar { background: #c0392b; color: #fff; text-align: center; padding: 1.5mm; margin: 0; }
    .cert-title-bar h2 { font-size: 16pt; font-weight: bold; letter-spacing: 5px; margin: 0; }
    .cert-qr-logo-photo { display: flex; align-items: center; justify-content: space-between; padding: 2mm 6mm; position: relative; z-index: 2; background: transparent; }
    .cert-qr-box { display: flex; flex-direction: column; align-items: center; width: 28mm; }
    .cert-qr-img { width: 22mm; height: 22mm; }
    .cert-qr-label { font-size: 6.5pt; color: #555; margin-top: 1mm; text-align: center; }
    .cert-logo-center { display: flex; flex-direction: column; align-items: center; }
    .cert-logo-img { width: 26mm; height: 26mm; object-fit: contain; position: relative; z-index: 3; }
    .cert-logo-text { font-size: 6pt; color: #888; margin-top: 1mm; }
    .cert-photo-box {
      width: 28mm; height: 35mm; border: 1.5px solid #c0392b; border-radius: 2px;
      overflow: hidden; display: flex; align-items: center; justify-content: center; background: transparent;
    }
    .cert-photo-img { width: 100%; height: 100%; object-fit: cover; }
    .cert-photo-placeholder { font-size: 14pt; font-weight: bold; color: #ccc; }
    .cert-numbers-row {
      display: flex; justify-content: space-between; padding: 1.5mm 6mm;
      font-size: 8.5pt; font-weight: bold;
      border-top: 1.5px solid #d4a017; border-bottom: 1.5px solid #d4a017;
      background: transparent;
    }
    .cert-enrollment, .cert-serial { color: #1a1a1a; }
    .cert-body {
      flex: 1; padding: 3mm 10mm; text-align: center;
      display: flex; flex-direction: column; justify-content: center;
      position: relative; z-index: 2; background: transparent;
    }
    .cert-subtitle { font-size: 12pt; font-weight: bold; color: #1a1a1a; margin-bottom: 2mm; letter-spacing: 2px; }
    .cert-intro { font-size: 10pt; color: #333; margin: 0.5mm 0; line-height: 1.4; }
    .cert-student-name {
      font-size: 20pt; font-weight: bold; color: #1a1a1a;
      margin: 2mm 0; padding-bottom: 1.5mm;
      border-bottom: 1.5px solid #d4a017; display: inline-block;
    }
    .cert-body-text { font-size: 10pt; color: #333; line-height: 1.5; margin: 1mm 0; text-align: justify; }
    .cert-body-text strong { color: #1a1a1a; }
    .cert-course-name, .cert-grade-text { color: #c0392b; font-weight: bold; }
    .cert-feature-badges { display: flex; justify-content: center; align-items: center; padding: 1mm 4mm 4mm; background: transparent; flex-shrink: 0; }
    .cert-stamp-sig {
      display: flex; justify-content: space-between; align-items: flex-end;
      padding: 3mm 15mm 4mm; margin-top: auto; flex-shrink: 0;
      background: transparent;
    }
    .cert-stamp-block { display: flex; flex-direction: column; align-items: center; width: 55mm; }
    .cert-stamp-label { font-size: 7.5pt; color: #444; margin-bottom: 1.5mm; font-weight: 600; }
    .cert-stamp-img { width: 28mm; height: 28mm; object-fit: contain; position: relative; z-index: 3; }
    .cert-sig-block { display: flex; flex-direction: column; align-items: center; width: 55mm; }
    .cert-sig-label { font-size: 7.5pt; color: #444; margin-bottom: 1.5mm; font-weight: 600; }
    .cert-sig-img { width: 40mm; height: 14mm; display: flex; align-items: flex-end; justify-content: center; }
    .cert-sig-line {
      border-top: 1.5px solid #1a1a1a; margin-top: 2mm; padding-top: 1mm;
      font-size: 8pt; color: #1a1a1a; width: 45mm; text-align: center; font-weight: 600;
    }
    .cert-bottom-bar {
      display: flex; justify-content: space-around; background: #1a1a1a;
      color: #fff; padding: 2mm 6mm; font-size: 7.5pt; margin-top: auto;
    }
    .cert-bottom-item { text-align: center; }
    .cert-bottom-label { color: #ffd700; font-size: 6pt; text-transform: uppercase; letter-spacing: 0.5px; }
    .cert-bottom-value { color: #fff; font-weight: bold; font-family: 'Courier New', monospace; font-size: 8.5pt; }
  </style>
</head>
<body>
  <div class="cert-page">
    <div class="cert-border">
      <div class="cert-header">
        <h1 class="cert-institution">The Optimistic Academy</h1>
        <p class="cert-contact">DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
        <div class="cert-badges">
          <span class="cert-badge cert-badge-iso">ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span>
          <span class="cert-badge cert-badge-msme">AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span>
        </div>
      </div>

      <div class="cert-title-bar"><h2>CERTIFICATE</h2></div>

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
          ${data.image ? `<img src="${data.image}" alt="Student" class="cert-photo-img" />` : `<div class="cert-photo-placeholder">${initials}</div>`}
        </div>
      </div>

      <div class="cert-numbers-row">
        <span class="cert-enrollment">Enrollment ${data.accountNo}</span>
        <span class="cert-serial">Serial No. ${data.certificateNo}</span>
      </div>

      <div class="cert-body">
        <p class="cert-subtitle">Certificate Of Completion</p>
        <p class="cert-intro">This is to certify that</p>
        <div><span class="cert-student-name">${data.studentName}</span></div>
        <p class="cert-body-text">
          S/o, D/o <strong>${data.fatherName}</strong> has successfully completed the <strong>${data.courseGroup}</strong> course in <span class="cert-course-name">${data.courseName}</span> (Duration: ${data.duration} Days / ${Math.round(data.duration / 30)} Months) and has been awarded Grade <span class="cert-grade-text">${data.grade}</span>.
        </p>
        <p class="cert-body-text">
          This certificate is awarded in recognition of successful completion of the course requirements as set forth by <strong>The Optimistic Academy</strong>.
        </p>
      </div>

      <div class="cert-feature-badges">
        <img src="${logosBannerSrc}" alt="Certification Badges" style="width: 100%; max-width: 175mm; max-height: 35mm; height: auto; object-fit: contain;" />
      </div>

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
  const logoSrc = `${base}${LOGO_URL}`; const stampSrc = `${base}${STAMP_URL}`; const bgSrc = `${base}/assets/cert-background.png`;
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
  const grade = totals.grade;
  const result = totals.result;

  const rows = data.modules.length > 0
    ? data.modules
        .map((module, index) => {
          const m = moduleMarks[module.name] || {
            theoryTotal: 0,
            theoryObtained: 0,
            practicalTotal: 0,
            practicalObtained: 0,
          };
          return `<tr>
            <td>${index + 1}</td>
            <td class="sub-col"><b>${module.name}</b>${module.subjects.length ? ` (${module.subjects.join(', ')})` : ''}</td>
            <td>${m.theoryTotal}</td>
            <td><b>${m.theoryObtained}</b></td>
            <td>${m.practicalTotal}</td>
            <td><b>${m.practicalObtained}</b></td>
            <td>${m.theoryTotal + m.practicalTotal}</td>
            <td><b>${m.theoryObtained + m.practicalObtained}</b></td>
