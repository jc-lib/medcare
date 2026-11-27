// ==================== TRANSLATIONS (ENGLISH & BENGALI) ====================
export const TRANSLATIONS = {
  en: {
    emergencyStrip: 'Medical Emergency in India? Call 112 immediately — do not wait for online chat.',
    adultOnlyBadge: 'Adults 18+ Only • Session-Only Privacy',
    apiConfigBtn: 'AI & Registry Setup',
    brandName: 'MedCare Pro',
    tagline: 'Mindful Medical Mapping',
    clearSession: 'Clear Session',
    tabs: {
      home: 'Home & Triage',
      common: 'Common Symptoms',
      assessment: 'Q&A Assessment',
      careFinder: 'Care Finder',
      wellness: 'Wellness Guide',
      summary: 'Summary & Policy'
    },
    heroBadge: 'Evidence-Grounded Adult Health Guidance & Care Navigation',
    heroTitle: 'Share how you feel — our structured Q&A guides you to safe health information & care.',
    heroSubtitle:
      'Describe your symptoms in English or বাংলা. We screen for urgent warning signs first, ask targeted follow-up questions, explain non-diagnostic possibilities, and map nearby hospitals, doctors, and pharmacies by PIN code.',
    heroInputPlaceholder: 'Describe your main symptom (e.g., fever for 2 days with body ache, burning acidity after meals)...',
    startBtn: 'Start Safe Assessment',
    quickSymptomsTitle: 'Quick Symptoms — Tap to Start Guided Q&A',
    adultGateLabel: 'I confirm this assessment is for an adult aged 18 years or older.',
    adultGateWarning:
      'MedCare Pro is designed exclusively for adults (18+). For children or adolescents under 18, please consult a qualified paediatrician or call 112 in an emergency.'
  },
  bn: {
    emergencyStrip: 'জরুরি চিকিৎসা প্রয়োজন? অবিলম্বে ১১২ (112) নম্বরে কল করুন — অনলাইন চ্যাটের জন্য অপেক্ষা করবেন না।',
    adultOnlyBadge: 'শুধুমাত্র ১৮+ প্রাপ্তবয়স্কদের জন্য • সেশন-ভিত্তিক গোপনীয়তা',
    apiConfigBtn: 'AI ও রেজিস্ট্রি সেটআপ',
    brandName: 'MedCare Pro',
    tagline: 'Mindful Medical Mapping',
    clearSession: 'সেশন মুছুন',
    tabs: {
      home: 'হোম ও ট্রায়াজ',
      common: 'সাধারণ লক্ষণসমূহ',
      assessment: 'প্রশ্নোত্তর মূল্যায়ন',
      careFinder: 'হাসপাতাল ও ডাক্তার',
      wellness: 'ওয়েলনেস গাইড',
      summary: 'সারাংশ ও নীতিমালা'
    },
    heroBadge: 'তথ্যনির্ভর প্রাপ্তবয়স্ক স্বাস্থ্য নির্দেশিকা ও কেয়ার নেভিগেশন',
    heroTitle: 'আপনার শারীরিক সমস্যার কথা জানান — আমাদের প্রশ্নোত্তর আপনাকে নিরাপদ স্বাস্থ্য তথ্যে পথ দেখাবে।',
    heroSubtitle:
      'ইংরেজি বা বাংলায় আপনার লক্ষণ লিখুন। আমরা প্রথমে জরুরি বিপদসংকেত যাচাই করি, প্রাসঙ্গিক প্রশ্ন করি, সম্ভাব্য কারণ ব্যাখ্যা করি এবং আপনার পিন কোড অনুযায়ী নিকটস্থ হাসপাতাল, ডাক্তার ও ফার্মেসি খুঁজে দিই।',
    heroInputPlaceholder: 'আপনার প্রধান লক্ষণ লিখুন (যেমন: ২ দিন ধরে জ্বর ও গায়ে ব্যথা, খাওয়ার পর বুক জ্বালাপোড়া)...',
    startBtn: 'নিরাপদ মূল্যায়ন শুরু করুন',
    quickSymptomsTitle: 'দ্রুত লক্ষণ নির্বাচন — প্রশ্নোত্তর শুরু করতে ট্যাপ করুন',
    adultGateLabel: 'আমি নিশ্চিত করছি যে এই মূল্যায়নটি ১৮ বছর বা তার বেশি বয়সী প্রাপ্তবয়স্কের জন্য।',
    adultGateWarning:
      'MedCare Pro শুধুমাত্র ১৮+ প্রাপ্তবয়স্কদের জন্য। ১৮ বছরের কম বয়সীদের জন্য শিশু বিশেষজ্ঞের পরামর্শ নিন অথবা জরুরি অবস্থায় ১১২ নম্বরে কল করুন।'
  }
};

