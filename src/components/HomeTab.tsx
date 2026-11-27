import React from 'react';
import {
  AlertTriangle,
  ChevronRight,
  HeartPulse,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Stethoscope
} from 'lucide-react';
import { QUICK_SYMPTOMS, TRANSLATIONS } from '../data/translations';
import type { ActiveTab, Language } from '../types/medcare';

interface HomeTabProps {
  lang: Language;
  adultConfirmed: boolean;
  setAdultConfirmed: (v: boolean) => void;
  chatInput: string;
  setChatInput: (v: string) => void;
  phoneticBnEnabled: boolean;
  setPhoneticBnEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  activeWordSuggestions: string[];
  applyBanglaSuggestion: (word: string) => void;
  lastRawEnglishInput: string;
  handleSmartSymptomInputChange: (val: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
  handleAssessmentSubmit: (rawInput?: string) => void;
}

export function HomeTab({
  lang,
  adultConfirmed,
  setAdultConfirmed,
  chatInput,
  setChatInput,
  phoneticBnEnabled,
  setPhoneticBnEnabled,
  activeWordSuggestions,
  applyBanglaSuggestion,
  lastRawEnglishInput,
  handleSmartSymptomInputChange,
  setActiveTab,
  handleAssessmentSubmit
}: HomeTabProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl p-6 sm:p-9 lg:p-10 border border-slate-300/80 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-[#003B5C] text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-[#008B9A]" />
              {t.heroBadge}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#003B5C] leading-tight">
              {t.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-[#3B556E] leading-relaxed">{t.heroSubtitle}</p>

            <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#F4F9FB] border border-slate-300/80 cursor-pointer">
              <input
                type="checkbox"
                checked={adultConfirmed}
                onChange={(e) => setAdultConfirmed(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#003B5C] rounded"
              />
              <span className="text-xs sm:text-sm font-semibold text-[#162B3D]">
                {t.adultGateLabel}
              </span>
            </label>

            {!adultConfirmed ? (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-medium flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <span>{t.adultGateWarning}</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!chatInput.trim()) return;
                  setActiveTab('assessment');
                  handleAssessmentSubmit(chatInput);
                }}
                className="space-y-2 pt-1"
              >
                {lang === 'bn' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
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
                          className="px-2.5 py-1 rounded-lg bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold shadow-2xs"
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
                        আগের বানানে ফিরুন (Undo)
                      </button>
                    )}
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => handleSmartSymptomInputChange(e.target.value)}
                    placeholder={t.heroInputPlaceholder}
                    className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-slate-300 focus:border-[#008B9A] focus:outline-none text-sm sm:text-base text-[#162B3D] bg-slate-50/70"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3.5 rounded-2xl bg-[#003B5C] hover:bg-[#0A4D68] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm transition shrink-0"
                  >
                    <Stethoscope className="w-5 h-5 text-[#5CE1E6]" />
                    {t.startBtn}
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-gradient-to-br from-[#F4F9FB] via-white to-teal-50/70 border border-teal-200/80 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-teal-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#003B5C] text-[#5CE1E6] flex items-center justify-center shrink-0">
                    <HeartPulse className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-[#003B5C]">
                      {lang === 'bn' ? 'কীভাবে MedCare Pro সাহায্য করে' : 'How MedCare Pro Guides You'}
                    </h2>
                    <p className="text-[11px] font-semibold text-[#008B9A]">
                      {lang === 'bn' ? 'সেশন-ভিত্তিক গোপনীয়তা • শূন্য ডেটা সংরক্ষণ' : 'Session-only privacy • Zero health logs stored'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-[#003B5C] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#003B5C]">
                      {lang === 'bn' ? 'তাৎক্ষণিক জরুরি সুরক্ষা যাচাই' : 'Instant Emergency & 18+ Safety Screen'}
                    </p>
                    <p className="text-[11px] text-[#3B556E] leading-snug">
                      {lang === 'bn'
                        ? 'গুরুতর লক্ষণ শনাক্ত হলেই সরাসরি ১১২ জরুরি সহায়তার নির্দেশ।'
                        : 'Red-flag symptoms trigger immediate 112 escalation before any advice.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-[#008B9A] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#003B5C]">
                      {lang === 'bn' ? 'ধাপে ধাপে দ্বিভাষিক প্রশ্নোত্তর' : 'Adaptive Bilingual Q&A (EN + বাংলা)'}
                    </p>
                    <p className="text-[11px] text-[#3B556E] leading-snug">
                      {lang === 'bn'
                        ? 'একটি করে প্রাসঙ্গিক প্রশ্ন করে নিরাপদ প্রাথমিক দিকনির্দেশনা ও বিশেষজ্ঞের পরামর্শ।'
                        : 'One focused follow-up at a time—non-diagnostic guidance, never brand names.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-[#18B6A8] text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#003B5C]">
                      {lang === 'bn' ? 'ভারতজুড়ে পিন-কোড কেয়ার ফাইন্ডার' : 'Pan-India PIN-Code Care Finder'}
                    </p>
                    <p className="text-[11px] text-[#3B556E] leading-snug">
                      {lang === 'bn'
                        ? 'যেকোনো ভারতীয় পিন বা GPS দিয়ে কাছের ফার্মেসি, ক্লিনিক ও হাসপাতাল খুঁজুন।'
                        : 'Locate nearby pharmacies, clinics, nursing homes & 30,000+ directory hospitals.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-teal-100 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('careFinder')}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white hover:bg-[#003B5C] text-[#003B5C] hover:text-white border border-teal-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#008B9A]" />
                  {lang === 'bn' ? 'কেয়ার ফাইন্ডার খুলুন' : 'Open Care Finder'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('wellness')}
                  className="px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#003B5C] border border-teal-200 text-xs font-bold transition"
                >
                  {lang === 'bn' ? 'সুস্থতা গাইড' : 'Wellness Guide'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {adultConfirmed && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#003B5C]">
              {t.quickSymptomsTitle}
            </h2>
            <button
              onClick={() => setActiveTab('common')}
              className="text-xs sm:text-sm font-bold text-[#008B9A] hover:underline inline-flex items-center gap-1"
            >
              {lang === 'bn' ? 'সব ২০টি লক্ষণ দেখুন' : 'Browse all 20 pathways'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {QUICK_SYMPTOMS.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab('assessment');
                  handleAssessmentSubmit(item.prompt);
                }}
                className={`p-4 rounded-2xl border text-left space-y-1.5 transition shadow-xs hover:shadow-md ${
                  item.id === 'red_flag_demo'
                    ? 'bg-rose-50/80 border-rose-300 hover:border-[#E05A47]'
                    : 'bg-[#F4F9FB] hover:bg-white border-slate-300/90 hover:border-[#008B9A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm sm:text-base font-extrabold ${
                      item.id === 'red_flag_demo' ? 'text-[#B42318]' : 'text-[#003B5C]'
                    }`}
                  >
                    {lang === 'bn' ? item.labelBn : item.labelEn}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#008B9A] shrink-0" />
                </div>
                <p className="text-xs text-[#3B556E] leading-snug">
                  {lang === 'bn' ? item.descBn : item.descEn}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-300/80 space-y-2 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#008B9A] flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-base text-[#003B5C]">Deterministic Safety First</h3>
          <p className="text-xs sm:text-sm text-[#3B556E] leading-relaxed">
            Red-flag emergency symptoms and paediatric boundaries are screened before AI reasoning. We never prescribe antibiotics, steroids, or commercial brand names.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-300/80 space-y-2 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#008B9A] flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-base text-[#003B5C]">
            PIN-Code & Time-Aware Navigation
          </h3>
          <p className="text-xs sm:text-sm text-[#3B556E] leading-relaxed">
            Enter any 6-digit Indian PIN code to locate nearby pharmacies (within 8–25 km), nursing homes, and multi-specialty hospitals (up to 65 km) across ABDM HFR, data.gov.in & OpenStreetMap.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-300/80 space-y-2 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#008B9A] flex items-center justify-center">
            <HeartPulse className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-base text-[#003B5C]">
            MedCare Pro Wellness Companion
          </h3>
          <p className="text-xs sm:text-sm text-[#3B556E] leading-relaxed">
            Explore daily nutrition, Japanese interval walking, sleep hygiene, India seasonal advisories, age-wise screening reminders, and opt-in daily habit tracking.
          </p>
        </div>
      </section>
    </div>
  );
}
