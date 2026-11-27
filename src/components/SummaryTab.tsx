import React, { useState } from 'react';
import { CheckCircle2, Download, FileText, Printer } from 'lucide-react';
import type { ExtractedFact, Language, UploadedDoc, UrgencyLevel } from '../types/medcare';
import { getISTTimeContext } from '../utils/geoAndClock';

interface SummaryTabProps {
  lang: Language;
  activePin: string;
  resolvedLocality: string;
  urgencyLevel: UrgencyLevel;
  specialtyFilter: string;
  extractedFacts: ExtractedFact[];
  allergyStatus: string;
  pregnancyStatus: string;
  uploadedDocs: UploadedDoc[];
  differentialList: string[];
  selfCareSteps: string[];
  otcDecision: string;
  summaryConsentChecked: boolean;
  setSummaryConsentChecked: (v: boolean) => void;
  summaryCopied: boolean;
  setSummaryCopied: (v: boolean) => void;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function SummaryTab({
  lang,
  activePin,
  resolvedLocality,
  urgencyLevel,
  specialtyFilter,
  extractedFacts,
  allergyStatus,
  pregnancyStatus,
  uploadedDocs,
  differentialList,
  selfCareSteps,
  otcDecision,
  summaryConsentChecked,
  setSummaryConsentChecked,
  summaryCopied,
  setSummaryCopied
}: SummaryTabProps) {
  const timestamp = getISTTimeContext().formatted;
  const [printHint, setPrintHint] = useState<string | null>(null);

  const handleCopyPlainText = () => {
    const nowFormatted = getISTTimeContext().formatted;
    const plainSummary = [
      `MEDCARE PRO — PATIENT CONSULTATION SUMMARY`,
      `Generated: ${nowFormatted} IST | Locality/PIN: ${resolvedLocality} (${activePin})`,
      `Urgency Triage: ${urgencyLevel} | Suggested Specialty: ${specialtyFilter}`,
      `\n1. USER-REPORTED FACTS & TIMELINE:`,
      ...(extractedFacts.length > 0
        ? extractedFacts.map((f) => `- ${f.field}: ${f.value}`)
        : ['- No symptom facts recorded yet in this session.']),
      `\n2. ALLERGIES & SAFETY FLAGS:`,
      `- Allergies: ${
        allergyStatus === 'none'
          ? 'None reported'
          : allergyStatus === 'yes'
          ? 'Reported (see facts)'
          : 'Unknown / Not confirmed'
      }`,
      `- Pregnancy/Lactation: ${pregnancyStatus === 'yes' ? 'Reported' : 'Not reported / N/A'}`,
      `\n3. ATTACHED PRESCRIPTION / DIAGNOSTIC NOTES (${uploadedDocs.length}):`,
      ...(uploadedDocs.length > 0
        ? uploadedDocs.map((d) => `- ${d.name}: ${d.notes}`)
        : ['- None attached']),
      `\n4. NON-DIAGNOSTIC POSSIBLE EXPLANATIONS (FOR CLINICIAN REVIEW):`,
      ...(differentialList.length > 0
        ? differentialList.map((d) => `- ${d}`)
        : ['- Pending assessment']),
      `\n5. CONSERVATIVE SELF-CARE DISCUSSED:`,
      ...(selfCareSteps.length > 0 ? selfCareSteps.map((s) => `- ${s}`) : ['- None yet']),
      `\nDISCLAIMER: Informational summary generated from patient-reported inputs. Not a confirmed medical diagnosis.`
    ].join('\n');
    navigator.clipboard?.writeText(plainSummary);
    setSummaryCopied(true);
    window.setTimeout(() => setSummaryCopied(false), 2500);
  };

  const handleDownloadPrintableReport = () => {
    const nowFormatted = getISTTimeContext().formatted;
    const factsHtml =
      extractedFacts.length > 0
        ? extractedFacts
            .map(
              (f) =>
                `<li><strong>${escapeHtml(f.field)}:</strong> ${escapeHtml(f.value)}</li>`
            )
            .join('')
        : '<li>No symptom facts recorded yet in this session.</li>';

    const diffsHtml =
      differentialList.length > 0
        ? differentialList.map((d) => `<li>${escapeHtml(d)}</li>`).join('')
        : '<li>Pending assessment</li>';

    const careHtml =
      selfCareSteps.length > 0
        ? selfCareSteps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')
        : '<li>None yet</li>';

    const docsHtml =
      uploadedDocs.length > 0
        ? uploadedDocs.map((d) => `${escapeHtml(d.name)} (${escapeHtml(d.notes)})`).join('; ')
        : 'None attached in session';

    const allergyText =
      allergyStatus === 'none'
        ? 'None reported'
        : allergyStatus === 'yes'
        ? 'Reported — review before prescribing'
        : 'Not yet confirmed';

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>MedCare Pro — Patient Consultation Summary</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #162B3D; margin: 28px; line-height: 1.5; }
    .header { border-bottom: 2px solid #003B5C; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    h1 { margin: 0 0 4px; color: #003B5C; font-size: 20px; }
    .meta { font-size: 12px; color: #3B556E; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    .card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; background: #f8fafc; }
    .card h2 { margin: 0 0 8px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: #003B5C; }
    ul { margin: 0; padding-left: 18px; font-size: 13px; }
    li { margin-bottom: 4px; }
    p { margin: 4px 0; font-size: 13px; }
    .footer { margin-top: 18px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 11px; color: #3B556E; display: flex; justify-content: space-between; }
    .print-btn { background: #003B5C; color: #fff; border: none; border-radius: 8px; padding: 8px 14px; font-weight: 700; cursor: pointer; font-size: 12px; }
    @media print { .print-btn { display: none; } body { margin: 12px; } }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>MedCare Pro — Patient Consultation Summary</h1>
      <div class="meta">Generated on ${escapeHtml(nowFormatted)} IST • PIN Context: ${escapeHtml(activePin)} (${escapeHtml(resolvedLocality)}) • Zero Server Persistence</div>
    </div>
    <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <div class="grid">
    <div class="card">
      <h2>1. User-Reported Symptoms &amp; Facts</h2>
      <ul>${factsHtml}</ul>
    </div>
    <div class="card">
      <h2>2. Triage Level, Allergies &amp; Attached Records</h2>
      <p><strong>Current Urgency:</strong> ${escapeHtml(urgencyLevel)}</p>
      <p><strong>Recommended Specialty:</strong> ${escapeHtml(specialtyFilter)}</p>
      <p><strong>Drug Allergies:</strong> ${escapeHtml(allergyText)}</p>
      <p><strong>Pregnancy / Lactation:</strong> ${pregnancyStatus === 'yes' ? 'Reported' : 'Not reported / N/A'}</p>
      <p><strong>Attached Prescriptions / Reports:</strong> ${docsHtml}</p>
    </div>
    <div class="card">
      <h2>3. Possible Explanations Discussed (Non-Diagnostic)</h2>
      <ul>${diffsHtml}</ul>
    </div>
    <div class="card">
      <h2>4. Conservative Self-Care &amp; OTC Gate</h2>
      <p><strong>Generic OTC Information Gate:</strong> ${escapeHtml(otcDecision)}</p>
      <ul>${careHtml}</ul>
    </div>
  </div>
  <div class="footer">
    <span>Clinical Reference Hierarchy: MoHFW STG • ICMR STW • CDSCO • NCDC • WHO Self-Care Guidelines</span>
    <strong>Not a definitive diagnosis — Requires registered medical practitioner review.</strong>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MedCare_Pro_Summary_${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const handlePrintPdf = () => {
    setPrintHint(null);
    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch {
      inIframe = true;
    }
    try {
      window.print();
    } catch {
      // Blocked in restricted iframe; fall through to download report
    }
    if (inIframe) {
      setPrintHint(
        lang === 'bn'
          ? 'প্রিভিউ উইন্ডোতে ব্রাউজার প্রিন্ট ডায়ালগ ব্লক থাকলে "Download Report" বাটনে ক্লিক করে ফাইলটি খুলে প্রিন্ট বা PDF সেভ করুন (লাইভ সাইটে সরাসরি প্রিন্ট কাজ করবে)।'
          : 'If this embedded preview blocks the browser print dialog, click "Download Report" to open & print/save as PDF (direct print works normally on the live website).'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-300/80 shadow-xs print:shadow-none print:border-slate-300">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-[#003B5C] text-xs font-bold mb-2">
              <FileText className="w-3.5 h-3.5 text-[#008B9A]" />
              Session-Only Clinician Handover Report • MedCare Pro
            </div>
            <h2 className="text-2xl font-extrabold text-[#003B5C]">
              {lang === 'bn'
                ? 'ডাক্তারের জন্য পরামর্শ সারাংশ (Consultation Summary)'
                : 'Patient Consultation Summary for Healthcare Provider'}
            </h2>
            <p className="text-xs text-[#3B556E] mt-1">
              Generated on {timestamp} IST • PIN Context: {activePin} ({resolvedLocality}) • Zero Server Persistence
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleCopyPlainText}
              disabled={!summaryConsentChecked}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-[#003B5C] font-bold text-xs inline-flex items-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-4 h-4 text-[#008B9A]" />
              {summaryCopied ? 'Copied to Clipboard!' : 'Copy Plain Text'}
            </button>
            <button
              type="button"
              onClick={handleDownloadPrintableReport}
              disabled={!summaryConsentChecked}
              className="px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 disabled:opacity-40 text-[#003B5C] border border-teal-200 font-bold text-xs inline-flex items-center gap-1.5 transition"
            >
              <Download className="w-4 h-4 text-[#008B9A]" />
              Download Report
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              disabled={!summaryConsentChecked}
              className="px-4 py-2.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs transition"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF
            </button>
          </div>
        </div>

        {printHint && (
          <div className="mt-4 p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs font-medium text-[#003B5C] print:hidden">
            {printHint}
          </div>
        )}

        <div className="my-5 p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex items-start gap-3 print:hidden">
          <input
            id="summary-consent"
            type="checkbox"
            checked={summaryConsentChecked}
            onChange={(e) => setSummaryConsentChecked(e.target.checked)}
            className="mt-1 w-4 h-4 accent-[#003B5C] rounded cursor-pointer"
          />
          <label
            htmlFor="summary-consent"
            className="text-xs text-amber-950 font-medium cursor-pointer leading-relaxed"
          >
            {lang === 'bn'
              ? 'আমি নিশ্চিত করছি যে এই সারাংশটি আমার নিজস্ব প্রদত্ত তথ্যের ভিত্তিতে তৈরি এবং আমি এটি আমার চিকিৎসকের সাথে শেয়ার করার জন্য প্রিন্ট বা ডাউনলোড করতে সম্মত আছি (সার্ভারে কোনো তথ্য সংরক্ষিত হয় না)।'
              : 'I have reviewed these session-reported facts and consent to generating/exporting this summary for my healthcare consultation. I understand MedCare Pro does not store my health data on any server.'}
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003B5C]">
              1. User-Reported Symptoms & Facts
            </h3>
            {extractedFacts.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Complete a symptom Q&A turn to populate structured facts automatically.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-[#162B3D]">
                {extractedFacts.map((f, i) => (
                  <li key={i} className="flex justify-between gap-2 border-b border-slate-200/70 pb-1">
                    <span className="font-bold text-[#003B5C]">{f.field}:</span>
                    <span className="text-right">{f.value}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003B5C]">
              2. Triage Level, Allergies & Attached Records
            </h3>
            <div className="text-xs space-y-1.5 text-[#162B3D]">
              <p>
                <span className="font-bold text-[#003B5C]">Current Urgency:</span>{' '}
                <span className="px-2 py-0.5 rounded bg-teal-100 text-[#003B5C] font-extrabold">
                  {urgencyLevel}
                </span>
              </p>
              <p>
                <span className="font-bold text-[#003B5C]">Recommended Specialty:</span>{' '}
                {specialtyFilter}
              </p>
              <p>
                <span className="font-bold text-[#003B5C]">Drug Allergies:</span>{' '}
                {allergyStatus === 'none'
                  ? 'None reported'
                  : allergyStatus === 'yes'
                  ? 'Reported — review before prescribing'
                  : 'Not yet confirmed'}
              </p>
              <p>
                <span className="font-bold text-[#003B5C]">Attached Prescriptions / Reports:</span>{' '}
                {uploadedDocs.length > 0
                  ? uploadedDocs.map((d) => `${d.name} (${d.notes})`).join('; ')
                  : 'None attached in session'}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003B5C]">
              3. Possible Explanations Discussed (Non-Diagnostic)
            </h3>
            {differentialList.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                No differential explanations generated yet.
              </p>
            ) : (
              <ul className="list-disc pl-4 space-y-1 text-xs text-[#162B3D]">
                {differentialList.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#003B5C]">
              4. Conservative Self-Care & OTC Gate Status
            </h3>
            <p className="text-xs font-bold text-[#008B9A]">
              Generic OTC Information Gate: {otcDecision}
            </p>
            {selfCareSteps.length > 0 && (
              <ul className="list-disc pl-4 space-y-1 text-xs text-[#162B3D]">
                {selfCareSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200 text-[11px] text-[#3B556E] flex flex-wrap justify-between gap-2">
          <span>
            Clinical Reference Hierarchy: MoHFW STG • ICMR STW • CDSCO • NCDC • WHO Self-Care Guidelines
          </span>
          <span className="font-bold text-[#003B5C]">
            Not a definitive diagnosis — Requires registered medical practitioner review.
          </span>
        </div>
      </div>
    </div>
  );
}