// ==================== QUICK SYMPTOM LAUNCHERS ====================
export const QUICK_SYMPTOMS = [
  {
    id: 'fever',
    labelEn: 'Fever & Chills',
    labelBn: 'জ্বর ও কাঁপুনি',
    descEn: 'Temperature, body ache, dengue/viral check',
    descBn: 'তাপমাত্রা, গায়ে ব্যথা, ডেঙ্গু/ভাইরাল যাচাই',
    prompt: 'I have fever and body ache'
  },
  {
    id: 'headache',
    labelEn: 'Headache & Migraine',
    labelBn: 'মাথাব্যথা ও মাইগ্রেন',
    descEn: 'Throbbing, sinus pressure, light sensitivity',
    descBn: 'দপদপ করা ব্যথা, সাইনাস চাপ, আলোয় অস্বস্তি',
    prompt: 'I have a persistent headache'
  },
  {
    id: 'cough_cold',
    labelEn: 'Cough, Cold & Throat',
    labelBn: 'সর্দি, কাশি ও গলা ব্যথা',
    descEn: 'Dry/wet cough, sore throat, blocked nose',
    descBn: 'শুকনো/কফযুক্ত কাশি, গলা ব্যথা, নাক বন্ধ',
    prompt: 'I have cough, sore throat and runny nose'
  },
  {
    id: 'acidity',
    labelEn: 'Acidity & Stomach Burn',
    labelBn: 'অ্যাসিডিটি ও বুক জ্বালা',
    descEn: 'Heartburn, upper gastric pain, bloating',
    descBn: 'বুক জ্বালাপোড়া, গ্যাস্ট্রিক ব্যথা, পেট ফাঁপা',
    prompt: 'I have acidity and burning sensation in upper stomach'
  },
  {
    id: 'diarrhea',
    labelEn: 'Loose Motion & Vomiting',
    labelBn: 'পাতলা পায়খানা ও বমি',
    descEn: 'Dehydration screen, ORS & stomach upset',
    descBn: 'পানিশূন্যতা যাচাই, ওআরএস ও পেটের সমস্যা',
    prompt: 'I have loose motion and nausea since today'
  },
  {
    id: 'back_joint',
    labelEn: 'Back, Neck & Joint Pain',
    labelBn: 'কোমর, ঘাড় ও গাঁটে ব্যথা',
    descEn: 'Muscle strain, stiffness, joint flare',
    descBn: 'পেশীতে টান, শক্তভাব, জয়েন্টে ব্যথা',
    prompt: 'I have lower back and muscle pain'
  },
  {
    id: 'skin_rash',
    labelEn: 'Skin Rash & Itching',
    labelBn: 'ত্বকে র‍্যাশ ও চুলকানি',
    descEn: 'Red patches, hives, fungal/allergic rash',
    descBn: 'লাল দাগ, অ্যালার্জি র‍্যাশ বা চুলকানি',
    prompt: 'I have an itchy red skin rash'
  },
  {
    id: 'red_flag_demo',
    labelEn: 'Chest Tightness / Breathlessness',
    labelBn: 'বুকে চাপ বা শ্বাসকষ্ট',
    descEn: 'Immediate emergency red-flag safety check',
    descBn: 'তাৎক্ষণিক জরুরি বিপদসংকেত যাচাই',
    prompt: 'I have chest tightness and shortness of breath'
  }
];

// ==================== 20 CORE ADULT CLINICAL PATHWAYS (OFFLINE / DETERMINISTIC BACKUP) ====================
