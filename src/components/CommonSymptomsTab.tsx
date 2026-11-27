import React from 'react';
import { CLINICAL_PATHWAYS } from '../data/clinicalPathways';
import type { ActiveTab, ClinicalPathway, Language } from '../types/medcare';

interface CommonSymptomsTabProps {
  lang: Language;
  setActiveTab: (tab: ActiveTab) => void;
  onStartPathway: (pathway: ClinicalPathway) => void;
}

export function CommonSymptomsTab({
  lang,
  setActiveTab,
  onStartPathway
}: CommonSymptomsTabProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-300/80 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#003B5C]">
            {lang === 'bn'
              ? '২০টি সাধারণ প্রাপ্তবয়স্ক লক্ষণ ও প্রাথমিক পথ'
              : '20 Core Adult Symptom-Guided Pathways'}
          </h2>
          <p className="text-xs sm:text-sm text-[#3B556E] mt-1">
            {lang === 'bn'
              ? 'যেকোনো লক্ষণে ক্লিক করলে ধাপে ধাপে প্রশ্নোত্তর শুরু হবে। এর বাইরের সমস্যার জন্য আমাদের স্মার্ট AI রাউটার সঠিক বিশেষজ্ঞের সন্ধান দেবে।'
              : 'Select any symptom cluster to launch structured follow-up questions. Concerns beyond these 20 pathways are handled by our conversational AI router.'}
          </p>
        </div>
        <button
          onClick={() => setActiveTab('assessment')}
          className="px-4 py-2.5 rounded-xl bg-[#003B5C] text-white text-xs sm:text-sm font-bold"
        >
          {lang === 'bn' ? 'অন্য লক্ষণ লিখুন →' : 'Describe Custom Symptom →'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CLINICAL_PATHWAYS.map((pw, idx) => (
          <div
            key={pw.id}
            className="bg-[#F4F9FB] hover:bg-white p-5 rounded-2xl border border-slate-300/90 hover:border-[#008B9A] transition flex flex-col justify-between gap-4 shadow-xs hover:shadow-md"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-teal-200 text-[#008B9A] text-[11px] font-bold">
                  #{idx + 1} • {pw.category}
                </span>
                <span className="text-[11px] font-semibold text-[#3B556E]">{pw.specialty}</span>
              </div>
              <h3 className="font-extrabold text-base text-[#003B5C]">
                {lang === 'bn' ? pw.symptomBn : pw.symptomEn}
              </h3>
              <p className="text-xs text-[#3B556E] line-clamp-2">
                {(lang === 'bn' ? pw.differentialsBn : pw.differentialsEn)[0]}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200/90 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-600 truncate">{pw.sourceCitation}</span>
              <button
                onClick={() => onStartPathway(pw)}
                className="px-3.5 py-1.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold shrink-0 shadow-2xs"
              >
                {lang === 'bn' ? 'মূল্যায়ন শুরু' : 'Start Q&A'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
