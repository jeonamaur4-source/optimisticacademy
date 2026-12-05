'use client';

import type { CertificateData, MarksheetData } from './printTypes';
import { buildModuleMarks, calculateMarksheetTotals } from './resultMarks';

const LOGO_URL = '/assets/logo-final.png';
const STAMP_URL = '/assets/stamp.png';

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
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

function qrUrl(data: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=1&data=${encodeURIComponent(data)}`;
}

export function generateCertificateHTML(data: CertificateData): string {
  const base = getBaseUrl();
  const logoSrc = `${base}${LOGO_URL}`;
  const stampSrc = `${base}${STAMP_URL}`;
  const bgSrc = `${base}/assets/cert-background.png`;
  const logosBannerSrc = `${base}/assets/cert-logos-clean.png`;
  const verifyUrl = `${base}/?verify=${data.certificateNo}`;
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
      position: relative;
      overflow: hidden;
    }
    .cert-border {
      border: 2px solid #1a1a1a;
      height: 289mm;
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
      width: 28mm; height: 35mm;
      border: 1.5px solid #c0392b; border-radius: 2px;
      overflow: hidden; display: flex; align-items: center; justify-content: center;
      background: transparent;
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
      padding: 3mm 15mm 4mm; margin-top: auto; flex-shrink: 0; background: transparent;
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
      display: flex; justify-content: space-around; background: #1a1a1a; color: #fff;
      padding: 2mm 6mm; font-size: 7.5pt; margin-top: auto;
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
  const logoSrc = `${base}${LOGO_URL}`;
  const stampSrc = `${base}${STAMP_URL}`;
  const bgSrc = `${base}/assets/cert-background.png`;
  const verifyUrl = `${base}/?verify=${encodeURIComponent(data.certificateNo)}`;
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

  const rows =
    data.modules.length > 0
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
            </tr>`;
          })
          .join('')
      : `<tr><td colspan="8">No modules defined</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Marksheet - ${data.studentName}</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    html, body {
      width: 210mm;
      height: 297mm;
      overflow: hidden;
      font-family: Arial, 'Helvetica', sans-serif;
      background: #fff;
    }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 4mm;
      position: relative;
      overflow: hidden;
      background-image: url('${bgSrc}');
      background-size: 100% 100%;
      background-repeat: no-repeat;
      background-position: center;
    }
    .bg-img {
      position: absolute;
      top: 0;
      left: 0;
      width: 210mm;
      height: 297mm;
      object-fit: fill;
      z-index: 0;
      pointer-events: none;
    }
    .border {
      height: 289mm;
      border: 2px solid #1a1a1a;
      background: rgba(255, 255, 255, 0.35);
      display: flex;
      flex-direction: column;
      position: relative;
      z-index: 1;
    }
    .header {
      background: linear-gradient(180deg, #e8650f 0%, #d54a08 100%);
      padding: 3.5mm 6mm 2.8mm;
      text-align: center;
      color: #fff;
    }
    .header h1 {
      font-size: 23pt;
      color: #ffd700;
      margin: 0;
      letter-spacing: 1px;
      line-height: 1.1;
    }
    .header p {
      font-size: 7.5pt;
      margin: 1.2mm 0 1.8mm;
      letter-spacing: 0.3px;
    }
    .badges {
      display: flex;
      flex-direction: column;
      gap: 0.8mm;
      align-items: center;
    }
    .badge-iso {
      font-size: 6.5pt;
      background: #c0392b;
      color: #fff;
      padding: 0.7mm 4mm;
      font-weight: 600;
    }
    .badge-msme {
      font-size: 6.5pt;
      background: #6c1d2f;
      color: #fff;
      padding: 0.7mm 4mm;
      font-weight: 600;
    }
    .title {
      text-align: center;
      padding: 1.8mm;
      border-bottom: 1.5px solid #d4a017;
      font-size: 16pt;
      font-weight: bold;
      color: #c0392b;
      letter-spacing: 4px;
      background: transparent;
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2.5mm 6mm;
      background: transparent;
    }
    .qr-wrap {
      width: 28mm;
      text-align: center;
    }
    .qr {
      width: 21mm;
      height: 21mm;
      display: block;
      margin: 0 auto;
    }
    .qr-text {
      font-size: 6.5pt;
      color: #444;
      margin-top: 0.8mm;
    }
    .logo-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .logo-img {
      width: 25mm;
      height: 25mm;
      object-fit: contain;
    }
    .photo {
      width: 27mm;
      height: 34mm;
      border: 1.5px solid #c0392b;
      border-radius: 2px;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.7);
    }
    .photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .details {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 2.5mm;
      padding: 2.5mm 6mm;
      border-top: 1.5px solid #d4a017;
      border-bottom: 1.5px solid #d4a017;
      font-size: 8.5pt;
      line-height: 1.35;
      background: transparent;
    }
    .details b {
      font-size: 7.5pt;
      color: #444;
    }
    .details div div {
      margin-bottom: 1.2mm;
      color: #111;
      font-weight: 600;
    }
    .center {
      text-align: center;
      font-size: 8.5pt;
      padding: 2mm 6mm;
      line-height: 1.4;
      background: transparent;
    }
    .marks {
      padding: 0 6mm 2mm;
      background: transparent;
    }
    .marks h3 {
      text-align: center;
      text-decoration: underline;
      font-size: 11pt;
      margin-bottom: 1.5mm;
      color: #1a1a1a;
    }
    .marks table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.8pt;
      table-layout: fixed;
      background: rgba(255, 255, 255, 0.75);
    }
    .marks th, .marks td {
      border: 1px solid #222;
      padding: 1.4mm 1mm;
      text-align: center;
      vertical-align: middle;
      white-space: nowrap;
    }
    .marks th {
      font-weight: bold;
      background: rgba(245, 239, 224, 0.9);
    }
    .marks td.sub-col {
      text-align: left;
      padding-left: 2mm;
      white-space: normal;
      word-break: break-word;
      line-height: 1.25;
    }
    .marks .total td {
      font-weight: bold;
      background: rgba(255, 242, 220, 0.95);
    }
    .result {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      padding: 2.5mm 6mm;
      border-top: 1.5px solid #d4a017;
      border-bottom: 1.5px solid #d4a017;
      text-align: center;
      font-size: 8pt;
      background: rgba(255, 255, 255, 0.55);
    }
    .result strong {
      display: block;
      font-size: 12pt;
      margin-top: 0.8mm;
      white-space: nowrap;
    }
    .sign-row {
      margin-top: auto;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding: 3mm 15mm 4mm;
      background: transparent;
    }
    .stamp-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 55mm;
    }
    .stamp-label {
      font-size: 7.5pt;
      color: #444;
      margin-bottom: 1.5mm;
      font-weight: 600;
    }
    .stamp-img {
      width: 28mm;
      height: 28mm;
      object-fit: contain;
    }
    .sig-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 55mm;
    }
    .sig-label {
      font-size: 7.5pt;
      color: #444;
      margin-bottom: 1.5mm;
      font-weight: 600;
    }
    .sig-space {
      width: 45mm;
      height: 16mm;
    }
    .sig-line {
      border-top: 1.5px solid #1a1a1a;
      margin-top: 1.5mm;
      padding-top: 1mm;
      font-size: 8pt;
      color: #1a1a1a;
      width: 48mm;
      text-align: center;
      font-weight: 600;
    }
    .bottom-bar {
      display: flex;
      justify-content: space-around;
      background: #1a1a1a;
      color: #fff;
      padding: 2mm 6mm;
      font-size: 7.5pt;
    }
    .bottom-item { text-align: center; }
    .bottom-label { color: #ffd700; font-size: 6pt; text-transform: uppercase; letter-spacing: 0.5px; }
    .bottom-value { color: #fff; font-weight: bold; font-family: 'Courier New', monospace; font-size: 8.5pt; }
  </style>
</head>
<body>
  <div class="page">
    <img src="${bgSrc}" alt="" class="bg-img" />
    <div class="border">
      <div class="header">
        <h1>The Optimistic Academy</h1>
        <p>DHANAULA, PUNJAB, 148105 &nbsp;|&nbsp; PHONE NO: 9217521029 &nbsp;|&nbsp; EMAIL: THEOPTIMISTICACADEMY@GMAIL.COM</p>
        <div class="badges">
          <span class="badge-iso">ISO 9001:2015 CERTIFIED INSTITUTION FOR QUALITY &amp; EXCELLENCE</span>
          <span class="badge-msme">AN MSME REGISTERED CENTER COMMITTED TO STANDARDIZED EDUCATION AND GROWTH</span>
        </div>
      </div>

      <div class="title">MARKSHEET</div>

      <div class="top">
        <div class="qr-wrap">
          <img class="qr" src="${qrSrc}" alt="QR" />
          <div class="qr-text">Scan to Verify</div>
        </div>
        <div class="logo-wrap">
          <img src="${logoSrc}" class="logo-img" alt="Logo" />
        </div>
        <div class="photo">
          ${data.image ? `<img src="${data.image}" alt="Student" />` : `<b>${initials}</b>`}
        </div>
      </div>

      <div class="details">
        <div>
          <b>Name of Student:</b>
          <div>${data.studentName}</div>
          <b>Enrollment No.:</b>
          <div>${data.accountNo}</div>
          <b>Duration:</b>
          <div>${Math.round(data.duration / 30)} Months</div>
        </div>
        <div>
          <b>Father's Name:</b>
          <div>${data.fatherName}</div>
          <b>Certificate No.:</b>
          <div>${data.certificateNo}</div>
          <b>Issue Date:</b>
          <div>${data.issueDate}</div>
        </div>
        <div>
          <b>Date Of Birth:</b>
          <div>${data.dob || '-'}</div>
          <b>Admission Date:</b>
          <div>${data.admissionDate}</div>
          <b>Session:</b>
          <div>${data.session || `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`}</div>
        </div>
      </div>

      <div class="center">
        <p><b>Center Name:</b> The Optimistic Academy</p>
        <p><b>Address:</b> Near Leaf Store, Bangehar Patti Road, Dhanaula, Punjab, 148105</p>
        <p><b>Course Name:</b> ${data.courseName}</p>
      </div>

      <div class="marks">
        <h3>Statement Of Marks</h3>
        <table>
          <colgroup>
            <col style="width: 6%" />
            <col style="width: 46%" />
            <col style="width: 8%" />
            <col style="width: 8%" />
            <col style="width: 8%" />
            <col style="width: 8%" />
            <col style="width: 8%" />
            <col style="width: 8%" />
          </colgroup>
          <thead>
            <tr>
              <th rowspan="2">S.No</th>
              <th rowspan="2" style="text-align:left;padding-left:2mm">Module (Subjects)</th>
              <th colspan="2">Theory</th>
              <th colspan="2">Practical</th>
              <th colspan="2">Total</th>
            </tr>
            <tr>
              <th>Max</th>
              <th>Obt.</th>
              <th>Max</th>
              <th>Obt.</th>
              <th>Max</th>
              <th>Obt.</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
            <tr class="total">
              <td colspan="2" style="text-align:right;padding-right:3mm">GRAND TOTAL</td>
              <td>${totals.theoryTotal}</td>
              <td>${totals.theoryObtained}</td>
              <td>${totals.practicalTotal}</td>
              <td>${totals.practicalObtained}</td>
              <td>${totals.total}</td>
              <td>${totals.obtained}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="result">
        <div>Percentage<strong>${totals.percentage.toFixed(2)}%</strong></div>
        <div>Grade<strong>${grade}</strong></div>
        <div>Result<strong style="color:${result === 'PASS' ? '#16803c' : '#b42318'}">${result}</strong></div>
        <div>Obtained<strong>${totals.obtained}/${totals.total}</strong></div>
      </div>

      <div class="sign-row">
        <div class="stamp-block">
          <p class="stamp-label">Center Stamp</p>
          <img src="${stampSrc}" alt="Stamp" class="stamp-img" />
        </div>
        <div class="sig-block">
          <p class="sig-label">Center Signature</p>
          <div class="sig-space"></div>
          <div class="sig-line">Authorised Signatory</div>
        </div>
      </div>

      <div class="bottom-bar">
        <div class="bottom-item"><div class="bottom-label">Enrollment No.</div><div class="bottom-value">${data.accountNo}</div></div>
        <div class="bottom-item"><div class="bottom-label">Certificate No.</div><div class="bottom-value">${data.certificateNo}</div></div>
        <div class="bottom-item"><div class="bottom-label">Issue Date</div><div class="bottom-value">${data.issueDate}</div></div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function generateIDCardHTML(data: IDCardData): string {
  const base = getBaseUrl();
  const logoSrc = `${base}${LOGO_URL}`;
  const verifyUrl = `${base}/?verify=${data.accountNo}`;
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
</html>`;
}

export function printHTML(html: string): void {
  if (typeof window === 'undefined') return;
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to print this document.');
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 300);
  };
}
