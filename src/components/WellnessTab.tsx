import React, { useMemo } from 'react';
import {
  Activity,
  BookOpen,
  Calendar,
  CheckSquare,
  HeartPulse,
  HelpCircle,
  Square,
  Sun
} from 'lucide-react';
import {
  AGE_PREVENTIVE_SCHEDULES,
  DAILY_HABITS_LIST,
  MYTH_VS_FACT_ITEMS,
  SEASONAL_INDIA_GUIDANCE,
  WELLNESS_PILLARS
} from '../data/wellnessData';
import type { Language } from '../types/medcare';

interface WellnessTabProps {
  lang: Language;
  selectedSeason: string;
  setSelectedSeason: (v: string) => void;
  selectedAgeGroup: string;
  setSelectedAgeGroup: (v: string) => void;
  checkedScreenings: string[];
  setCheckedScreenings: React.Dispatch<React.SetStateAction<string[]>>;
  habitTrackerOptIn: boolean;
  setHabitTrackerOptIn: (v: boolean) => void;
  completedHabits: string[];
  setCompletedHabits: React.Dispatch<React.SetStateAction<string[]>>;
}

export function WellnessTab({
  lang,
  selectedSeason,
  setSelectedSeason,
  selectedAgeGroup,
  setSelectedAgeGroup,
  checkedScreenings,
  setCheckedScreenings,
  habitTrackerOptIn,
  setHabitTrackerOptIn,
  completedHabits,
  setCompletedHabits
}: WellnessTabProps) {
  const dailyFeaturedPillar = useMemo(() => {
    const istDayIndex = Math.floor((Date.now() + 5.5 * 3600000) / 86400000);
    return WELLNESS_PILLARS[istDayIndex % WELLNESS_PILLARS.length];
  }, []);

  return (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-300/80 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#003B5C] text-xs font-extrabold uppercase tracking-wider">
              <HeartPulse className="w-4 h-4 text-[#008B9A]" />
              MedCare Pro Wellness • A Preventive Healthcare Companion
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#003B5C]">
              {lang === 'bn'
                ? 'দৈনন্দিন সুস্থতা, প্রতিরোধমূলক যত্ন ও স্বাস্থ্য সচেতনতা'
                : 'Evidence-Referenced Daily Wellness & Preventive Health Guide'}
            </h2>
            <p className="text-xs sm:text-sm text-[#3B556E] leading-relaxed">
              {lang === 'bn'
                ? 'সুস্থ জীবনযাপনের জন্য নিয়মিত পুষ্টি, ব্যায়াম, ঘুম, মানসিক প্রশান্তি, মৌসুমি সতর্কতা এবং বয়স-ভিত্তিক স্বাস্থ্য পরীক্ষার নির্ভরযোগ্য তথ্য।'
                : 'Structured daily and weekly preventive education across nutrition, physical activity, sleep hygiene, mental well-being, seasonal India advisories, and age-appropriate health screenings.'}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F4F9FB] border border-slate-300/80 text-xs space-y-1 max-w-xs">
            <div className="font-extrabold text-[#003B5C] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#008B9A]" />
              Editorial & Clinical Governance
            </div>
            <p className="text-[11px] text-[#3B556E] leading-snug">
              General preventive health education only — not personalized medical advice. Content cycle reviewed quarterly against ICMR-NIN, MoHFW & WHO guidelines.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-[#F4F9FB] rounded-2xl border border-slate-300/90 overflow-hidden">
          <div className="lg:col-span-5 h-56 lg:h-auto relative">
            <img
              src={dailyFeaturedPillar.imageUrl}
              alt={dailyFeaturedPillar.imageAlt}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#003B5C]/90 text-white text-[11px] font-bold flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-[#5CE1E6]" />
              Today’s Wellness Spotlight • {dailyFeaturedPillar.pillarEn}
            </span>
          </div>
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#008B9A]">
                {lang === 'bn' ? dailyFeaturedPillar.subtitleBn : dailyFeaturedPillar.subtitleEn}
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#003B5C]">
                {lang === 'bn'
                  ? dailyFeaturedPillar.featuredTitleBn
                  : dailyFeaturedPillar.featuredTitleEn}
              </h3>
              <p className="text-xs sm:text-sm text-[#162B3D] leading-relaxed">
                {lang === 'bn' ? dailyFeaturedPillar.summaryBn : dailyFeaturedPillar.summaryEn}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3B556E]">
              <span>
                <strong>Evidence Reference:</strong> {dailyFeaturedPillar.source}
              </span>
              <span className="font-bold text-[#008B9A]">Daily Content Cycle</span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-lg sm:text-xl font-extrabold text-[#003B5C]">
          {lang === 'bn'
            ? '৬টি মূল প্রতিরোধমূলক সুস্থতা স্তম্ভ'
            : 'Six Core Preventive Wellness Pillars'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {WELLNESS_PILLARS.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-2xl border border-slate-300/90 hover:border-[#008B9A] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="h-44 w-full overflow-hidden bg-slate-100 relative">
                  <img
                    src={item.imageUrl}
                    alt={item.imageAlt}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-lg bg-[#003B5C]/90 text-white text-xs font-extrabold">
                    {lang === 'bn' ? item.pillarBn : item.pillarEn}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <p className="text-xs font-bold text-[#008B9A]">
                    {lang === 'bn' ? item.subtitleBn : item.subtitleEn}
                  </p>
                  <h4 className="text-base font-extrabold text-[#003B5C] leading-snug">
                    {lang === 'bn' ? item.featuredTitleBn : item.featuredTitleEn}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#3B556E] leading-relaxed">
                    {lang === 'bn' ? item.summaryBn : item.summaryEn}
                  </p>
                </div>
              </div>

              <div className="px-5 py-3 bg-[#F4F9FB] border-t border-slate-200 text-[11px] font-semibold text-[#3B556E]">
                Source: {item.source}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-300/90 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base sm:text-lg font-extrabold text-[#003B5C] flex items-center gap-2">
              <Sun className="w-5 h-5 text-[#008B9A]" />
              Seasonal Health Guidance (India)
            </h3>
            <div className="flex gap-1.5">
              {SEASONAL_INDIA_GUIDANCE.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSeason(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                    selectedSeason === s.id
                      ? 'bg-[#003B5C] text-white border-[#003B5C]'
                      : 'bg-slate-50 text-[#3B556E] border-slate-200'
                  }`}
                >
                  {s.id === 'monsoon' ? 'Monsoon' : s.id === 'summer' ? 'Summer' : 'Winter'}
                </button>
              ))}
            </div>
          </div>

          {SEASONAL_INDIA_GUIDANCE.filter((s) => s.id === selectedSeason).map((season) => (
            <div
              key={season.id}
              className="p-4 rounded-xl bg-[#F4F9FB] border border-slate-200 space-y-2.5"
            >
              <div className="text-xs font-extrabold text-[#008B9A]">
                {lang === 'bn' ? season.seasonBn : season.seasonEn}
              </div>
              <h4 className="text-sm font-extrabold text-[#003B5C]">
                {lang === 'bn' ? season.focusBn : season.focusEn}
              </h4>
              <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#162B3D] leading-relaxed">
                {(lang === 'bn' ? season.tipsBn : season.tipsEn).map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
              <p className="text-[11px] font-semibold text-slate-500 pt-1">
                Reference: {season.source}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-300/90 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base sm:text-lg font-extrabold text-[#003B5C] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#008B9A]" />
              Age-Appropriate Screening Reminders
            </h3>
            <div className="flex flex-wrap gap-1">
              {Object.keys(AGE_PREVENTIVE_SCHEDULES).map((ageKey) => (
                <button
                  key={ageKey}
                  onClick={() => setSelectedAgeGroup(ageKey)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                    selectedAgeGroup === ageKey
                      ? 'bg-[#008B9A] text-white border-[#008B9A]'
                      : 'bg-slate-50 text-[#3B556E] border-slate-200'
                  }`}
                >
                  {ageKey}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4F9FB] border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-[#003B5C]">
                {lang === 'bn'
                  ? AGE_PREVENTIVE_SCHEDULES[selectedAgeGroup].labelBn
                  : AGE_PREVENTIVE_SCHEDULES[selectedAgeGroup].labelEn}
              </h4>
              <span className="text-[11px] font-semibold text-slate-500">
                Tap items to mark for doctor visit
              </span>
            </div>
            <ul className="space-y-2">
              {AGE_PREVENTIVE_SCHEDULES[selectedAgeGroup].items.map((itemText, idx) => {
                const key = `${selectedAgeGroup}_${idx}`;
                const isDone = checkedScreenings.includes(key);
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() =>
                        setCheckedScreenings((prev) =>
                          prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
                        )
                      }
                      className="w-full text-left flex items-start gap-2 text-xs text-[#162B3D] hover:text-[#003B5C]"
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4 text-[#008B9A] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className={isDone ? 'line-through text-slate-500' : ''}>{itemText}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-300/90 space-y-4 shadow-2xs">
          <h3 className="text-base sm:text-lg font-extrabold text-[#003B5C] flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#008B9A]" />
            Public Health Awareness: Myth vs. Evidence-Backed Fact
          </h3>
          <div className="space-y-3">
            {MYTH_VS_FACT_ITEMS.map((mf, i) => (
              <div
                key={i}
                className="p-4 rounded-xl bg-[#F4F9FB] border border-slate-200 space-y-1.5"
              >
                <div className="text-xs font-extrabold text-[#B42318]">
                  MYTH: {lang === 'bn' ? mf.mythBn : mf.mythEn}
                </div>
                <div className="text-xs text-[#162B3D] leading-relaxed">
                  <strong className="text-emerald-800">FACT:</strong>{' '}
                  {lang === 'bn' ? mf.factBn : mf.factEn}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  Reference: {mf.source}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-300/90 space-y-4 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-[#003B5C] flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#008B9A]" />
                Daily Habit Check-In (Opt-In)
              </h3>
              <p className="text-[11px] text-[#3B556E] mt-0.5">
                Session-only memory • Zero server tracking or account required
              </p>
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#003B5C] cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={habitTrackerOptIn}
                onChange={(e) => setHabitTrackerOptIn(e.target.checked)}
                className="accent-[#003B5C] rounded"
              />
              Enable
            </label>
          </div>

          {!habitTrackerOptIn ? (
            <div className="p-5 rounded-xl bg-[#F4F9FB] border border-dashed border-slate-300 text-center space-y-2.5">
              <p className="text-xs text-[#3B556E]">
                Want to check off today’s hydration, walking, sleep, and nutrition habits during this session?
              </p>
              <button
                onClick={() => setHabitTrackerOptIn(true)}
                className="px-4 py-2 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold"
              >
                Opt In to Today’s Habit Check-In
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#008B9A]">
                <span>
                  Today’s Progress: {completedHabits.length} / {DAILY_HABITS_LIST.length}
                </span>
                <button
                  onClick={() => setCompletedHabits([])}
                  className="text-[11px] text-slate-500 hover:underline"
                >
                  Reset
                </button>
              </div>
              <ul className="space-y-2">
                {DAILY_HABITS_LIST.map((h) => {
                  const checked = completedHabits.includes(h.id);
                  return (
                    <li key={h.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setCompletedHabits((prev) =>
                            prev.includes(h.id)
                              ? prev.filter((id) => id !== h.id)
                              : [...prev, h.id]
                          )
                        }
                        className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 text-xs font-semibold transition ${
                          checked
                            ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                            : 'bg-[#F4F9FB] border-slate-200 text-[#162B3D]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-700 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span>{lang === 'bn' ? h.labelBn : h.labelEn}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
