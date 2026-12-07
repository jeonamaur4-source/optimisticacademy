'use client';

/**
 * Fee receipt HTML generator for The Optimistic Academy Dhanaula.
 * Produces a standalone A4-printable HTML document matching the academy's
 * visual identity (orange gradient header, yellow institution name).
 */

export type FeeReceiptData = {
  receiptNo: string;
  studentName: string;
  accountNo: string;
  mobile?: string | null;
  email?: string | null;
  courseName?: string | null;
  amount: number;
  paymentType: string; // ONE_TIME | INSTALLMENT | MONTHLY
  paymentDate: string; // ISO date string
  remarks?: string | null;
  academyAddress?: string;
};

const PAYMENT_TYPE_LABELS: Record<string, string> = {
  ONE_TIME: 'One Time',
  INSTALLMENT: 'Installment',
  MONTHLY: 'Monthly',
};

function getBaseUrl() {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return '';
}

const LOGO_URL = '/assets/logo-final.png';

/**
 * Convert a number to Indian English words (incl. "Rupees" + "Only" suffix).
 * Handles integers up to ~10^15. Used for the "Amount in words" line on receipts.
 */
export function numberToWords(num: number): string {
  if (num === 0) return 'Zero';
  if (!isFinite(num)) return '—';

  const whole = Math.floor(Math.abs(num));
  const fraction = Math.round((Math.abs(num) - whole) * 100);

  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ];
  const scales = ['', 'Thousand', 'Lakh', 'Crore'];

  function twoDigits(n: number): string {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  }

  function threeDigits(n: number): string {
    const h = Math.floor(n / 100);
    const r = n % 100;
    let s = '';
    if (h) s += ones[h] + ' Hundred';
    if (r) s += (s ? ' ' : '') + twoDigits(r);
    return s;
  }

  // Split number into groups according to Indian numbering (last 3 digits, then 2s)
  let n = whole;
  const groups: number[] = [];
  groups.push(n % 1000);
  n = Math.floor(n / 1000);
  while (n > 0) {
    groups.push(n % 100);
    n = Math.floor(n / 100);
  }

  let words = '';
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g === 0) continue;
    const groupWord = i === 0 ? threeDigits(g) : twoDigits(g);
    words += (words ? ' ' : '') + groupWord + (scales[i] ? ' ' + scales[i] : '');
  }

  words = words.trim() || 'Zero';

  let result = words;
  if (fraction > 0) {
    result += ' and ' + twoDigits(fraction) + ' Paise';
  }
  return result;
}

function escapeHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(d: string): string {
  try {
    return new Date(d).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return d;
  }
}

function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);
}

