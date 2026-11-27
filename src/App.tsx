import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Globe, RefreshCw, ShieldAlert } from 'lucide-react';
import { AiFallbackModal, type FallbackChoice } from './components/AiFallbackModal';
import { AssessmentTab } from './components/AssessmentTab';
import { CareFinderTab } from './components/CareFinderTab';
import { CommonSymptomsTab } from './components/CommonSymptomsTab';
import { HomeTab } from './components/HomeTab';
import { IstClockBadge } from './components/IstClockBadge';
import { MedCareLogo } from './components/MedCareLogo';
import { SummaryTab } from './components/SummaryTab';
import { WellnessTab } from './components/WellnessTab';
import {
  CLINICAL_PATHWAYS,
  checkRedFlags,
  extractOtcIngredientTokens,
  hasPhysicalSymptomDescriptor
} from './data/clinicalPathways';
import { TRANSLATIONS } from './data/translations';
import { IMPORTANT_MEDICAL_AGENCIES } from './data/wellnessData';
import {
  BYOK_PROVIDERS,
  checkDefaultAiProxyAvailable,
  queryClinicalAiAssistant,
  type ByokProviderId
} from './services/aiAssistantService';
import { runCareFinderPipeline } from './services/careSearchService';
import { ensureHospitalDirectoryLoaded } from './services/hospitalDirectoryService';
import type {
  ActiveTab,
  ChatMessage,
  ClinicalPathway,
  Coordinates,
  ExtractedFact,
  Facility,
  Language,
  RedFlagAlert,
  UploadedDoc,
  UrgencyLevel
} from './types/medcare';
import { getBanglaSuggestionsForWord } from './utils/banglaPhonetic';
import { matchesSpecialtyFilter, normalizeSpecialtyToFilterOption } from './utils/geoAndClock';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [adultConfirmed, setAdultConfirmed] = useState(true);

  // Q&A Assessment & Deterministic Safety State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [extractedFacts, setExtractedFacts] = useState<ExtractedFact[]>([]);
  const [activePathway, setActivePathway] = useState<ClinicalPathway | null>(null);
  const [questionStep, setQuestionStep] = useState(0);
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('GREY');
  const [redFlagAlert, setRedFlagAlert] = useState<RedFlagAlert | null>(null);
  const [differentialList, setDifferentialList] = useState<string[]>([]);
  const [selfCareSteps, setSelfCareSteps] = useState<string[]>([]);
  const [allergyStatus, setAllergyStatus] = useState<'unknown' | 'none' | 'yes'>('unknown');
  const [pregnancyStatus, setPregnancyStatus] = useState<'unknown' | 'yes'>('unknown');
  const [otcDecision, setOtcDecision] = useState<'WITHHELD' | 'ALLOW' | 'BLOCKED'>('WITHHELD');
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [docNoteInput, setDocNoteInput] = useState('');

  // Care Finder (PIN-Code, Single-File 30k Directory & Live OSM) State
  const [pinInput, setPinInput] = useState('');
  const [activePin, setActivePin] = useState('');
  const [isGpsMode, setIsGpsMode] = useState(false);
  const [resolvedLocality, setResolvedLocality] = useState('');
  const [coords, setCoords] = useState<Coordinates>({ lat: 20.5937, lon: 78.9629 });
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('All Specialties');
  const [pharmacyRadiusKm, setPharmacyRadiusKm] = useState(8);
  const [sortBy, setSortBy] = useState('distance');
  const [cashlessOnly, setCashlessOnly] = useState(false);
  const [tpaSchemeFilter, setTpaSchemeFilter] = useState('all');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [isSearchingCare, setIsSearchingCare] = useState(false);
  const [careSearchStatus, setCareSearchStatus] = useState('');
  const [lastFetchedTime, setLastFetchedTime] = useState('');
  const searchSeqRef = useRef(0);

  // Permanent Wellness Module State (Session-Only Opt-In)
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('30-44');
  const [selectedSeason, setSelectedSeason] = useState('monsoon');
  const [habitTrackerOptIn, setHabitTrackerOptIn] = useState(false);
  const [completedHabits, setCompletedHabits] = useState<string[]>([]);
  const [checkedScreenings, setCheckedScreenings] = useState<string[]>([]);

  // Silent Default Live AI Proxy + On-Demand Fallback / BYOK State (RAM-Only)
  const [proxyAiUnavailable, setProxyAiUnavailable] = useState(false);
  const [fallbackChoice, setFallbackChoice] = useState<FallbackChoice>('unset');
  const [fallbackModalOpen, setFallbackModalOpen] = useState(false);
  const [byokProvider, setByokProvider] = useState<ByokProviderId>('groq');
  const [byokApiKey, setByokApiKey] = useState('');
  const [byokModel, setByokModel] = useState(BYOK_PROVIDERS.groq.defaultModel);
  const [byokError, setByokError] = useState<string | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [summaryConsentChecked, setSummaryConsentChecked] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [outOfScopeTurnCount, setOutOfScopeTurnCount] = useState(0);
  const [assessmentClosed, setAssessmentClosed] = useState(false);
  const [awaitingFinalConfirm, setAwaitingFinalConfirm] = useState(false);
  const [pendingClosure, setPendingClosure] = useState<{
    replyEn: string;
    replyBn: string;
    badge: string;
    urgency: UrgencyLevel;
    specialty: string;
    explanations: string[];
    selfCare: string[];
    pathway: ClinicalPathway | null;
    replyLang: Language;
  } | null>(null);

  // Phonetic English-to-Bengali Typing Assistant State
  const [phoneticBnEnabled, setPhoneticBnEnabled] = useState(true);
  const [lastRawEnglishInput, setLastRawEnglishInput] = useState('');

  const t = TRANSLATIONS[lang];

  const activeWordSuggestions = useMemo(() => {
    if (lang !== 'bn' || !phoneticBnEnabled) return [];
    const tokens = chatInput.split(/\s+/);
    const currentToken = tokens[tokens.length - 1] || '';
    return getBanglaSuggestionsForWord(currentToken);
  }, [chatInput, lang, phoneticBnEnabled]);

  function handleSmartSymptomInputChange(newValue: string) {
    setLastRawEnglishInput(newValue);
    if (lang === 'bn' && phoneticBnEnabled && newValue.endsWith(' ') && newValue.length > chatInput.length) {
      const trimmed = newValue.slice(0, -1);
      const parts = trimmed.split(/\s+/);
      const lastWord = parts[parts.length - 1] || '';
      const suggestions = getBanglaSuggestionsForWord(lastWord);
      if (suggestions.length > 0 && suggestions[0] !== lastWord) {
        parts[parts.length - 1] = suggestions[0];
        setChatInput(`${parts.join(' ')} `);
        return;
      }
    }
    setChatInput(newValue);
  }

  function applyBanglaSuggestion(chosenWord: string) {
    const parts = chatInput.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
      setChatInput(`${chosenWord} `);
    } else {
      parts[parts.length - 1] = chosenWord;
      setChatInput(`${parts.join(' ')} `);
    }
  }

  function handleClearSession() {
    setChatInput('');
    setChatMessages([]);
    setExtractedFacts([]);
    setActivePathway(null);
    setQuestionStep(0);
    setUrgencyLevel('GREY');
    setRedFlagAlert(null);
    setDifferentialList([]);
    setSelfCareSteps([]);
    setAllergyStatus('unknown');
    setPregnancyStatus('unknown');
    setOtcDecision('WITHHELD');
    setUploadedDocs([]);
    setDocNoteInput('');
    setSummaryConsentChecked(false);
    setCompletedHabits([]);
    setCheckedScreenings([]);
    setHabitTrackerOptIn(false);
    setOutOfScopeTurnCount(0);
    setAssessmentClosed(false);
    setAwaitingFinalConfirm(false);
    setPendingClosure(null);
    if (byokApiKey) {
      setByokApiKey('');
      setByokError(null);
      setFallbackChoice('unset');
    }
  }

  // Silently check default live AI availability in the background (no UI clutter)
  useEffect(() => {
    let cancelled = false;
    checkDefaultAiProxyAvailable().then((available) => {
      if (!cancelled && !available) {
        setProxyAiUnavailable(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  async function tryLiveClinicalAi(args: {
    userText: string;
    history: ChatMessage[];
    facts: ExtractedFact[];
    attachedNotes: string;
    language: Language;
    userTurnCount: number;
  }) {
    // If user explicitly chose Built-in Guided Clinical Model, skip remote AI calls
    if (fallbackChoice === 'deterministic') {
      return null;
    }

    // If user configured BYOK, call their chosen provider directly
    if (fallbackChoice === 'byok' && byokApiKey.trim()) {
      setIsAiThinking(true);
      try {
        const res = await queryClinicalAiAssistant({
          mode: 'byok',
          byokProvider,
          byokApiKey,
          byokModel,
          ...args
        });
        if (res.ok && res.data) {
          setByokError(null);
          return res.data;
        }
        setByokError(
          lang === 'bn'
            ? 'আপনার দেওয়া API কী কাজ করেনি বা কোটা শেষ হয়েছে। অনুগ্রহ করে কী পরীক্ষা করুন অথবা বিল্ট-ইন গাইডেড ক্লিনিকাল মডেল বেছে নিন।'
            : 'Your API key could not be reached or has reached its quota. Please check your key or switch to the Built-in Guided Clinical Model.'
        );
        setFallbackModalOpen(true);
        return null;
      } finally {
        setIsAiThinking(false);
      }
    }

    // If default proxy was already detected as unavailable/exhausted, prompt Built-in vs BYOK once
    if (proxyAiUnavailable) {
      if (fallbackChoice === 'unset') {
        setFallbackModalOpen(true);
      }
      return null;
    }

    // Default behavior: silently try built-in live AI proxy first
    setIsAiThinking(true);
    try {
      const res = await queryClinicalAiAssistant({
        mode: 'proxy',
        byokProvider,
        byokApiKey: '',
        byokModel,
        ...args
      });
      if (res.ok && res.data) {
        return res.data;
      }
      // Proxy unavailable or Groq token exhausted -> reveal Built-in vs BYOK choice
      setProxyAiUnavailable(true);
      if (fallbackChoice === 'unset') {
        setFallbackModalOpen(true);
      }
      return null;
    } finally {
      setIsAiThinking(false);
    }
  }

  function isProceedWithoutAdditions(input: string): boolean {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed || trimmed.length > 60) return false;
    // Never skip if the user added pregnancy, allergy, or physical symptom details
    if (
      /allerg|pregnan|breastfeed|অ্যালার্জি|গর্ভবতী/.test(trimmed) ||
      hasPhysicalSymptomDescriptor(trimmed)
    ) {
      return false;
    }
    return (
      /^(no|nope|nah|nothing|nothing else|none|no thanks|no thank you|all good|that'?s all|thats all|go ahead|proceed|start|yes|ok|okay|ready|prepare|na|nai|nei|kichu na|kichu nei|ar na|ar kichu na|ar kichu nei|konota na|ha|hyan|bolun|din|karun|korun|koren|shuru korun|shuru karun|prepare korun)[.!?\s]*$/i.test(
        trimmed
      ) ||
      /^(না|নাই|নেই|আর না|আর কিছু না|আর কিছু নেই|কিছু না|কিছু নেই|হ্যাঁ|বলুন|দিন|করুন|করেন|শুরু করুন|পরামর্শ দিন|প্রস্তুত করুন|এখনই দিন|হয়েছে)[।.!?\s]*$/.test(
        input.trim()
      )
    );
  }

  // Ensures a closing message NEVER asks a follow-up question once the chat input box is locked
  function buildClosingSummaryReply(rawReply: string, specialty: string, targetLang: Language): string {
    const cleanSpecialty = specialty || 'General Physician';
    const sentences = (rawReply || '')
      .split(/(?<=[।.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s && !/[?？]/.test(s));
    const safeLead = sentences.join(' ').trim();

    if (targetLang === 'bn') {
      const closingLine = `আপনার দেওয়া তথ্যের ভিত্তিতে সম্ভাব্য কারণ, নিরাপদ ঘরোয়া যত্ন এবং ${cleanSpecialty}-এর পরামর্শ নিচে প্রস্তুত করা হয়েছে। আপনি নিচে থেকে নিকটস্থ হাসপাতাল ও ডাক্তার দেখতে বা ডাক্তারের সারাংশ (PDF) সংরক্ষণ করতে পারেন।`;
      return safeLead && safeLead.length >= 25 ? `${safeLead} ${closingLine}` : closingLine;
    }

    const closingLine = `Based on the details you shared, I have prepared your possible non-diagnostic explanations, conservative self-care steps, and ${cleanSpecialty} guidance below. You can now explore nearby facilities in Care Finder or export your Consultation Summary (PDF).`;
    return safeLead && safeLead.length >= 25 ? `${safeLead} ${closingLine}` : closingLine;
  }

  function handleFinalizeAssessmentNow() {
    if (!pendingClosure) {
      setAwaitingFinalConfirm(false);
      setAssessmentClosed(true);
      return;
    }
    const p = pendingClosure;
    setAwaitingFinalConfirm(false);
    setPendingClosure(null);
    setUrgencyLevel(p.urgency);
    if (p.specialty) {
      setSpecialtyFilter(normalizeSpecialtyToFilterOption(p.specialty));
    }
    if (p.explanations.length > 0) setDifferentialList(p.explanations);
    if (p.selfCare.length > 0) setSelfCareSteps(p.selfCare);

    // Compute final OTC safety gate using current state
    let nextOtc: 'WITHHELD' | 'ALLOW' | 'BLOCKED' = 'WITHHELD';
    if (pregnancyStatus === 'yes') {
      nextOtc = 'BLOCKED';
    } else if (p.pathway?.otcGeneric) {
      const tokens = extractOtcIngredientTokens(p.pathway.otcGeneric);
      const hasDup = uploadedDocs.some((d) =>
        tokens.some((tok) => d.notes.toLowerCase().includes(tok))
      );
      if (hasDup) nextOtc = 'BLOCKED';
      else if (allergyStatus === 'none') nextOtc = 'ALLOW';
    }
    setOtcDecision(nextOtc);
    setAssessmentClosed(true);

    setChatMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        text: p.replyLang === 'bn' ? p.replyBn : p.replyEn,
        badge: p.badge,
        offerCareFinder: true
      }
    ]);
  }

  async function handleAssessmentSubmit(
    rawInput?: string,
    overrideOptions?: { pathway?: ClinicalPathway; resetStep?: boolean }
  ) {
    const text = (rawInput ?? chatInput).trim();
    if (!text) return;

    const baseHistory = overrideOptions?.resetStep ? [] : chatMessages;
    const baseFacts = overrideOptions?.resetStep ? [] : extractedFacts;
    const currentStep = overrideOptions?.resetStep ? 0 : questionStep;
    const wasAwaitingFinalConfirm = overrideOptions?.resetStep ? false : awaitingFinalConfirm;
    const savedPendingClosure = overrideOptions?.resetStep ? null : pendingClosure;

    const updatedHistory: ChatMessage[] = [...baseHistory, { role: 'user', text }];
    setChatMessages(updatedHistory);
    setChatInput('');
    if (overrideOptions?.resetStep) {
      setAssessmentClosed(false);
      setAwaitingFinalConfirm(false);
      setPendingClosure(null);
      setRedFlagAlert(null);
      setOutOfScopeTurnCount(0);
    }

    // Layer A: Deterministic Red-Flag & Under-18 Gate
    const redFlagHit = checkRedFlags(text);
    if (redFlagHit) {
      setUrgencyLevel(redFlagHit.level);
      setRedFlagAlert(redFlagHit);
      setOtcDecision('BLOCKED');
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: lang === 'bn' ? redFlagHit.messageBn : redFlagHit.messageEn,
          badge: redFlagHit.level === 'RED' ? 'EMERGENCY — CALL 112' : 'AGE BOUNDARY'
        }
      ]);
      return;
    }

    const lower = text.toLowerCase();
    const isBengaliScript = /[\u0980-\u09FF]/.test(text);
    const replyLang: Language = isBengaliScript ? 'bn' : lang;

    const isNoneOfThese =
      /\b(none of these|none|konota nei|konotai na|konota na|kichu na|onno kichu|other symptom)\b/i.test(
        lower
      ) ||
      text.includes('কোনোটা নেই') ||
      text.includes('কোনোটাই না') ||
      text.includes('অন্য সমস্যা');

    // Pure greeting / small-talk detector (never triggers medical advice, urgency, or AI hallucinated self-care)
    const isPureGreetingOrAck =
      /^(hi|hello|hey|hii+|helo|namaste|namaskar|good morning|good afternoon|good evening|how are you|who are you|what can you do|help|yes|yeah|yep|ok|okay|hmm|hm|thanks|thank you|hyan|ha|thik ache|kemon achen|kemon acho)[.!?\s]*$/i.test(
        lower
      ) ||
      /^(হাই|হ্যালো|হ্যালো!|নমস্কার|আসসালামু আলাইকুম|সুপ্রভাত|শুভ সকাল|শুভ বিকাল|শুভ সন্ধ্যা|কেমন আছেন|কেমন আছো|হ্যাঁ|জি|হুম|ঠিক আছে|ধন্যবাদ|সাহায্য করুন)[।.!?\s]*$/.test(
        text
      );

    // Clearly non-medical / off-topic question detector (travel, trains, routes, weather, sports, politics, recipes, coding)
    const isObviouslyOffTopic =
      !hasPhysicalSymptomDescriptor(text) &&
      (/\b(how to go|how do i go|how to reach|route to|distance to|train|bus|flight|metro|ticket|hotel|weather|temperature outside|rain today|cricket|football|ipl|score|election|prime minister|movie|song|recipe|cook|biryani|capital of|math|solve|code|python|javascript|stock|share price|kolkata|delhi|mumbai|bangalore)\b/i.test(
        lower
      ) ||
        /(কিভাবে যাব|কি ভাবে জাব|কীভাবে যাব|কিভাবে যাবো|কি ভাবে যাবো|কীভাবে যাবো|রুট|ট্রেন|বাস|ফ্লাইট|মেট্রো|টিকিট|হোটেল|আবহাওয়া|বৃষ্টি|ক্রিকেট|ফুটবল|সিনেমা|গান|রান্না|রেসিপি|রাজনীতি|খবর)/.test(
          text
        ));

    const matchedOnCurrentText =
      overrideOptions?.pathway ||
      CLINICAL_PATHWAYS.find((p) =>
        p.keywords.some((kw) => lower.includes(kw.toLowerCase()))
      ) ||
      null;

    const currentTextHasHealthContext =
      Boolean(matchedOnCurrentText) ||
      hasPhysicalSymptomDescriptor(text) ||
      lower.includes('allerg') ||
      lower.includes('pregnan') ||
      lower.includes('breastfeed') ||
      text.includes('অ্যালার্জি') ||
      text.includes('গর্ভবতী');

    const commonSymptomChips = [
      { labelEn: 'Fever & Body Ache', labelBn: 'জ্বর ও গায়ে ব্যথা', promptEn: 'I have fever and body ache', promptBn: 'আমার জ্বর ও গায়ে ব্যথা হচ্ছে' },
      { labelEn: 'Stomach Pain / Loose Motion', labelBn: 'পেট ব্যথা / পাতলা পায়খানা', promptEn: 'I have stomach pain and loose motion', promptBn: 'আমার পেট ব্যথা ও পাতলা পায়খানা হচ্ছে' },
      { labelEn: 'Cold, Cough & Sore Throat', labelBn: 'সর্দি, কাশি ও গলা ব্যথা', promptEn: 'I have cold, cough and sore throat', promptBn: 'আমার সর্দি, কাশি ও গলা ব্যথা হচ্ছে' },
      { labelEn: 'Acidity & Gas', labelBn: 'অ্যাসিডিটি ও গ্যাস', promptEn: 'I have acidity and gas in stomach', promptBn: 'আমার অ্যাসিডিটি ও গ্যাস হয়েছে' },
      { labelEn: 'Headache / Migraine', labelBn: 'মাথাব্যথা / মাইগ্রেন', promptEn: 'I have a persistent headache', promptBn: 'আমার মাথাব্যথা হচ্ছে' },
      { labelEn: 'Back, Neck or Joint Pain', labelBn: 'কোমর, ঘাড় বা গাঁটে ব্যথা', promptEn: 'I have lower back and joint pain', promptBn: 'আমার কোমর ও গাঁটে ব্যথা হচ্ছে' },
      { labelEn: 'Skin Rash & Itching', labelBn: 'ত্বকে র‍্যাশ ও চুলকানি', promptEn: 'I have an itchy skin rash', promptBn: 'আমার ত্বকে র‍্যাশ ও চুলকানি হচ্ছে' },
      { labelEn: 'Burning Urination', labelBn: 'প্রস্রাবে জ্বালাপোড়া', promptEn: 'I have burning sensation while urinating', promptBn: 'আমার প্রস্রাবে জ্বালাপোড়া হচ্ছে' }
    ];

    // Gate 1: Pure greeting before any health issue has been stated — greet warmly with ZERO clinical assumptions or self-care
    if (!wasAwaitingFinalConfirm && baseFacts.length === 0 && isPureGreetingOrAck) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            replyLang === 'bn'
              ? 'নমস্কার! আমি MedCare Pro—প্রাপ্তবয়স্কদের (১৮+) স্বাস্থ্য সমস্যা, শারীরিক উপসর্গ ও নিকটস্থ চিকিৎসাসেবা খুঁজতে সাহায্য করি। আপনার কী শারীরিক সমস্যা বা উপসর্গ হচ্ছে তা একটু বিস্তারিত লিখুন (কোথায় এবং কতদিন ধরে হচ্ছে)।'
              : "Hello! I'm MedCare Pro—here to help with adult (18+) health concerns, physical symptoms, and finding nearby care. Please tell me what physical symptom or health issue you are experiencing (where and since when).",
          badge: 'MedCare Pro'
        }
      ]);
      return;
    }

    // Gate 2: Non-health / off-topic question — politely remind user this assistant is strictly for health & medical guidance,
    // without generating fake medical explanations, self-care, or counting toward clinical closure
    if (
      !wasAwaitingFinalConfirm &&
      !isNoneOfThese &&
      (isObviouslyOffTopic || (baseFacts.length === 0 && !currentTextHasHealthContext))
    ) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            replyLang === 'bn'
              ? 'দুঃখিত, আমি শুধুমাত্র প্রাপ্তবয়স্কদের (১৮+) স্বাস্থ্য ও চিকিৎসা-সংক্রান্ত পরামর্শ এবং নিকটস্থ হাসপাতাল বা ফার্মেসি খুঁজতে সাহায্য করতে পারি। ভ্রমণ বা স্বাস্থ্য-বহির্ভূত সাধারণ প্রশ্নের উত্তর আমি দিতে পারি না। আপনার কোনো শারীরিক উপসর্গ বা স্বাস্থ্য সমস্যা থাকলে নিচে লিখুন, অথবা সাধারণ লক্ষণগুলো থেকে একটি বেছে নিন।'
              : "I'm sorry, I can only assist with adult (18+) health concerns, physical symptoms, and finding nearby healthcare facilities—I cannot answer travel or non-medical questions. If you have any health concern, please describe your symptom below or tap a common option to begin.",
          badge: 'MedCare Pro',
          suggestedSymptoms: baseFacts.length === 0 ? commonSymptomChips : undefined
        }
      ]);
      return;
    }

    const newFacts: ExtractedFact[] = [...baseFacts];
    const addFact = (field: string, value: string) => {
      if (!newFacts.some((f) => f.field === field && f.value.toLowerCase() === value.toLowerCase())) {
        newFacts.push({ field, value, source: 'user' });
      }
    };

    if (!isNoneOfThese) {
      if (newFacts.length === 0) {
        addFact('Primary Concern', text);
      } else {
        addFact(`Follow-up (${newFacts.length})`, text);
      }
    }

    // Compute updated allergy & pregnancy flags synchronously (fixes stale React state clinical safety bug!)
    let nextAllergyStatus = allergyStatus;
    let nextPregnancyStatus = pregnancyStatus;

    if (lower.includes('no allerg') || lower.includes('কোনো অ্যালার্জি নেই')) {
      nextAllergyStatus = 'none';
      setAllergyStatus('none');
      addFact('Allergies', 'None reported');
    } else if (lower.includes('allerg') || lower.includes('অ্যালার্জি')) {
      nextAllergyStatus = 'yes';
      setAllergyStatus('yes');
      addFact('Allergies', text);
    }

    if (lower.includes('pregnan') || lower.includes('breastfeed') || lower.includes('গর্ভবতী')) {
      nextPregnancyStatus = 'yes';
      setPregnancyStatus('yes');
      setOtcDecision('BLOCKED');
      addFact('Pregnancy / Lactation', 'Reported — Clinician review required');
    }

    setExtractedFacts(newFacts);

    const meaningfulUserTurns = newFacts.length;

    const combinedContext = `${newFacts.map((f) => f.value).join(' ')} ${text}`.toLowerCase();
    const matched =
      overrideOptions?.pathway ||
      (overrideOptions?.resetStep ? null : activePathway) ||
      matchedOnCurrentText ||
      CLINICAL_PATHWAYS.find((p) =>
        p.keywords.some((kw) => combinedContext.includes(kw.toLowerCase()))
      ) ||
      null;

    if (matched) {
      setActivePathway(matched);
      setSpecialtyFilter(normalizeSpecialtyToFilterOption(matched.specialty));
    }

    const evaluateSafeOtcDecision = (pathway: ClinicalPathway | null) => {
      if (nextPregnancyStatus === 'yes') return 'BLOCKED' as const;
      if (!pathway?.otcGeneric) return 'WITHHELD' as const;
      const tokens = extractOtcIngredientTokens(pathway.otcGeneric);
      const hasDuplicateMed = uploadedDocs.some((d) => {
        const noteLower = d.notes.toLowerCase();
        return tokens.some((tok) => noteLower.includes(tok));
      });
      if (hasDuplicateMed) return 'BLOCKED' as const;
      if (nextAllergyStatus === 'none') return 'ALLOW' as const;
      return 'WITHHELD' as const;
    };

    const askBeforeClosing = (closurePayload: {
      replyEn: string;
      replyBn: string;
      badge: string;
      urgency: UrgencyLevel;
      specialty: string;
      explanations: string[];
      selfCare: string[];
      pathway: ClinicalPathway | null;
      replyLang: Language;
    }) => {
      setPendingClosure(closurePayload);
      setAwaitingFinalConfirm(true);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            closurePayload.replyLang === 'bn'
              ? 'তথ্যগুলো জানানোর জন্য ধন্যবাদ। আপনার জন্য পরামর্শ ও পরবর্তী পদক্ষেপ তৈরি করার আগে আর কিছু কি যোগ করতে চান—যেমন অন্য কোনো লক্ষণ, অ্যালার্জি, গর্ভাবস্থা বা চলমান ওষুধ—নাকি এখনই আপনার সারাংশ ও পরামর্শ প্রস্তুত করব?'
              : "Thank you for sharing those details. Before I put together your guidance and next steps, is there anything else you'd like to add—such as other symptoms, allergies, pregnancy, or current medicines—or should I go ahead and prepare your summary?",
          badge: closurePayload.replyLang === 'bn' ? 'চূড়ান্ত করার আগে' : 'Before We Finish',
          offerFinalizeConfirmation: true
        }
      ]);
    };

    // If we asked "anything else to add?" and user simply confirmed "no / go ahead", finalize immediately!
    if (wasAwaitingFinalConfirm && savedPendingClosure && isProceedWithoutAdditions(text)) {
      setAwaitingFinalConfirm(false);
      setPendingClosure(null);
      setUrgencyLevel(savedPendingClosure.urgency);
      if (savedPendingClosure.specialty) {
        setSpecialtyFilter(normalizeSpecialtyToFilterOption(savedPendingClosure.specialty));
      }
      if (savedPendingClosure.explanations.length > 0) {
        setDifferentialList(savedPendingClosure.explanations);
      }
      if (savedPendingClosure.selfCare.length > 0) {
        setSelfCareSteps(savedPendingClosure.selfCare);
      }
      setOtcDecision(evaluateSafeOtcDecision(savedPendingClosure.pathway || matched));
      setAssessmentClosed(true);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            savedPendingClosure.replyLang === 'bn'
              ? savedPendingClosure.replyBn
              : savedPendingClosure.replyEn,
          badge: savedPendingClosure.badge,
          offerCareFinder: true
        }
      ]);
      return;
    }

    // Primary Intelligence: Silently try default live AI (or user's BYOK key) first
    const aiResult = await tryLiveClinicalAi({
      userText: text,
      history: baseHistory,
      facts: newFacts,
      attachedNotes: uploadedDocs.map((d) => `${d.name}: ${d.notes}`).join(' | '),
      language: replyLang,
      userTurnCount: wasAwaitingFinalConfirm ? 3 : Math.max(1, meaningfulUserTurns)
    });

    if (aiResult && aiResult.reply) {
      if (aiResult.isComplete && !isNoneOfThese && !wasAwaitingFinalConfirm) {
        askBeforeClosing({
          replyEn: buildClosingSummaryReply(aiResult.reply, aiResult.recommendedSpecialty, 'en'),
          replyBn: buildClosingSummaryReply(aiResult.reply, aiResult.recommendedSpecialty, 'bn'),
          badge: `Assessment Complete • ${aiResult.recommendedSpecialty}`,
          urgency: aiResult.urgency,
          specialty: aiResult.recommendedSpecialty,
          explanations: aiResult.explanations,
          selfCare: aiResult.selfCare,
          pathway: matched,
          replyLang
        });
        return;
      }

      setAwaitingFinalConfirm(false);
      setPendingClosure(null);
      setUrgencyLevel(aiResult.urgency);
      if (aiResult.recommendedSpecialty) {
        setSpecialtyFilter(normalizeSpecialtyToFilterOption(aiResult.recommendedSpecialty));
      }
      if (aiResult.explanations.length > 0) {
        setDifferentialList(aiResult.explanations);
      }
      if (aiResult.selfCare.length > 0) {
        setSelfCareSteps(aiResult.selfCare);
      }
      setOtcDecision(evaluateSafeOtcDecision(matched));
      const shouldCloseNow = (aiResult.isComplete || wasAwaitingFinalConfirm) && !isNoneOfThese;
      if (shouldCloseNow) {
        setAssessmentClosed(true);
      }
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: shouldCloseNow
            ? buildClosingSummaryReply(aiResult.reply, aiResult.recommendedSpecialty, replyLang)
            : aiResult.reply,
          badge: shouldCloseNow
            ? `Assessment Complete • ${aiResult.recommendedSpecialty}`
            : 'MedCare Pro',
          offerCareFinder: shouldCloseNow
        }
      ]);
      return;
    }

    // If user added extra details in response to the pre-closure check-in (deterministic mode), incorporate & finalize warmly!
    if (wasAwaitingFinalConfirm && savedPendingClosure) {
      const finalPathway = matched || savedPendingClosure.pathway;
      setAwaitingFinalConfirm(false);
      setPendingClosure(null);
      setUrgencyLevel(savedPendingClosure.urgency);
      if (finalPathway) {
        setSpecialtyFilter(normalizeSpecialtyToFilterOption(finalPathway.specialty));
        setDifferentialList(replyLang === 'bn' ? finalPathway.differentialsBn : finalPathway.differentialsEn);
        setSelfCareSteps(replyLang === 'bn' ? finalPathway.selfCareBn : finalPathway.selfCareEn);
      } else {
        if (savedPendingClosure.explanations.length > 0) setDifferentialList(savedPendingClosure.explanations);
        if (savedPendingClosure.selfCare.length > 0) setSelfCareSteps(savedPendingClosure.selfCare);
      }
      setOtcDecision(evaluateSafeOtcDecision(finalPathway));
      setAssessmentClosed(true);

      const addedPrefixEn = 'Noted — I have included those additional details in your summary. ';
      const addedPrefixBn = 'নোট করা হয়েছে — আপনার অতিরিক্ত তথ্যটিও সারাংশে যুক্ত করা হয়েছে। ';
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            replyLang === 'bn'
              ? `${addedPrefixBn}${savedPendingClosure.replyBn}`
              : `${addedPrefixEn}${savedPendingClosure.replyEn}`,
          badge: savedPendingClosure.badge,
          offerCareFinder: true
        }
      ]);
      return;
    }

    // Offline / Fallback Deterministic Engine
    if (isNoneOfThese) {
      setUrgencyLevel('GREY');
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            replyLang === 'bn'
              ? 'ঠিক আছে। অনুগ্রহ করে আপনার ভাষায় লিখুন শরীরের ঠিক কোথায় কী ধরনের অস্বস্তি বা ব্যথা হচ্ছে এবং কতদিন ধরে হচ্ছে?'
              : 'Understood. Please describe in your own words where in your body you feel pain or discomfort and how long it has been happening:',
          badge: 'Describe Custom Symptom'
        }
      ]);
      return;
    }

    if (matched) {
      const nextStep = currentStep + 1;
      setQuestionStep(nextStep);
      setDifferentialList(replyLang === 'bn' ? matched.differentialsBn : matched.differentialsEn);
      setSelfCareSteps(replyLang === 'bn' ? matched.selfCareBn : matched.selfCareEn);

      if (nextStep <= matched.questionsEn.length) {
        setUrgencyLevel('YELLOW');
        let qText =
          replyLang === 'bn' ? matched.questionsBn[nextStep - 1] : matched.questionsEn[nextStep - 1];

        // Avoid asking prolonged-duration clauses (e.g. ">10 days") if user already stated recent onset ("yesterday" / "কাল থেকে")
        const statedRecentOnset =
          /\b(today|yesterday|last night|1 day|2 days|kal|gotokal|aj|ajke)\b/i.test(combinedContext) ||
          /(কাল|গতকাল|আজ|আজকে|১ দিন|২ দিন|একদিন|দুদিন)/.test(combinedContext);
        if (statedRecentOnset && nextStep >= 2) {
          if (replyLang === 'bn' && /(১০ দিন|৭ দিন|৫ দিন|২ সপ্তাহ|সপ্তাহের বেশি|দিনের বেশি)/.test(qText)) {
            qText = 'যেহেতু সমস্যাটি সম্প্রতি শুরু হয়েছে, এর সাথে কি তীব্র জ্বর, প্রচণ্ড ব্যথা বা অন্য কোনো নতুন লক্ষণ আছে?';
          } else if (replyLang === 'en' && /(more than \d+ days|>\s*\d+\s*days|more than 2 weeks|over a week)/i.test(qText)) {
            qText = 'Since your symptoms started recently, do you also have high fever, severe pain, or any worsening associated symptoms?';
          }
        }

        setChatMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: qText,
            badge: `Step ${nextStep}/${matched.questionsEn.length} • ${matched.specialty}`
          }
        ]);
      } else {
        askBeforeClosing({
          replyEn: `Thank you. Based on your answers, I have updated the plausible non-diagnostic explanations, conservative self-care steps, and ${matched.specialty} navigation guidance below.`,
          replyBn: `ধন্যবাদ। আপনার তথ্যের ভিত্তিতে প্রাথমিক মূল্যায়ন সম্পন্ন হয়েছে। সম্ভাব্য কারণ, নিরাপদ ঘরোয়া যত্ন এবং ${matched.specialty}-এর পরামর্শ নিচে আপডেট করা হয়েছে।`,
          badge: `Assessment Complete • ${matched.specialty}`,
          urgency: 'GREEN',
          specialty: matched.specialty,
          explanations: replyLang === 'bn' ? matched.differentialsBn : matched.differentialsEn,
          selfCare: replyLang === 'bn' ? matched.selfCareBn : matched.selfCareEn,
          pathway: matched,
          replyLang
        });
      }
    } else {
      const hasPhysical = hasPhysicalSymptomDescriptor(combinedContext);

      if (!hasPhysical && outOfScopeTurnCount === 0) {
        setOutOfScopeTurnCount(1);
        setUrgencyLevel('GREY');
        setChatMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              replyLang === 'bn'
                ? 'অনুগ্রহ করে নিচের সাধারণ লক্ষণগুলো থেকে একটি বেছে নিন অথবা আপনার শারীরিক সমস্যাটি স্পষ্টভাবে লিখুন (যেমন: শরীরের কোথায় ব্যথা বা অস্বস্তি হচ্ছে এবং কতদিন ধরে হচ্ছে):'
                : 'Please tap one of the common physical symptoms below—or describe in your own words where you feel pain or discomfort and when it started:',
            badge: 'Step 1 • Select or Describe Physical Symptom',
            suggestedSymptoms: [
              { labelEn: 'Fever & Body Ache', labelBn: 'জ্বর ও গায়ে ব্যথা', promptEn: 'I have fever and body ache', promptBn: 'আমার জ্বর ও গায়ে ব্যথা হচ্ছে' },
              { labelEn: 'Stomach Pain / Loose Motion', labelBn: 'পেট ব্যথা / পাতলা পায়খানা', promptEn: 'I have stomach pain and loose motion', promptBn: 'আমার পেট ব্যথা ও পাতলা পায়খানা হচ্ছে' },
              { labelEn: 'Cold, Cough & Sore Throat', labelBn: 'সর্দি, কাশি ও গলা ব্যথা', promptEn: 'I have cold, cough and sore throat', promptBn: 'আমার সর্দি, কাশি ও গলা ব্যথা হচ্ছে' },
              { labelEn: 'Acidity & Gas', labelBn: 'অ্যাসিডিটি ও গ্যাস', promptEn: 'I have acidity and gas in stomach', promptBn: 'আমার অ্যাসিডিটি ও গ্যাস হয়েছে' },
              { labelEn: 'Headache / Migraine', labelBn: 'মাথাব্যথা / মাইগ্রেন', promptEn: 'I have a persistent headache', promptBn: 'আমার মাথাব্যথা হচ্ছে' },
              { labelEn: 'Back, Neck or Joint Pain', labelBn: 'কোমর, ঘাড় বা গাঁটে ব্যথা', promptEn: 'I have lower back and joint pain', promptBn: 'আমার কোমর ও গাঁটে ব্যথা হচ্ছে' },
              { labelEn: 'Skin Rash & Itching', labelBn: 'ত্বকে র‍্যাশ ও চুলকানি', promptEn: 'I have an itchy skin rash', promptBn: 'আমার ত্বকে র‍্যাশ ও চুলকানি হচ্ছে' },
              { labelEn: 'Burning Urination', labelBn: 'প্রস্রাবে জ্বালাপোড়া', promptEn: 'I have burning sensation while urinating', promptBn: 'আমার প্রস্রাবে জ্বালাপোড়া হচ্ছে' }
            ]
          }
        ]);
        return;
      }

      const inferredSpec = 'General Physician';
      setSpecialtyFilter(inferredSpec);

      if (outOfScopeTurnCount <= 1) {
        setOutOfScopeTurnCount(2);
        setUrgencyLevel('YELLOW');
        setChatMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              replyLang === 'bn'
                ? 'বিষয়টি ভালোভাবে বোঝার জন্য জানান: এই সমস্যাটি কতদিন ধরে হচ্ছে এবং এর সাথে কি জ্বর, বমি ভাব বা দুর্বলতা আছে?'
                : 'To understand this better: how long have you had this symptom, and do you also have fever, nausea, or weakness?',
            badge: 'Follow-Up Question'
          }
        ]);
      } else {
        askBeforeClosing({
          replyEn: `Based on your answers, this concern warrants direct medical supervision by a ${inferredSpec}. Would you like me to open the Care Finder to show nearby hospitals, clinics, and specialists for your PIN code?`,
          replyBn: `আপনার উত্তরগুলো পর্যালোচনা করে মনে হচ্ছে নিরাপদ মূল্যায়নের জন্য একজন ${inferredSpec}-এর সরাসরি চিকিৎসকীয় তত্ত্বাবধান (Medical Supervision) প্রয়োজন। আপনি কি আপনার পিন কোড অনুযায়ী নিকটস্থ হাসপাতাল ও বিশেষজ্ঞ ডাক্তারের তালিকা দেখতে 'Care Finder' খুলতে চান?`,
          badge: `Medical Supervision Advised • ${inferredSpec}`,
          urgency: 'YELLOW',
          specialty: inferredSpec,
          explanations: [
            `Based on your responses, your symptoms warrant direct clinical examination by a ${inferredSpec}.`,
            'Remote text Q&A cannot replace physical examination or diagnostic tests.'
          ],
          selfCare: [
            'Note down when the symptoms started, triggers, and any current medicines before your visit.',
            'Seek immediate 24×7 care (112) if severe pain, high fever, dizziness, or breathing trouble develops.'
          ],
          pathway: null,
          replyLang
        });
      }
    }
  }

  function handleDocumentUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isText = file.type.startsWith('text/') || file.name.endsWith('.txt');
    if (isText) {
      const reader = new FileReader();
      reader.onload = () => {
        const snippet = String(reader.result || '').slice(0, 350);
        setUploadedDocs((prev) => [
          ...prev,
          {
            id: Date.now(),
            name: file.name,
            type: file.type || 'Text Note',
            notes: snippet || docNoteInput || 'Text file attached in session'
          }
        ]);
        setDocNoteInput('');
      };
      reader.readAsText(file);
    } else {
      setUploadedDocs((prev) => [
        ...prev,
        {
          id: Date.now(),
          name: file.name,
          type: file.type || 'Clinical Document',
          notes:
            docNoteInput.trim() ||
            'Prescription / diagnostic report attached in session memory (client-side only)'
        }
      ]);
      setDocNoteInput('');
    }
    e.target.value = '';
  }

  // ==================== RESILIENT MULTI-SOURCE CARE FINDER PIPELINE ====================
  async function executeCareSearch(
    targetPin = pinInput,
    customPharmacyRadius = pharmacyRadiusKm,
    overrideCoords: Coordinates | null = null
  ) {
    const cleanPin = String(targetPin || '').trim();
    if (!overrideCoords && !/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setFacilities([]);
      setCareSearchStatus(
        'Please enter a valid 6-digit Indian PIN code (e.g., 110001, 400001, 560001, 700001).'
      );
      return;
    }

    const reqId = ++searchSeqRef.current;
    setIsSearchingCare(true);
    setFacilities([]);
    setLastFetchedTime('');
    setCareSearchStatus(
      overrideCoords
        ? 'Step 1/3: Resolving GPS coordinates & searching nearby facilities...'
        : `Step 1/3: Validating PIN ${cleanPin} & locating nearby facilities...`
    );
    setIsGpsMode(Boolean(overrideCoords));
    if (!overrideCoords) setActivePin(cleanPin);

    try {
      const result = await runCareFinderPipeline({
        pin: cleanPin,
        pharmacyRadiusKm: customPharmacyRadius,
        overrideCoords,
        onProgress: (msg) => {
          if (reqId === searchSeqRef.current) setCareSearchStatus(msg);
        }
      });

      if (reqId !== searchSeqRef.current) return;

      if (result.coords) setCoords(result.coords);
      setResolvedLocality(result.localityLabel);
      setFacilities(result.facilities);
      setLastFetchedTime(
        new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit'
        })
      );
      setCareSearchStatus(result.statusMessage);
    } catch {
      if (reqId === searchSeqRef.current) {
        setCareSearchStatus(
          'Unable to complete external lookup right now; showing available directory records.'
        );
      }
    } finally {
      if (reqId === searchSeqRef.current) {
        setIsSearchingCare(false);
      }
    }
  }

  function handleUseGps() {
    if (!navigator.geolocation) {
      setCareSearchStatus('Geolocation is not supported by your browser.');
      return;
    }
    setCareSearchStatus('Requesting permissioned browser GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const gpsCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setCoords(gpsCoords);
        setIsGpsMode(true);
        setResolvedLocality(
          `GPS Coordinates (${gpsCoords.lat.toFixed(4)}, ${gpsCoords.lon.toFixed(4)})`
        );
        executeCareSearch(activePin, pharmacyRadiusKm, gpsCoords);
      },
      () => {
        setCareSearchStatus('Location permission declined. Please enter a 6-digit Indian PIN code.');
      }
    );
  }

  // Preload the inbuilt single hospital directory silently in the background (no biased default PIN)
  useEffect(() => {
    ensureHospitalDirectoryLoaded();
  }, []);

  const displayedFacilities = useMemo(() => {
    const filtered = facilities.filter((f) => {
      if (categoryFilter === 'hospital' && f.type !== 'Hospital' && f.type !== 'Nursing Home')
        return false;
      if (categoryFilter === 'nursing_home' && f.type !== 'Nursing Home') return false;
      if (categoryFilter === 'clinic' && f.type !== 'Clinic / Doctor') return false;
      if (categoryFilter === 'pharmacy' && f.type !== 'Pharmacy') return false;

      if (!matchesSpecialtyFilter(f.specialty, f.type, specialtyFilter, categoryFilter)) {
        return false;
      }

      if (cashlessOnly && !f.cashlessEmpanelled) return false;
      if (
        tpaSchemeFilter !== 'all' &&
        !(f.tpaSchemes || []).some((s) => s.toLowerCase().includes(tpaSchemeFilter.toLowerCase()))
      ) {
        return false;
      }

      return true;
    });

    const effectiveDistance = (f: Facility) => {
      if (f.distanceKm !== null) return f.distanceKm;
      if (!isGpsMode && activePin && f.pincode === activePin) return 2.0;
      return 999;
    };

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'verified') {
        if (a.hoursStatus === 'verified' && b.hoursStatus !== 'verified') return -1;
        if (b.hoursStatus === 'verified' && a.hoursStatus !== 'verified') return 1;
        return effectiveDistance(a) - effectiveDistance(b);
      }
      if (sortBy === 'cashless') {
        if (a.cashlessEmpanelled && !b.cashlessEmpanelled) return -1;
        if (b.cashlessEmpanelled && !a.cashlessEmpanelled) return 1;
        return effectiveDistance(a) - effectiveDistance(b);
      }
      return effectiveDistance(a) - effectiveDistance(b);
    });
  }, [facilities, categoryFilter, specialtyFilter, cashlessOnly, tpaSchemeFilter, sortBy, activePin, isGpsMode]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#162B3D] font-sans flex flex-col">
      {/* ==================== TOP UTILITY STRIP (DEEP NAVY #003B5C) ==================== */}
      <div className="bg-[#003B5C] text-white text-xs py-2 px-4 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert className="w-4 h-4 text-[#E05A47] shrink-0" />
            <span>{t.emergencyStrip}</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <IstClockBadge variant="header" />
          </div>
        </div>
      </div>

      {/* ==================== MAIN BRAND HEADER (#0A4D68 — ENLARGED BRAND LOCKUP + RIGHT-ALIGNED MENU) ==================== */}
      <header className="bg-[#0A4D68] text-white sticky top-0 z-40 shadow-md border-b border-teal-800/80 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Enlarged Brand Lockup — fills full vertical height cleanly */}
          <div className="flex items-center justify-between gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-3.5 text-left shrink-0"
            >
              <MedCareLogo size="lg" />
              <div className="shrink-0 flex flex-col justify-center">
                <div className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-none text-white whitespace-nowrap">
                  Med<span className="text-[#5CE1E6]">Care</span>{' '}
                  <span className="text-base sm:text-lg italic font-bold text-[#FF8A75]">Pro</span>
                </div>
                <p className="text-xs sm:text-sm text-teal-100/95 font-medium mt-1 whitespace-nowrap">
                  {t.tagline}
                </p>
              </div>
            </button>

            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              <button
                onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#003B5C] hover:bg-[#002B44] text-white text-xs font-bold border border-teal-400/30 transition whitespace-nowrap shrink-0"
                title="Switch English / Bengali"
              >
                <Globe className="w-3.5 h-3.5 text-[#5CE1E6] shrink-0" />
                {lang === 'en' ? 'বাংলা' : 'English'}
              </button>
              <button
                onClick={handleClearSession}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-[#E05A47] text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
                title="Clear all session data"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t.clearSession}</span>
              </button>
            </div>
          </div>

          {/* Right-Aligned Controls + Full-Width Nav Row (balanced with enlarged logo height, zero Bengali clipping) */}
          <div className="flex flex-col items-stretch lg:items-end justify-center gap-1.5 min-w-0 flex-1">
            <div className="hidden lg:flex items-center justify-end gap-2 shrink-0">
              <button
                onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#003B5C] hover:bg-[#002B44] text-white text-xs font-bold border border-teal-400/30 transition whitespace-nowrap shrink-0"
                title="Switch English / Bengali"
              >
                <Globe className="w-3.5 h-3.5 text-[#5CE1E6] shrink-0" />
                {lang === 'en' ? 'বাংলা' : 'English'}
              </button>

              <button
                onClick={handleClearSession}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#E05A47] text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
                title="Clear all session data"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>{t.clearSession}</span>
              </button>
            </div>

            <nav className="flex items-center gap-1 flex-nowrap overflow-x-auto max-w-full pb-0.5 lg:pb-0">
              {(
                [
                  { id: 'home', label: t.tabs.home },
                  { id: 'common', label: t.tabs.common },
                  { id: 'assessment', label: t.tabs.assessment },
                  { id: 'careFinder', label: t.tabs.careFinder },
                  { id: 'wellness', label: t.tabs.wellness },
                  { id: 'summary', label: t.tabs.summary }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-[13px] font-bold whitespace-nowrap shrink-0 transition ${
                    activeTab === tab.id
                      ? 'bg-white text-[#003B5C] shadow-xs'
                      : 'text-teal-50 hover:bg-white/15'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:py-8">
        {activeTab === 'home' && (
          <HomeTab
            lang={lang}
            adultConfirmed={adultConfirmed}
            setAdultConfirmed={setAdultConfirmed}
            chatInput={chatInput}
            setChatInput={setChatInput}
            phoneticBnEnabled={phoneticBnEnabled}
            setPhoneticBnEnabled={setPhoneticBnEnabled}
            activeWordSuggestions={activeWordSuggestions}
            applyBanglaSuggestion={applyBanglaSuggestion}
            lastRawEnglishInput={lastRawEnglishInput}
            handleSmartSymptomInputChange={handleSmartSymptomInputChange}
            setActiveTab={setActiveTab}
            handleAssessmentSubmit={handleAssessmentSubmit}
          />
        )}

        {activeTab === 'common' && (
          <CommonSymptomsTab
            lang={lang}
            setActiveTab={setActiveTab}
            onStartPathway={(pw) => {
              setActivePathway(pw);
              setQuestionStep(0);
              setActiveTab('assessment');
              handleAssessmentSubmit(lang === 'bn' ? pw.symptomBn : pw.symptomEn, {
                pathway: pw,
                resetStep: true
              });
            }}
          />
        )}

        {activeTab === 'assessment' && (
          <AssessmentTab
            lang={lang}
            urgencyLevel={urgencyLevel}
            redFlagAlert={redFlagAlert}
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            isAiThinking={isAiThinking}
            assessmentClosed={assessmentClosed}
            awaitingFinalConfirm={awaitingFinalConfirm}
            proxyAiUnavailable={proxyAiUnavailable}
            fallbackChoice={fallbackChoice}
            onOpenFallbackModal={() => setFallbackModalOpen(true)}
            onFinalizeNow={handleFinalizeAssessmentNow}
            differentialList={differentialList}
            selfCareSteps={selfCareSteps}
            otcDecision={otcDecision}
            activePathway={activePathway}
            specialtyFilter={specialtyFilter}
            extractedFacts={extractedFacts}
            uploadedDocs={uploadedDocs}
            setUploadedDocs={setUploadedDocs}
            docNoteInput={docNoteInput}
            setDocNoteInput={setDocNoteInput}
            handleDocumentUpload={handleDocumentUpload}
            phoneticBnEnabled={phoneticBnEnabled}
            setPhoneticBnEnabled={setPhoneticBnEnabled}
            activeWordSuggestions={activeWordSuggestions}
            applyBanglaSuggestion={applyBanglaSuggestion}
            lastRawEnglishInput={lastRawEnglishInput}
            handleSmartSymptomInputChange={handleSmartSymptomInputChange}
            handleAssessmentSubmit={handleAssessmentSubmit}
            handleClearSession={handleClearSession}
            setCategoryFilter={setCategoryFilter}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'careFinder' && (
          <CareFinderTab
            pinInput={pinInput}
            setPinInput={setPinInput}
            activePin={activePin}
            isGpsMode={isGpsMode}
            coords={coords}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            specialtyFilter={specialtyFilter}
            setSpecialtyFilter={setSpecialtyFilter}
            pharmacyRadiusKm={pharmacyRadiusKm}
            setPharmacyRadiusKm={setPharmacyRadiusKm}
            sortBy={sortBy}
            setSortBy={setSortBy}
            cashlessOnly={cashlessOnly}
            setCashlessOnly={setCashlessOnly}
            tpaSchemeFilter={tpaSchemeFilter}
            setTpaSchemeFilter={setTpaSchemeFilter}
            displayedFacilities={displayedFacilities}
            allFacilities={facilities}
            isSearchingCare={isSearchingCare}
            careSearchStatus={careSearchStatus}
            lastFetchedTime={lastFetchedTime}
            onSearchPin={(pin, radius) => executeCareSearch(pin, radius ?? pharmacyRadiusKm, null)}
            onRadiusChange={(newR) => {
              if (isGpsMode || activePin) {
                executeCareSearch(activePin, newR, isGpsMode ? coords : null);
              }
            }}
            onUseGps={handleUseGps}
          />
        )}

        {activeTab === 'wellness' && (
          <WellnessTab
            lang={lang}
            selectedSeason={selectedSeason}
            setSelectedSeason={setSelectedSeason}
            selectedAgeGroup={selectedAgeGroup}
            setSelectedAgeGroup={setSelectedAgeGroup}
            checkedScreenings={checkedScreenings}
            setCheckedScreenings={setCheckedScreenings}
            habitTrackerOptIn={habitTrackerOptIn}
            setHabitTrackerOptIn={setHabitTrackerOptIn}
            completedHabits={completedHabits}
            setCompletedHabits={setCompletedHabits}
          />
        )}

        {activeTab === 'summary' && (
          <SummaryTab
            lang={lang}
            activePin={activePin || 'Not specified'}
            resolvedLocality={resolvedLocality || 'Not specified'}
            urgencyLevel={urgencyLevel}
            specialtyFilter={specialtyFilter}
            extractedFacts={extractedFacts}
            allergyStatus={allergyStatus}
            pregnancyStatus={pregnancyStatus}
            uploadedDocs={uploadedDocs}
            differentialList={differentialList}
            selfCareSteps={selfCareSteps}
            otcDecision={otcDecision}
            summaryConsentChecked={summaryConsentChecked}
            setSummaryConsentChecked={setSummaryConsentChecked}
            summaryCopied={summaryCopied}
            setSummaryCopied={setSummaryCopied}
          />
        )}
      </main>

      {/* ==================== FOOTER (#0A4D68 MATCHING HEADER) ==================== */}
      <footer className="bg-[#0A4D68] text-white mt-12 border-t border-teal-800 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <MedCareLogo size="sm" />
              <div>
                <div className="text-lg font-extrabold text-white">
                  Med<span className="text-[#5CE1E6]">Care</span>{' '}
                  <span className="text-xs italic text-[#FF8A75]">Pro</span>
                </div>
                <p className="text-xs text-teal-100">{t.tagline}</p>
              </div>
            </div>
            <p className="text-xs text-teal-100/90 leading-relaxed">
              Adult (18+) health-information and location-aware healthcare navigation companion. Not a substitute for emergency care (112) or a registered medical practitioner.
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#5CE1E6]">
              Important Medical & Regulatory Agencies
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
              {IMPORTANT_MEDICAL_AGENCIES.map((agency) => (
                <a
                  key={agency.name}
                  href={agency.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-50 hover:text-white hover:underline inline-flex items-center gap-1"
                >
                  <span>{agency.name}</span>
                  <ExternalLink className="w-3 h-3 shrink-0 text-[#5CE1E6]" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>

      <AiFallbackModal
        open={fallbackModalOpen}
        lang={lang}
        currentChoice={fallbackChoice}
        byokProvider={byokProvider}
        byokApiKey={byokApiKey}
        byokModel={byokModel}
        byokError={byokError}
        onSelectDeterministic={() => {
          setFallbackChoice('deterministic');
          setByokError(null);
          setFallbackModalOpen(false);
        }}
        onSaveByok={(provider, apiKey, model) => {
          setByokProvider(provider);
          setByokApiKey(apiKey);
          setByokModel(model);
          setByokError(null);
          setFallbackChoice('byok');
          setFallbackModalOpen(false);
        }}
        onClose={() => {
          if (fallbackChoice === 'unset') {
            setFallbackChoice('deterministic');
          }
          setFallbackModalOpen(false);
        }}
      />
    </div>
  );
}
