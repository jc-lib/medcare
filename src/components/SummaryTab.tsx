import React from 'react';
import { CheckCircle2, FileText, Printer } from 'lucide-react';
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
              onClick={handleCopyPlainText}
              disabled={!summaryConsentChecked}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-[#003B5C] font-bold text-xs inline-flex items-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-4 h-4 text-[#008B9A]" />
              {summaryCopied ? 'Copied to Clipboard!' : 'Copy Plain Text'}
            </button>
            <button
              onClick={() => window.print()}
              disabled={!summaryConsentChecked}
              className="px-5 py-2.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs transition"
            >
              <Printer className="w-4 h-4" />
              Print / Save as PDF
            </button>
          </div>
        </div>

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
