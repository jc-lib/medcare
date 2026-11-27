import React, { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck, Sparkles, X } from 'lucide-react';
import {
  BYOK_PROVIDERS,
  detectProviderFromApiKey,
  type ByokProviderId
} from '../services/aiAssistantService';
import type { Language } from '../types/medcare';

export type FallbackChoice = 'unset' | 'deterministic' | 'byok';

interface AiFallbackModalProps {
  open: boolean;
  lang: Language;
  currentChoice: FallbackChoice;
  byokProvider: ByokProviderId;
  byokApiKey: string;
  byokModel: string;
  byokError: string | null;
  onSelectDeterministic: () => void;
  onSaveByok: (provider: ByokProviderId, apiKey: string, model: string) => void;
  onClose: () => void;
}

export function AiFallbackModal({
  open,
  lang,
  currentChoice,
  byokProvider,
  byokApiKey,
  byokModel,
  byokError,
  onSelectDeterministic,
  onSaveByok,
  onClose
}: AiFallbackModalProps) {
  const [selectedOption, setSelectedOption] = useState<'deterministic' | 'byok'>(
    currentChoice === 'byok' ? 'byok' : 'deterministic'
  );
  const [provider, setProvider] = useState<ByokProviderId>(byokProvider);
  const [apiKeyInput, setApiKeyInput] = useState(byokApiKey);
  const [model, setModel] = useState(byokModel);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedOption(currentChoice === 'byok' || Boolean(byokError) ? 'byok' : 'deterministic');
      setProvider(byokProvider);
      setApiKeyInput(byokApiKey);
      setModel(byokModel);
      setValidationError(null);
    }
  }, [open, currentChoice, byokProvider, byokApiKey, byokModel, byokError]);

  if (!open) return null;

  const activeProviderConfig = BYOK_PROVIDERS[provider];

  function handleKeyChange(value: string) {
    setApiKeyInput(value);
    setValidationError(null);
    const detected = detectProviderFromApiKey(value);
    if (detected && detected !== provider) {
      setProvider(detected);
      setModel(BYOK_PROVIDERS[detected].defaultModel);
    }
  }

  function handleProviderChange(nextProvider: ByokProviderId) {
    setProvider(nextProvider);
    setModel(BYOK_PROVIDERS[nextProvider].defaultModel);
    setValidationError(null);
  }

  function handleConfirm() {
    if (selectedOption === 'deterministic') {
      onSelectDeterministic();
      return;
    }
    const trimmedKey = apiKeyInput.trim();
    if (!trimmedKey) {
      setValidationError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার API কী লিখুন অথবা বিল্ট-ইন গাইডেড ক্লিনিকাল মডেল বেছে নিন।'
          : 'Please paste your API key, or choose the Built-in Guided Clinical Model instead.'
      );
      return;
    }
    onSaveByok(provider, trimmedKey, model || activeProviderConfig.defaultModel);
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-300 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#008B9A] shrink-0" />
            <h3 className="font-extrabold text-base text-[#003B5C]">
              {lang === 'bn'
                ? 'লাইভ AI সাময়িকভাবে অনুপলব্ধ — একটি মোড বেছে নিন'
                : 'Live AI Temporarily Unavailable — Choose Mode'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#3B556E] leading-relaxed">
          {lang === 'bn'
            ? 'ডিফল্ট লাইভ AI কোটা শেষ বা সাময়িকভাবে বন্ধ আছে। আপনি সম্পূর্ণ বিনামূল্যে বিল্ট-ইন গাইডেড ক্লিনিকাল মডেল দিয়ে চালিয়ে যেতে পারেন অথবা নিজের AI API কী (BYOK) ব্যবহার করতে পারেন।'
            : 'The default live AI service is currently unavailable or at quota. You can continue for free with our Built-in Guided Clinical Model, or connect your own AI API key (BYOK).'}
        </p>

        {byokError && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
            {byokError}
          </div>
        )}

        {/* Two Clean Options */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              setSelectedOption('deterministic');
              setValidationError(null);
            }}
            className={`w-full text-left p-4 rounded-xl border-2 transition ${
              selectedOption === 'deterministic'
                ? 'border-[#008B9A] bg-teal-50/60'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#008B9A] shrink-0" />
                <span className="text-sm font-extrabold text-[#003B5C]">
                  {lang === 'bn'
                    ? 'বিল্ট-ইন গাইডেড ক্লিনিকাল মডেল (কোনো কী লাগবে না)'
                    : 'Built-in Guided Clinical Model (No Key Needed)'}
                </span>
              </div>
              {selectedOption === 'deterministic' && (
                <CheckCircle2 className="w-4 h-4 text-[#008B9A] shrink-0 mt-0.5" />
              )}
            </div>
            <p className="text-xs text-[#3B556E] mt-1.5 pl-6 leading-relaxed">
              {lang === 'bn'
                ? '২০টি যাচাইকৃত ক্লিনিকাল পাথওয়ে, রেড-ফ্ল্যাগ সতর্কতা, নিরাপদ ঘরোয়া যত্ন ও পিন কোড অনুযায়ী হাসপাতাল/ফার্মেসি খোঁজা — ১০০% বিনামূল্যে।'
                : 'Uses 20 structured clinical pathways, red-flag safety checks, conservative self-care, and full PIN-code Care Finder — 100% free with zero setup.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedOption('byok');
              setValidationError(null);
            }}
            className={`w-full text-left p-4 rounded-xl border-2 transition ${
              selectedOption === 'byok'
                ? 'border-[#008B9A] bg-teal-50/60'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#008B9A] shrink-0" />
                <span className="text-sm font-extrabold text-[#003B5C]">
                  {lang === 'bn'
                    ? 'নিজস্ব AI API কী ব্যবহার করুন (BYOK)'
                    : 'Bring Your Own AI Key (BYOK)'}
                </span>
              </div>
              {selectedOption === 'byok' && (
                <CheckCircle2 className="w-4 h-4 text-[#008B9A] shrink-0 mt-0.5" />
              )}
            </div>
            <p className="text-xs text-[#3B556E] mt-1.5 pl-6 leading-relaxed">
              {lang === 'bn'
                ? 'Groq, Google Gemini, OpenAI অথবা OpenRouter-এর যেকোনো API কী দিয়ে লাইভ AI প্রশ্নোত্তর চালু করুন (শুধুমাত্র বর্তমান সেশনের RAM-এ থাকবে)।'
                : 'Use your own Groq, Google Gemini, OpenAI, or OpenRouter API key for live conversational triage (kept in browser RAM for this session only).'}
            </p>
          </button>
        </div>

        {/* API Key Input — shown ONLY when BYOK is selected */}
        {selectedOption === 'byok' && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#003B5C] mb-1">
                  {lang === 'bn' ? 'AI প্রোভাইডার' : 'AI Provider'}
                </label>
                <select
                  value={provider}
                  onChange={(e) => handleProviderChange(e.target.value as ByokProviderId)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#162B3D]"
                >
                  {Object.values(BYOK_PROVIDERS).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#003B5C] mb-1">
                  {lang === 'bn' ? 'মডেল' : 'Model'}
                </label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#162B3D]"
                >
                  {activeProviderConfig.models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#003B5C] mb-1">
                {lang === 'bn' ? 'আপনার API কী (সেশন-ভিত্তিক)' : 'Your API Key (Session-Only)'}
              </label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => handleKeyChange(e.target.value)}
                placeholder={activeProviderConfig.placeholder}
                autoComplete="off"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-[#162B3D]"
              />
              <p className="text-[11px] text-[#3B556E] mt-1">
                {lang === 'bn'
                  ? 'কী পেস্ট করলে প্রোভাইডার স্বয়ংক্রিয়ভাবে শনাক্ত হবে। এটি কখনো সংরক্ষণ বা সার্ভারে পাঠানো হয় না।'
                  : 'Provider auto-detects from your key prefix (gsk_, AIza, sk-, sk-or-). Never stored to disk.'}
              </p>
            </div>

            {validationError && (
              <p className="text-xs font-semibold text-rose-700">{validationError}</p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleConfirm}
            className="px-5 py-2.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white font-bold text-xs transition"
          >
            {selectedOption === 'deterministic'
              ? lang === 'bn'
                ? 'বিল্ট-ইন মডেল দিয়ে চালিয়ে যান'
                : 'Continue with Built-in Model'
              : lang === 'bn'
              ? 'কী সংযুক্ত করে চালিয়ে যান'
              : 'Connect Key & Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
