import React from 'react';
import {
  Cpu,
  MapPin,
  Phone,
  ShieldAlert,
  Stethoscope,
  Upload,
  X
} from 'lucide-react';
import type {
  ActiveTab,
  ChatMessage,
  ClinicalPathway,
  ExtractedFact,
  Language,
  RedFlagAlert,
  UploadedDoc,
  UrgencyLevel
} from '../types/medcare';

import type { FallbackChoice } from './AiFallbackModal';

interface AssessmentTabProps {
  lang: Language;
  urgencyLevel: UrgencyLevel;
  redFlagAlert: RedFlagAlert | null;
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (v: string) => void;
  isAiThinking: boolean;
  assessmentClosed: boolean;
  awaitingFinalConfirm: boolean;
  proxyAiUnavailable: boolean;
  fallbackChoice: FallbackChoice;
  onOpenFallbackModal: () => void;
  onFinalizeNow: () => void;
  differentialList: string[];
  selfCareSteps: string[];
  otcDecision: string;
  activePathway: ClinicalPathway | null;
  specialtyFilter: string;
  extractedFacts: ExtractedFact[];
  uploadedDocs: UploadedDoc[];
  setUploadedDocs: React.Dispatch<React.SetStateAction<UploadedDoc[]>>;
  docNoteInput: string;
  setDocNoteInput: (v: string) => void;
  handleDocumentUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  phoneticBnEnabled: boolean;
  setPhoneticBnEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  activeWordSuggestions: string[];
  applyBanglaSuggestion: (word: string) => void;
  lastRawEnglishInput: string;
  handleSmartSymptomInputChange: (val: string) => void;
  handleAssessmentSubmit: (rawInput?: string) => void;
  handleClearSession: () => void;
  setCategoryFilter: (val: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
}

export function AssessmentTab({
  lang,
  urgencyLevel,
  redFlagAlert,
  chatMessages,
  chatInput,
  setChatInput,
  isAiThinking,
  assessmentClosed,
  awaitingFinalConfirm,
  proxyAiUnavailable,
  fallbackChoice,
  onOpenFallbackModal,
  onFinalizeNow,
  differentialList,
  selfCareSteps,
  otcDecision,
  activePathway,
  specialtyFilter,
  extractedFacts,
  uploadedDocs,
  setUploadedDocs,
  docNoteInput,
  setDocNoteInput,
  handleDocumentUpload,
  phoneticBnEnabled,
  setPhoneticBnEnabled,
  activeWordSuggestions,
  applyBanglaSuggestion,
  lastRawEnglishInput,
  handleSmartSymptomInputChange,
  handleAssessmentSubmit,
  handleClearSession,
  setCategoryFilter,
  setActiveTab
}: AssessmentTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-300/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 bg-[#F4F9FB] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#003B5C] flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-[#008B9A]" />
              {lang === 'bn' ? 'অভিযোজিত লক্ষণ প্রশ্নোত্তর' : 'Adaptive Symptom Assessment'}
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              <p className="text-[11px] font-semibold text-[#3B556E]">
                {lang === 'bn'
                  ? 'একটি করে প্রাসঙ্গিক প্রশ্ন • সেশন-ভিত্তিক গোপনীয়তা'
                  : 'One targeted question at a time • Session-only privacy'}
              </p>
              {proxyAiUnavailable && (
                <button
                  type="button"
                  onClick={onOpenFallbackModal}
                  className="text-[11px] font-bold text-[#008B9A] hover:text-[#003B5C] underline underline-offset-2"
                >
                  {fallbackChoice === 'byok'
                    ? lang === 'bn'
                      ? '• নিজস্ব AI কী পরিবর্তন করুন'
                      : '• Change AI key / mode'
                    : lang === 'bn'
                    ? '• নিজস্ব AI কী (BYOK) ব্যবহার করুন'
                    : '• Use own AI key (BYOK)'}
                </button>
              )}
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              urgencyLevel === 'RED'
                ? 'bg-[#E05A47] text-white'
                : urgencyLevel === 'AMBER'
                ? 'bg-amber-500 text-white'
                : urgencyLevel === 'YELLOW'
                ? 'bg-amber-100 text-amber-900'
                : urgencyLevel === 'GREEN'
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            Urgency: {urgencyLevel}
          </span>
        </div>

        {redFlagAlert && (
          <div className="p-5 bg-[#E05A47] text-white space-y-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
              <p className="text-sm font-bold leading-relaxed">
                {lang === 'bn' ? redFlagAlert.messageBn : redFlagAlert.messageEn}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pl-9">
              <a
                href="tel:112"
                className="px-4 py-2 rounded-xl bg-white text-[#B42318] font-extrabold text-xs inline-flex items-center gap-1.5"
              >
                <Phone className="w-4 h-4" /> Call 112 Emergency
              </a>
              <button
                onClick={() => {
                  setCategoryFilter('hospital');
                  setActiveTab('careFinder');
                }}
                className="px-4 py-2 rounded-xl bg-[#003B5C] text-white font-bold text-xs"
              >
                Find Nearest 24×7 Emergency Hospital →
              </button>
            </div>
          </div>
        )}

        <div className="p-5 space-y-4">
          {chatMessages.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-2">
              <p className="text-sm font-bold text-[#003B5C]">
                {lang === 'bn'
                  ? 'আপনার প্রধান শারীরিক লক্ষণটি নিচে লিখুন'
                  : 'Describe your main symptom below to begin'}
              </p>
              <p className="text-xs text-[#3B556E]">
                {lang === 'bn'
                  ? 'আমরা একটি করে প্রাসঙ্গিক প্রশ্ন করব এবং সম্ভাব্য কারণ ও নিরাপদ পদক্ষেপ জানাব।'
                  : 'We will ask one discriminating follow-up question at a time and summarize safe next steps.'}
              </p>
            </div>
          ) : (
            chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.badge && (
                  <span className="text-[11px] font-bold text-[#008B9A] mb-1 px-1">
                    {msg.badge}
                  </span>
                )}
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#003B5C] text-white rounded-br-xs'
                      : 'bg-slate-100 text-[#162B3D] border border-slate-200 rounded-bl-xs'
                  }`}
                >
                  {msg.text}
                  {msg.suggestedSymptoms && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap gap-1.5">
                      {msg.suggestedSymptoms.map((chip, cIdx) => (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() =>
                            handleAssessmentSubmit(lang === 'bn' ? chip.promptBn : chip.promptEn)
                          }
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#003B5C] text-[#003B5C] hover:text-white border border-slate-300 hover:border-[#003B5C] text-xs font-bold transition shadow-2xs"
                        >
                          {lang === 'bn' ? chip.labelBn : chip.labelEn}
                        </button>
                      ))}
                    </div>
                  )}
                  {msg.offerFinalizeConfirmation && awaitingFinalConfirm && !assessmentClosed && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={onFinalizeNow}
                        className="px-3.5 py-1.5 rounded-xl bg-[#008B9A] hover:bg-[#003B5C] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                      >
                        {lang === 'bn'
                          ? 'আর কিছু নেই — পরামর্শ প্রস্তুত করুন →'
                          : 'Nothing else — prepare my guidance →'}
                      </button>
                    </div>
                  )}
                  {msg.offerCareFinder && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('careFinder')}
                        className="px-3.5 py-1.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#5CE1E6]" />
                        {lang === 'bn'
                          ? 'নিকটস্থ হাসপাতাল ও ডাক্তার দেখান →'
                          : 'Open Care Finder for Facilities →'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isAiThinking && (
            <div className="flex items-center gap-2 text-xs font-bold text-[#008B9A] px-2">
              <Cpu className="w-4 h-4 animate-pulse" />
              <span>
                {lang === 'bn' ? 'প্রশ্নোত্তর বিশ্লেষণ করা হচ্ছে...' : 'Analyzing clinical context...'}
              </span>
            </div>
          )}

          {assessmentClosed ? (
            <div className="p-4 rounded-2xl bg-[#F4F9FB] border border-slate-300/90 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#162B3D]">
                <span className="font-extrabold text-[#003B5C] block">
                  {lang === 'bn'
                    ? 'এই মূল্যায়নটি সম্পন্ন হয়েছে (ইনপুট বক্স বন্ধ করা হয়েছে)'
                    : 'Assessment Completed (Input Locked)'}
                </span>
                <span className="text-[#3B556E]">
                  {lang === 'bn'
                    ? 'পরবর্তী পদক্ষেপ বেছে নিন অথবা নতুন লক্ষণ শুরু করুন।'
                    : 'Choose your next step below or start a fresh symptom check.'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('careFinder')}
                  className="px-3.5 py-2 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#5CE1E6]" />
                  {lang === 'bn' ? 'হাসপাতাল ও ডাক্তার দেখুন' : 'Open Care Finder'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('summary')}
                  className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#003B5C] border border-teal-200 text-xs font-bold"
                >
                  {lang === 'bn' ? 'ডাক্তারের সারাংশ (PDF)' : 'Consultation Summary'}
                </button>
                <button
                  type="button"
                  onClick={handleClearSession}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#3B556E] border border-slate-300 text-xs font-bold"
                >
                  {lang === 'bn' ? '+ নতুন লক্ষণ' : '+ New Assessment'}
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAssessmentSubmit(chatInput);
              }}
              className="space-y-2 pt-2 border-t border-slate-200"
            >
              {lang === 'bn' && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPhoneticBnEnabled((v) => !v)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                        phoneticBnEnabled
                          ? 'bg-teal-50 text-[#003B5C] border-teal-300'
                          : 'bg-slate-100 text-slate-600 border-slate-300'
                      }`}
                    >
                      ফোনেটিক বাংলা: {phoneticBnEnabled ? 'চালু' : 'বন্ধ'}
                    </button>
                    {activeWordSuggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => applyBanglaSuggestion(sug)}
                        className="px-2.5 py-1 rounded-lg bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                  {lastRawEnglishInput && lastRawEnglishInput !== chatInput && (
                    <button
                      type="button"
                      onClick={() => setChatInput(lastRawEnglishInput)}
                      className="text-[11px] font-semibold text-[#008B9A] hover:underline"
                    >
                      বানান ঠিক করুন (Undo)
                    </button>
                  )}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => handleSmartSymptomInputChange(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'ইংরেজি অক্ষরে বাংলা লিখুন (যেমন: gas hoyeche, pet batha) অথবা বাংলায় লিখুন...'
                      : 'Type your physical symptom or reply...'
                  }
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:border-[#008B9A] focus:outline-none text-sm"
                />
                <button
                  type="submit"
                  disabled={isAiThinking}
                  className="px-5 py-3 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] disabled:opacity-50 text-white font-bold text-sm"
                >
                  {isAiThinking ? '...' : lang === 'bn' ? 'পাঠান' : 'Send'}
                </button>
              </div>
            </form>
          )}

          {differentialList.length > 0 && (
            <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-3">
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#003B5C]">
                  Possible Explanations (Non-Diagnostic)
                </h4>
                <ul className="list-disc pl-4 mt-1.5 space-y-1 text-xs text-[#162B3D]">
                  {differentialList.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>

              {selfCareSteps.length > 0 && (
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#008B9A]">
                    Conservative Self-Care & Precautions
                  </h4>
                  <ul className="list-disc pl-4 mt-1.5 space-y-1 text-xs text-[#162B3D]">
                    {selfCareSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2 border-t border-teal-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#003B5C]">
                  Generic OTC Information Gate: {otcDecision}
                  {activePathway?.otcGeneric && otcDecision === 'ALLOW'
                    ? ` (${activePathway.otcGeneric} — verify adult dose & contraindications)`
                    : ''}
                </span>
                <button
                  onClick={() => setActiveTab('careFinder')}
                  className="px-3 py-1.5 rounded-lg bg-[#003B5C] text-white font-bold text-xs"
                >
                  Find {specialtyFilter} →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Sidebar: Session Facts & Client-Side Prescription/Report Attachment */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-300/80 space-y-3 shadow-2xs">
          <h3 className="text-sm font-extrabold text-[#003B5C]">
            Session-Reported Facts ({extractedFacts.length})
          </h3>
          {extractedFacts.length === 0 ? (
            <p className="text-xs text-slate-500">
              Facts you share during Q&A appear here in browser RAM only.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs">
              {extractedFacts.map((f, i) => (
                <li key={i} className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-bold text-[#003B5C]">{f.field}:</span> {f.value}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-300/80 space-y-3 shadow-2xs">
          <h3 className="text-sm font-extrabold text-[#003B5C] flex items-center gap-1.5">
            <Upload className="w-4 h-4 text-[#008B9A]" />
            Attach Prescription / Lab Report (Session-Only)
          </h3>
          <p className="text-[11px] text-[#3B556E]">
            Files stay strictly in browser memory and vanish when cleared or closed.
          </p>
          <input
            type="text"
            value={docNoteInput}
            onChange={(e) => setDocNoteInput(e.target.value)}
            placeholder="Optional note (e.g., CBC report, Paracetamol 500mg)"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <label className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#003B5C] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Select File (PDF / Image / TXT)
            <input type="file" onChange={handleDocumentUpload} className="hidden" />
          </label>
          {uploadedDocs.length > 0 && (
            <ul className="space-y-1.5 pt-1">
              {uploadedDocs.map((doc) => (
                <li
                  key={doc.id}
                  className="p-2 rounded-lg bg-teal-50/70 border border-teal-200 text-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-[#003B5C]">{doc.name}</div>
                    <div className="text-[11px] text-[#3B556E]">{doc.notes}</div>
                  </div>
                  <button
                    onClick={() =>
                      setUploadedDocs((prev) => prev.filter((d) => d.id !== doc.id))
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