export function generateFeeReceiptHTML(data: FeeReceiptData): string {
  const base = getBaseUrl();
  const logoSrc = `${base}${LOGO_URL}`;
  const paymentTypeLabel = PAYMENT_TYPE_LABELS[data.paymentType] || data.paymentType;
  const amountInWords = numberToWords(data.amount);
  const academyAddress = data.academyAddress || 'Dhanaula, Punjab';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Fee Receipt - ${escapeHtml(data.receiptNo)}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * { margin: 0; padding: 0; box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f5f5f5; display: flex; justify-content: center; padding: 20px 0; }
    .receipt { width: 210mm; min-height: 297mm; background: #fff; box-shadow: 0 2px 12px rgba(0,0,0,0.08); display: flex; flex-direction: column; }
    .header { background: linear-gradient(90deg, #ea580c, #d97706); color: #fff; padding: 16px 28px; display: flex; align-items: center; gap: 16px; }
    .logo-box { width: 56px; height: 56px; background: rgba(255,255,255,0.18); border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .logo-box img { width: 40px; height: 40px; object-fit: contain; }
    .header-text { flex: 1; }
    .inst-name { font-size: 22px; font-weight: 700; color: #fde047; letter-spacing: 0.3px; line-height: 1.1; }
    .inst-addr { font-size: 11px; color: rgba(255,255,255,0.9); margin-top: 3px; }
    .header-tag { font-size: 10px; background: rgba(255,255,255,0.18); padding: 4px 10px; border-radius: 4px; font-weight: 600; letter-spacing: 0.5px; }
    .title-bar { background: #b91c1c; color: #fff; text-align: center; padding: 8px; font-size: 16px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; }
    .receipt-meta { display: flex; justify-content: space-between; padding: 14px 28px; border-bottom: 2px dashed #d97706; font-size: 12px; }
    .meta-block { display: flex; flex-direction: column; gap: 2px; }
    .meta-label { font-size: 10px; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.5px; }
    .meta-value { font-size: 13px; font-weight: 600; color: #1f2937; font-family: 'Courier New', monospace; }
    .body { padding: 18px 28px; flex: 1; }
    .student-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; margin-bottom: 16px; }
    .field { display: flex; flex-direction: column; gap: 2px; padding: 6px 0; border-bottom: 1px dotted #e5e7eb; }
    .field-label { font-size: 10px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.4px; }
    .field-value { font-size: 13px; color: #111827; font-weight: 600; }
    .amount-box { background: linear-gradient(135deg, #fff7ed, #ffedd5); border: 1.5px solid #fb923c; border-radius: 8px; padding: 14px 18px; margin: 14px 0; }
    .amount-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .amount-row:last-child { margin-bottom: 0; }
    .amount-label { font-size: 12px; color: #9a3412; font-weight: 600; }
    .amount-words { font-size: 13px; color: #7c2d12; font-style: italic; font-weight: 600; }
    .amount-num { font-size: 22px; font-weight: 800; color: #b91c1c; font-family: 'Courier New', monospace; }
    .info-table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 12px; }
    .info-table td { padding: 8px 10px; border: 1px solid #e5e7eb; }
    .info-table .label { background: #f9fafb; font-weight: 600; color: #6b7280; width: 35%; text-transform: uppercase; font-size: 11px; letter-spacing: 0.3px; }
    .info-table .value { color: #111827; font-weight: 600; }
    .remarks { background: #fefce8; border-left: 3px solid #eab308; padding: 10px 14px; margin: 14px 0; font-size: 12px; color: #713f12; }
    .remarks-label { font-weight: 700; text-transform: uppercase; font-size: 10px; letter-spacing: 0.5px; display: block; margin-bottom: 3px; }
    .sign-row { display: flex; justify-content: space-between; margin-top: 50px; padding: 0 28px 24px; }
    .sign-block { width: 200px; text-align: center; }
    .sign-line { border-top: 1.5px solid #374151; margin-bottom: 4px; }
    .sign-label { font-size: 11px; color: #6b7280; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .footer { background: #1f2937; color: #fff; padding: 10px 28px; display: flex; justify-content: space-between; font-size: 10px; }
    .footer-left { opacity: 0.85; }
    .footer-right { font-weight: 600; color: #fde047; }
    .qr-stub { display: inline-block; padding: 4px 8px; background: #fef3c7; color: #92400e; border-radius: 4px; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; }
    @media print {
      body { background: #fff; padding: 0; }
      .receipt { box-shadow: none; width: 100%; min-height: auto; }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div class="logo-box">
        <img src="${logoSrc}" alt="Logo" onerror="this.style.display='none'"/>
      </div>
      <div class="header-text">
        <div class="inst-name">The Optimistic Academy</div>
        <div class="inst-addr">${escapeHtml(academyAddress)} &middot; Ph: +91-98076-08888</div>
      </div>
      <div class="header-tag">FEE RECEIPT</div>
    </div>

    <div class="title-bar">Official Fee Receipt</div>

    <div class="receipt-meta">
      <div class="meta-block">
        <span class="meta-label">Receipt No.</span>
        <span class="meta-value">${escapeHtml(data.receiptNo)}</span>
      </div>
      <div class="meta-block" style="text-align:right;">
        <span class="meta-label">Payment Date</span>
        <span class="meta-value">${escapeHtml(formatDate(data.paymentDate))}</span>
      </div>
    </div>

    <div class="body">
      <div class="student-grid">
        <div class="field">
          <span class="field-label">Student Name</span>
          <span class="field-value">${escapeHtml(data.studentName)}</span>
        </div>
        <div class="field">
          <span class="field-label">Account / Enrollment No.</span>
          <span class="field-value">${escapeHtml(data.accountNo)}</span>
        </div>
        <div class="field">
          <span class="field-label">Mobile</span>
          <span class="field-value">${escapeHtml(data.mobile || '—')}</span>
        </div>
        <div class="field">
          <span class="field-label">Email</span>
          <span class="field-value">${escapeHtml(data.email || '—')}</span>
        </div>
      </div>

      <table class="info-table">
        <tr>
          <td class="label">Course</td>
          <td class="value">${escapeHtml(data.courseName || '—')}</td>
        </tr>
        <tr>
          <td class="label">Payment Type</td>
          <td class="value">${escapeHtml(paymentTypeLabel)}</td>
        </tr>
        <tr>
          <td class="label">Receipt Generated</td>
          <td class="value">${escapeHtml(formatDate(data.paymentDate))}</td>
        </tr>
      </table>

      <div class="amount-box">
        <div class="amount-row">
          <span class="amount-label">Amount in Words:</span>
          <span class="amount-words">${escapeHtml(amountInWords)} Rupees Only</span>
        </div>
        <div class="amount-row" style="border-top:1px dashed #fb923c; padding-top:8px; margin-top:6px;">
          <span class="amount-label">Total Amount Paid:</span>
          <span class="amount-num">${escapeHtml(formatCurrency(data.amount))}</span>
        </div>
      </div>

      ${
        data.remarks
          ? `
        <div class="remarks">
          <span class="remarks-label">Remarks</span>
          ${escapeHtml(data.remarks)}
        </div>`
          : ''
      }

      <div style="margin-top: 8px;">
        <span class="qr-stub">VERIFIABLE &middot; ORIGINAL</span>
      </div>
    </div>

    <div class="sign-row">
      <div class="sign-block">
        <div style="height: 50px;"></div>
        <div class="sign-line"></div>
        <div class="sign-label">Student Signature</div>
      </div>
      <div class="sign-block">
        <div style="height: 50px;"></div>
        <div class="sign-line"></div>
        <div class="sign-label">Authorised Signatory</div>
      </div>
    </div>

    <div class="footer">
      <div class="footer-left">This is a computer-generated receipt and is valid without signature.</div>
      <div class="footer-right">The Optimistic Academy &middot; Dhanaula</div>
    </div>
  </div>
</body>
</html>`;
}
