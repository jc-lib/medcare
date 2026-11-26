import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldAlert,
  Stethoscope,
  MapPin,
  HeartPulse,
  FileText,
  Globe,
  RefreshCw,
  Search,
  Navigation,
  Phone,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Upload,
  X,
  ExternalLink,
  Printer,
  KeyRound,
  Cpu,
  ShieldCheck,
  ChevronRight,
  Sun,
  Calendar,
  BookOpen,
  CheckSquare,
  Square,
  HelpCircle,
  Activity
} from 'lucide-react';

// ==================== TRANSLATIONS (ENGLISH & BENGALI) ====================
const TRANSLATIONS = {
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
const QUICK_SYMPTOMS = [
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
const CLINICAL_PATHWAYS = [
  {
    id: 'p01_viral_fever',
    category: 'Infectious & Fever',
    symptomEn: 'Acute Undifferentiated / Viral Fever',
    symptomBn: 'সাধারণ ভাইরাল জ্বর',
    specialty: 'General Physician',
    keywords: ['fever', 'temperature', 'chills', 'body ache', 'জ্বর', 'jor', 'jwor', 'jwar', 'ga byatha', 'gaye byatha', 'ga betha', 'ga batha', 'bukhar'],
    questionsEn: [
      'How many days have you had the fever, and what is the highest temperature recorded?',
      'Do you have severe headache behind the eyes, joint pain, skin rash, or persistent vomiting (dengue warning checks)?',
      'Do you have any known drug allergies or chronic liver/kidney conditions?'
    ],
    questionsBn: [
      'কতদিন ধরে জ্বর আছে এবং সর্বোচ্চ তাপমাত্রা কত রেকর্ড হয়েছে?',
      'চোখের পেছনে তীব্র ব্যথা, গাঁটে ব্যথা, ত্বকে র‍্যাশ বা বারবার বমি হচ্ছে কি?',
      'আপনার কি কোনো ওষুধে অ্যালার্জি বা লিভার/কিডনির দীর্ঘমেয়াদী সমস্যা আছে?'
    ],
    differentialsEn: [
      'Self-limiting viral upper respiratory or systemic infection',
      'Vector-borne fever (such as Dengue or Chikungunya — requires blood test if fever lasts >48 hours)',
      'Early bacterial infection requiring physical examination'
    ],
    differentialsBn: [
      'সাধারণ ভাইরাল সংক্রমণ',
      'মশাবাহিত জ্বর (যেমন ডেঙ্গু — ৪৮ ঘণ্টার বেশি জ্বর থাকলে রক্ত পরীক্ষা প্রয়োজন)',
      'প্রাথমিক ব্যাকটেরিয়াল সংক্রমণ যা চিকিৎসকের পরীক্ষা প্রয়োজন'
    ],
    selfCareEn: [
      'Rest adequately and drink plenty of fluids (water, ORS, clear soups, coconut water).',
      'Use tepid water sponging if temperature causes discomfort; avoid cold baths.',
      'Avoid NSAIDs like Ibuprofen or Aspirin until Dengue is ruled out by a doctor.'
    ],
    selfCareBn: [
      'পর্যাপ্ত বিশ্রাম নিন এবং প্রচুর তরল পান করুন (পানি, ওআরএস, ডাবের পানি, স্যুপ)।',
      'তাপমাত্রা বেশি হলে হালকা কুসুম গরম পানিতে শরীর মুছে দিন।',
      'ডেঙ্গু নিশ্চিতভাবে বাদ না দেওয়া পর্যন্ত আইবুপ্রোফেন বা অ্যাসপিরিন জাতীয় ব্যথানাশক এড়িয়ে চলুন।'
    ],
    otcGeneric: 'Paracetamol',
    sourceCitation: 'ICMR Standard Treatment Workflows (Acute Febrile Illness) & MoHFW STG'
  },
  {
    id: 'p02_dengue_screen',
    category: 'Infectious & Fever',
    symptomEn: 'Vector-Borne / Dengue Warning Screen',
    symptomBn: 'ডেঙ্গু ও মশাবাহিত জ্বর স্ক্রিনিং',
    specialty: 'General Physician / Internal Medicine',
    keywords: ['dengue', 'platelet', 'behind eyes', 'breakbone', 'ডেঙ্গু'],
    questionsEn: [
      'Which day of fever are you currently on, and have you done a CBC / NS1 test?',
      'Are you experiencing severe abdominal pain, persistent vomiting, bleeding gums, or extreme drowsiness?',
      'Are you able to keep fluids down orally without vomiting?'
    ],
    questionsBn: [
      'আজ জ্বরের কততম দিন এবং আপনি কি কোনো CBC বা NS1 পরীক্ষা করিয়েছেন?',
      'তীব্র পেট ব্যথা, অনবরত বমি, মাড়ি থেকে রক্তপাত বা অতিরিক্ত ঝিমুনি আছে কি?',
      'আপনি কি বমি ছাড়া মুখে তরল খাবার বা পানি ধরে রাখতে পারছেন?'
    ],
    differentialsEn: [
      'Suspected Dengue fever (critical phase monitoring needed between days 3–7)',
      'Other mosquito-borne viral illness (Chikungunya / Malaria)'
    ],
    differentialsBn: [
      'সন্দেহভাজন ডেঙ্গু জ্বর (৩য় থেকে ৭ম দিনের মধ্যে নিবিড় পর্যবেক্ষণ জরুরি)',
      'অন্যান্য মশাবাহিত জ্বর (চিকুনগুনিয়া বা ম্যালেরিয়া)'
    ],
    selfCareEn: [
      'Prioritize oral hydration (ORS, water) and seek same-day physician review for CBC/platelet monitoring.',
      'Strictly avoid Ibuprofen, Diclofenac, and Aspirin due to bleeding risk.'
    ],
    selfCareBn: [
      'ওআরএস ও পানি পান বজায় রাখুন এবং একই দিনে চিকিৎসকের পরামর্শে CBC পরীক্ষা করান।',
      'রক্তপাতের ঝুঁকি থাকায় আইবুপ্রোফেন, ডাইক্লোফেনাক ও অ্যাসপিরিন সম্পূর্ণ বর্জন করুন।'
    ],
    otcGeneric: 'Oral Rehydration Salts (ORS)',
    sourceCitation: 'NVBDCP / MoHFW National Guidelines for Clinical Management of Dengue'
  },
  {
    id: 'p03_prolonged_fever',
    category: 'Infectious & Fever',
    symptomEn: 'Prolonged / Step-Ladder Fever (Typhoid Screen)',
    symptomBn: 'দীর্ঘস্থায়ী জ্বর (টাইফয়েড স্ক্রিনিং)',
    specialty: 'Internal Medicine',
    keywords: ['typhoid', 'prolonged fever', '5 days', '7 days', 'টাইফয়েড'],
    questionsEn: [
      'Has the fever been rising gradually over 4 or more days?',
      'Do you have abdominal discomfort, constipation or loose stools, or loss of appetite?',
      'Have you taken any antibiotics already without a prescription?'
    ],
    questionsBn: [
      '৪ দিন বা তার বেশি সময় ধরে জ্বর কি ধীরে ধীরে বাড়ছে?',
      'পেটে অস্বস্তি, কোষ্ঠকাঠিন্য বা পাতলা পায়খানা এবং ক্ষুধামন্দা আছে কি?',
      'আপনি কি প্রেসক্রিপশন ছাড়া কোনো অ্যান্টিবায়োটিক খেয়েছেন?'
    ],
    differentialsEn: [
      'Enteric (Typhoid) fever — requires physician evaluation and blood culture/diagnostic tests',
      'Prolonged viral syndrome or urinary/respiratory focus'
    ],
    differentialsBn: [
      'এন্টারিক বা টাইফয়েড জ্বর — চিকিৎসকের পরীক্ষা ও রক্ত পরীক্ষা প্রয়োজন',
      'দীর্ঘস্থায়ী ভাইরাল বা অন্যান্য সংক্রমণ'
    ],
    selfCareEn: [
      'Maintain hydration and eat light, easily digestible freshly cooked food.',
      'Do not self-medicate with antibiotics; consult a doctor for proper diagnostic testing.'
    ],
    selfCareBn: [
      'পর্যাপ্ত পানি পান করুন এবং সহজপাচ্য টাটকা খাবার খান।',
      'নিজে থেকে অ্যান্টিবায়োটিক খাবেন না; সঠিক পরীক্ষার জন্য ডাক্তার দেখান।'
    ],
    otcGeneric: 'Paracetamol',
    sourceCitation: 'ICMR STW — Enteric Fever in Adults'
  },
  {
    id: 'p04_common_cold',
    category: 'Respiratory & ENT',
    symptomEn: 'Common Cold & Acute Sinusitis',
    symptomBn: 'সাধারণ সর্দি ও সাইনোসাইটিস',
    specialty: 'General Physician / ENT Specialist',
    keywords: ['cold', 'runny nose', 'blocked nose', 'sinus', 'sneezing', 'সর্দি', 'sordi', 'sardi', 'shordi', 'thanda', 'nak bondho', 'hachi'],
    questionsEn: [
      'How long have you had nasal congestion or runny nose, and is there facial pain around your cheeks/forehead?',
      'Do you have high fever (>101°F) or symptoms lasting longer than 10 days without improvement?',
      'Do you have any known drug allergies or high blood pressure?'
    ],
    questionsBn: [
      'কতদিন ধরে নাক বন্ধ বা সর্দি আছে এবং গাল বা কপালে চাপ/ব্যথা আছে কি?',
      'তীব্র জ্বর বা ১০ দিনের বেশি সময় ধরে লক্ষণ অপরিবর্তিত আছে কি?',
      'আপনার কি কোনো ওষুধে অ্যালার্জি বা উচ্চ রক্তচাপ আছে?'
    ],
    differentialsEn: [
      'Viral acute rhinitis (common cold)',
      'Acute viral rhinosinusitis',
      'Allergic rhinitis flare'
    ],
    differentialsBn: [
      'ভাইরাল রাইনাইটিস (সাধারণ সর্দি)',
      'তীব্র ভাইরাল সাইনোসাইটিস',
      'অ্যালার্জিজনিত নাকের প্রদাহ'
    ],
    selfCareEn: [
      'Use isotonic saline nasal spray or steam inhalation 2–3 times daily to relieve congestion.',
      'Stay well hydrated and rest; antibiotics do not cure viral colds.'
    ],
    selfCareBn: [
      'নাক বন্ধ ভাব কমাতে দিনে ২-৩ বার স্যালাইন নেজাল স্প্রে বা গরম পানির ভাপ নিন।',
      'পর্যাপ্ত পানি পান ও বিশ্রাম নিন; ভাইরাল সর্দিতে অ্যান্টিবায়োটিক কাজ করে না।'
    ],
    otcGeneric: 'Saline Nasal Drops / Cetirizine',
    sourceCitation: 'MoHFW Standard Treatment Guidelines — Upper Respiratory Tract Infections'
  },
  {
    id: 'p05_sore_throat',
    category: 'Respiratory & ENT',
    symptomEn: 'Sore Throat / Acute Pharyngitis',
    symptomBn: 'গলা ব্যথা / ফ্যারিঞ্জাইটিস',
    specialty: 'ENT Specialist / General Physician',
    keywords: ['sore throat', 'throat pain', 'swallowing', 'tonsil', 'গলা ব্যথা', 'gola byatha', 'gola betha', 'gola batha', 'gala dard'],
    questionsEn: [
      'Is swallowing painful, and do you also have cough/runny nose or high fever with swollen neck glands?',
      'Are you able to swallow liquids comfortably without drooling or muffled voice?',
      'Do you have any medication allergies?'
    ],
    questionsBn: [
      'ঢোক গিলতে কি ব্যথা হয় এবং সাথে কাশি/সর্দি নাকি তীব্র জ্বর ও গলার গ্রন্থি ফোলা আছে?',
      'আপনি কি স্বাভাবিকভাবে পানি বা তরল গিলতে পারছেন?',
      'আপনার কি কোনো ওষুধে অ্যালার্জি আছে?'
    ],
    differentialsEn: [
      'Viral pharyngitis (most common when accompanied by cough or runny nose)',
      'Streptococcal tonsillopharyngitis (requires clinician evaluation if high fever without cough)'
    ],
    differentialsBn: [
      'ভাইরাল ফ্যারিঞ্জাইটিস (সর্দি-কাশি থাকলে এটিই সবচেয়ে সাধারণ)',
      'ব্যাকটেরিয়াল টনসিলাইটিস (কাশি ছাড়া তীব্র জ্বর থাকলে ডাক্তারের পরীক্ষা প্রয়োজন)'
    ],
    selfCareEn: [
      'Gargle with warm salt water (half teaspoon salt in a glass of warm water) 3–4 times daily.',
      'Sip warm liquids and avoid smoking or very spicy/irritating foods.'
    ],
    selfCareBn: [
      'দিনে ৩-৪ বার কুসুম গরম লবণ পানি দিয়ে গার্গল করুন।',
      'উষ্ণ তরল পান করুন এবং ধূমপান বা অতিরিক্ত ঝাল খাবার এড়িয়ে চলুন।'
    ],
    otcGeneric: 'Paracetamol',
    sourceCitation: 'ICMR STW — Acute Pharyngitis'
  },
  {
    id: 'p06_acute_cough',
    category: 'Respiratory & ENT',
    symptomEn: 'Acute Cough / Bronchitis',
    symptomBn: 'তীব্র কাশি / ব্রঙ্কাইটিস',
    specialty: 'Pulmonologist / General Physician',
    keywords: ['cough', 'phlegm', 'sputum', 'bronchitis', 'কাশি', 'kashi', 'kof', 'khasi', 'khashi'],
    questionsEn: [
      'Is your cough dry or producing phlegm, and how many days has it lasted?',
      'Do you have shortness of breath at rest, chest pain, or blood in sputum?',
      'Are you a smoker or do you have a history of asthma/COPD?'
    ],
    questionsBn: [
      'আপনার কাশি কি শুকনো নাকি কফ উঠছে, এবং কতদিন ধরে চলছে?',
      'বিশ্রাম অবস্থায় শ্বাসকষ্ট, বুকে ব্যথা বা কফের সাথে রক্ত যাচ্ছে কি?',
      'আপনি কি ধূমপান করেন বা অ্যাজমা/সিওপিডি-র ইতিহাস আছে?'
    ],
    differentialsEn: [
      'Acute viral bronchitis',
      'Post-nasal drip from upper respiratory infection',
      'Lower respiratory tract infection (if persistent fever or breathlessness)'
    ],
    differentialsBn: [
      'তীব্র ভাইরাল ব্রঙ্কাইটিস',
      'সর্দি বা পোস্ট-নেজাল ড্রিপজনিত কাশি',
      'নিম্ন শ্বাসনালীর সংক্রমণ (জ্বর বা শ্বাসকষ্ট থাকলে)'
    ],
    selfCareEn: [
      'Drink warm water and inhale steam; honey in warm water (for adults without diabetes) may soothe throat irritation.',
      'Avoid dust, smoke, and cold air exposure.'
    ],
    selfCareBn: [
      'কুসুম গরম পানি পান করুন ও ভাপ নিন; ডায়াবেটিস না থাকলে গরম পানিতে সামান্য মধু গলার অস্বস্তি কমাতে পারে।',
      'ধুলোবালি, ধোঁয়া ও ঠান্ডা বাতাস এড়িয়ে চলুন।'
    ],
    otcGeneric: 'Dextromethorphan (Dry cough) / Guaifenesin (Wet cough)',
    sourceCitation: 'WHO Self-Care & MoHFW Respiratory Guidance'
  },
  {
    id: 'p07_allergic_rhinitis',
    category: 'Respiratory & ENT',
    symptomEn: 'Seasonal Allergic Rhinitis',
    symptomBn: 'মৌসুমি অ্যালার্জিক রাইনাইটিস',
    specialty: 'ENT Specialist / Allergist',
    keywords: ['allergy', 'sneezing', 'itchy eyes', 'dust', 'অ্যালার্জি'],
    questionsEn: [
      'Are your symptoms triggered by dust, weather change, or pollen with watery eyes and sneezing?',
      'Do you experience wheezing or chest tightness during these episodes?',
      'Do you need to drive or operate machinery (important for choosing non-sedating options)?'
    ],
    questionsBn: [
      'ধুলোবালি বা আবহাওয়া পরিবর্তনে হাঁচি ও চোখ চুলকানো শুরু হয় কি?',
      'এই সময় কি বুকে শাঁ শাঁ শব্দ বা শ্বাসকষ্ট হয়?',
      'আপনাকে কি গাড়ি চালাতে বা সতর্কতামূলক কাজ করতে হয়?'
    ],
    differentialsEn: [
      'Allergic rhinitis (intermittent or seasonal)',
      'Vasomotor / non-allergic rhinitis'
    ],
    differentialsBn: [
      'অ্যালার্জিক রাইনাইটিস',
      'নন-অ্যালার্জিক রাইনাইটিস'
    ],
    selfCareEn: [
      'Rinse nasal passages with saline solution and minimize dust/smoke exposure.',
      'Wash pillowcases regularly and wear a mask in dusty outdoor environments.'
    ],
    selfCareBn: [
      'স্যালাইন সলিউশন দিয়ে নাক পরিষ্কার রাখুন এবং ধুলোবালি এড়িয়ে চলুন।',
      'বালিশের কভার নিয়মিত ধুয়ে নিন এবং ধুলোময় পরিবেশে মাস্ক ব্যবহার করুন।'
    ],
    otcGeneric: 'Cetirizine / Loratadine',
    sourceCitation: 'ICMR STW — Allergic Rhinitis'
  },
  {
    id: 'p08_mild_asthma_screen',
    category: 'Respiratory & ENT',
    symptomEn: 'Mild Wheeze / Known Asthma Check',
    symptomBn: 'হালকা শাঁ শাঁ শব্দ / অ্যাজমা পর্যবেক্ষণ',
    specialty: 'Pulmonologist',
    keywords: ['wheeze', 'asthma', 'inhaler', 'হাঁপানি'],
    questionsEn: [
      'Have you been previously diagnosed with asthma, and do you have your prescribed reliever inhaler?',
      'Can you speak full sentences comfortably without pausing for breath?',
      'Did a specific trigger (dust, smoke, cold air, infection) start this?'
    ],
    questionsBn: [
      'আপনার কি আগে থেকে অ্যাজমা নির্ণয় করা আছে এবং আপনার ইনহেলার কাছে আছে কি?',
      'আপনি কি শ্বাস নেওয়ার জন্য না থেমে পুরো বাক্য বলতে পারছেন?',
      'ধুলো, ধোঁয়া বা ঠান্ডা লাগা থেকে কি এটি শুরু হয়েছে?'
    ],
    differentialsEn: [
      'Mild asthma exacerbation (requires prompt clinician/pulmonologist review)',
      'Reactive airway irritation following viral infection'
    ],
    differentialsBn: [
      'হালকা অ্যাজমা বৃদ্ধি (দ্রুত চিকিৎসকের পরামর্শ প্রয়োজন)',
      'ভাইরাল সংক্রমণের পর শ্বাসনালীর সংবেদনশীলতা'
    ],
    selfCareEn: [
      'Sit upright calmly, move away from smoke/dust, and use your prescribed reliever inhaler if previously prescribed.',
      'Seek emergency care (112) immediately if speaking becomes difficult or lips turn bluish.'
    ],
    selfCareBn: [
      'শান্ত হয়ে সোজা হয়ে বসুন, ধোঁয়া বা ধুলো থেকে দূরে সরুন এবং ডাক্তারের দেওয়া ইনহেলার থাকলে ব্যবহার করুন।',
      'কথা বলতে কষ্ট হলে অবিলম্বে জরুরি সেবা (১১২) নিন।'
    ],
    otcGeneric: null,
    sourceCitation: 'GINA / ICMR Asthma Management Guidelines'
  },
  {
    id: 'p09_earache',
    category: 'Respiratory & ENT',
    symptomEn: 'Earache / Otitis Screen',
    symptomBn: 'কানে ব্যথা / ওটাইটিস',
    specialty: 'ENT Specialist',
    keywords: ['ear', 'earache', 'ear pain', 'কানে ব্যথা'],
    questionsEn: [
      'Is the ear pain accompanied by fluid/pus discharge, hearing reduction, or recent cold/swimming?',
      'Do you have high fever or swelling/tenderness behind the ear bone?',
      'Have you put any oil or ear drops into the ear yet?'
    ],
    questionsBn: [
      'কানে ব্যথার সাথে পানি বা পুঁজ পড়া, কম শোনা বা সাম্প্রতিক সর্দি আছে কি?',
      'তীব্র জ্বর বা কানের পেছনের হাড়ে ফোলা/ব্যথা আছে কি?',
      'আপনি কি কানে কোনো তেল বা ড্রপ দিয়েছেন?'
    ],
    differentialsEn: [
      'Otitis externa (outer ear canal inflammation)',
      'Acute otitis media (middle ear infection following cold)',
      'Eustachian tube dysfunction or impacted earwax'
    ],
    differentialsBn: [
      'ওটাইটিস এক্সটার্না (বহিঃকর্ণের প্রদাহ)',
      'অ্যাকিউট ওটাইটিস মিডিয়া (মধ্যকর্ণের সংক্রমণ)',
      'ইউস্টেশিয়ান টিউব ব্লক বা কানের ময়লা জমে থাকা'
    ],
    selfCareEn: [
      'Keep the ear dry and avoid inserting cotton buds, hairpins, or unprescribed oils/drops.',
      'See an ENT doctor for otoscopic examination before using ear drops.'
    ],
    selfCareBn: [
      'কান শুষ্ক রাখুন এবং কটন বাড, পিন বা ডাক্তারের পরামর্শ ছাড়া কোনো তেল/ড্রপ দেবেন না।',
      'যেকোনো ড্রপ ব্যবহারের আগে ইএনটি ডাক্তারকে কান পরীক্ষা করান।'
    ],
    otcGeneric: 'Paracetamol',
    sourceCitation: 'ICMR STW — Acute Otitis Media & Externa'
  },
  {
    id: 'p10_conjunctivitis',
    category: 'Respiratory & ENT',
    symptomEn: 'Eye Redness / Conjunctivitis Screen',
    symptomBn: 'চোখ লাল হওয়া / কনজাংটিভাইটিস',
    specialty: 'Ophthalmologist',
    keywords: ['red eye', 'eye pain', 'conjunctivitis', 'watery eye', 'চোখ লাল'],
    questionsEn: [
      'Do you have blurred vision, severe eye pain, or intense sensitivity to light (red flags requiring urgent eye care)?',
      'Is there watery discharge (viral/allergic) or thick yellow-green crusting on the eyelashes?',
      'Do you wear contact lenses?'
    ],
    questionsBn: [
      'চোখে ঝাপসা দেখা, তীব্র ব্যথা বা আলোয় প্রচণ্ড কষ্ট হচ্ছে কি?',
      'চোখ থেকে পাতলা পানি পড়ছে নাকি হলুদ-সবুজ পিঁচুটি জমছে?',
      'আপনি কি কন্টাক্ট লেন্স ব্যবহার করেন?'
    ],
    differentialsEn: [
      'Viral or allergic conjunctivitis',
      'Bacterial conjunctivitis (requires ophthalmologist evaluation)',
      'Corneal irritation (must be ruled out if pain or vision change exists)'
    ],
    differentialsBn: [
      'ভাইরাল বা অ্যালার্জিক কনজাংটিভাইটিস',
      'ব্যাকটেরিয়াল কনজাংটিভাইটিস',
      'কর্নিয়ার প্রদাহ (ব্যথা বা ঝাপসা দেখলে দ্রুত চক্ষু বিশেষজ্ঞ দেখান)'
    ],
    selfCareEn: [
      'Wash hands frequently, avoid touching/rubbing eyes, and do not share towels or pillows.',
      'Use preservative-free lubricating artificial tears; avoid steroid eye drops without an eye specialist.'
    ],
    selfCareBn: [
      'বারবার হাত ধুয়ে নিন, চোখ ঘষবেন না এবং তোয়ালে বা বালিশ আলাদা রাখুন।',
      'চক্ষু বিশেষজ্ঞের পরামর্শ ছাড়া স্টেরয়েড আই ড্রপ ব্যবহার করবেন না।'
    ],
    otcGeneric: 'Carboxymethylcellulose Lubricating Eye Drops',
    sourceCitation: 'MoHFW National Programme for Control of Blindness & Visual Impairment'
  },
  {
    id: 'p11_acidity_gerd',
    category: 'Gastrointestinal',
    symptomEn: 'Acidity / GERD & Gastritis',
    symptomBn: 'অ্যাসিডিটি / গ্যাস্ট্রাইটিস',
    specialty: 'Gastroenterologist / General Physician',
    keywords: ['acidity', 'heartburn', 'gastric', 'reflux', 'upper stomach', 'অ্যাসিডিটি', 'গ্যাস্ট্রিক', 'গ্যাস', 'গাস', 'পেট ফাঁপা', 'অম্বল', 'টক ঢেঁকুর', 'বুকে জ্বালা', 'বুকে জ্বালাপোড়া', 'বুক জ্বালা', 'বুক জ্বালাপোড়া', 'buk jala', 'buk jalapora', 'pet jala', 'gas', 'gash', 'ombul', 'ombol'],
    questionsEn: [
      'Does the burning or gas occur mainly after meals or lying down, and is there any chest pressure spreading to arm/jaw?',
      'Have you noticed black stools, vomiting blood, unexplained weight loss, or difficulty swallowing?',
      'Are you taking any painkillers (NSAIDs) or blood thinners?'
    ],
    questionsBn: [
      'গ্যাস বা জ্বালাপোড়া কি মূলত খাওয়ার পর বা শুয়ে পড়লে বাড়ে, এবং বুকে চাপ বা হাতে ব্যথা ছড়াচ্ছে কি?',
      'কালো পায়খানা, রক্তবমি, ওজন কমে যাওয়া বা খাবার গিলতে কষ্ট হচ্ছে কি?',
      'আপনি কি কোনো ব্যথানাশক বা রক্ত পাতলা করার ওষুধ খাচ্ছেন?'
    ],
    differentialsEn: [
      'Gastroesophageal reflux disease (GERD) or functional dyspepsia',
      'Acute gastritis or excess intestinal gas / bloating'
    ],
    differentialsBn: [
      'গ্যাস্ট্রোইসোফেজিয়াল রিফ্লাক্স (GERD) বা ডিসপেপসিয়া',
      'অ্যাকিউট গ্যাস্ট্রাইটিস বা পেটে গ্যাস ও অম্বল'
    ],
    selfCareEn: [
      'Eat smaller, timely meals; avoid lying flat for at least 2–3 hours after eating.',
      'Limit spicy, oily foods, carbonated drinks, caffeine, tobacco, and alcohol.'
    ],
    selfCareBn: [
      'অল্প করে সময়মতো খাবার খান এবং খাওয়ার অন্তত ২-৩ ঘণ্টা পর ঘুমাতে যান।',
      'অতিরিক্ত তেল-মসলা, কোল্ড ড্রিংকস, ক্যাফেইন ও ধূমপান এড়িয়ে চলুন।'
    ],
    otcGeneric: 'Antacid (Magaldrate / Aluminium-Magnesium Hydroxide) or Famotidine',
    sourceCitation: 'ICMR STW — Dyspepsia & GERD'
  },
  {
    id: 'p12_gastroenteritis',
    category: 'Gastrointestinal',
    symptomEn: 'Acute Gastroenteritis (Diarrhea / Vomiting)',
    symptomBn: 'পাতলা পায়খানা ও বমি (গ্যাস্ট্রোএন্টেরাইটিস)',
    specialty: 'General Physician / Gastroenterologist',
    keywords: ['diarrhea', 'loose motion', 'vomiting', 'watery stool', 'পাতলা পায়খানা', 'বমি', 'পেট ব্যথা', 'পেটে ব্যথা', 'পেট ব্যাথা', 'পেটে ব্যাথা', 'পেট খারাপ', 'patla poti', 'patla paykhana', 'poti', 'paykhana', 'bomi', 'pet kharap', 'pet betha', 'pet byatha', 'pet batha', 'stomach pain', 'stomach ache', 'abdominal pain', 'dast'],
    questionsEn: [
      'How many loose stools or vomiting episodes have occurred in the last 24 hours?',
      'Is there blood/mucus in stool, high fever, or signs of dehydration (dizziness on standing, very little dark urine)?',
      'Are you able to sip oral fluids slowly without immediately vomiting?'
    ],
    questionsBn: [
      'গত ২৪ ঘণ্টায় কতবার পাতলা পায়খানা বা বমি হয়েছে?',
      'মলের সাথে রক্ত/আম, তীব্র জ্বর বা পানিশূন্যতার লক্ষণ (দাঁড়ালে মাথা ঘোরা, প্রস্রাব কমে যাওয়া) আছে কি?',
      'আপনি কি অল্প অল্প করে ওআরএস বা তরল খেতে পারছেন?'
    ],
    differentialsEn: [
      'Acute viral or bacterial gastroenteritis',
      'Food-borne gastrointestinal upset'
    ],
    differentialsBn: [
      'তীব্র ভাইরাল বা ব্যাকটেরিয়াল গ্যাস্ট্রোএন্টেরাইটিস',
      'খাদ্যজনিত পেটের সংক্রমণ'
    ],
    selfCareEn: [
      'Start WHO-formula Oral Rehydration Salts (ORS) immediately—sip frequently after every loose stool.',
      'Eat bland foods (rice, curd/yogurt, banana, khichdi) and avoid dairy/oily foods temporarily.'
    ],
    selfCareBn: [
      'প্রতিবার পাতলা পায়খানার পর বিশ্ব স্বাস্থ্য সংস্থা অনুমোদিত ওআরএস (ORS) অল্প অল্প করে পান করুন।',
      'হালকা খাবার (ভাত, দই, পাকা কলা, খিচুড়ি) খান এবং তেলযুক্ত খাবার এড়িয়ে চলুন।'
    ],
    otcGeneric: 'Oral Rehydration Salts (ORS) + Zinc',
    sourceCitation: 'WHO & MoHFW Diarrheal Disease Management Guidelines'
  },
  {
    id: 'p13_constipation',
    category: 'Gastrointestinal',
    symptomEn: 'Constipation & Abdominal Bloating',
    symptomBn: 'কোষ্ঠকাঠিন্য ও পেট ফাঁপা',
    specialty: 'Gastroenterologist / General Physician',
    keywords: ['constipation', 'bloating', 'hard stool', 'কোষ্ঠকাঠিন্য'],
    questionsEn: [
      'How long has bowel movement been infrequent or strained, and are you still passing gas?',
      'Do you have severe abdominal pain, persistent vomiting, or blood in stools?',
      'Have you started any new iron, calcium, or pain medicines recently?'
    ],
    questionsBn: [
      'কতদিন ধরে পায়খানা কষা হচ্ছে এবং স্বাভাবিকভাবে গ্যাস পাস হচ্ছে কি?',
      'তীব্র পেট ব্যথা, অনবরত বমি বা মলের সাথে রক্ত যাচ্ছে কি?',
      'সম্প্রতি কি নতুন কোনো আয়রন, ক্যালসিয়াম বা ব্যথার ওষুধ শুরু করেছেন?'
    ],
    differentialsEn: [
      'Functional constipation related to low dietary fiber, low water intake, or inactivity',
      'Medication-induced constipation'
    ],
    differentialsBn: [
      'আঁশযুক্ত খাবার ও পানি কম খাওয়ার কারণে সাধারণ কোষ্ঠকাঠিন্য',
      'ওষুধজনিত কোষ্ঠকাঠিন্য'
    ],
    selfCareEn: [
      'Increase water intake (2.5–3 litres/day if no fluid restriction) and add high-fiber foods (vegetables, fruits, whole grains).',
      'Include gentle daily walking and do not ignore the urge to pass stool.'
    ],
    selfCareBn: [
      'পানি পানের পরিমাণ বাড়ান এবং আঁশযুক্ত খাবার (শাকসবজি, ফল, ওটস/আটা) খান।',
      'প্রতিদিন হালকা হাঁটাহাঁটি করুন।'
    ],
    otcGeneric: 'Ispaghula Husk (Psyllium Fiber)',
    sourceCitation: 'ICMR Dietary & GI Guidance'
  },
  {
    id: 'p14_food_poisoning',
    category: 'Gastrointestinal',
    symptomEn: 'Mild Food-Borne Stomach Upset',
    symptomBn: 'খাদ্যজনিত পেটের অস্বস্তি',
    specialty: 'General Physician',
    keywords: ['food poisoning', 'outside food', 'cramps', 'nausea', 'ফুড পয়জনিং'],
    questionsEn: [
      'Did symptoms start within hours of eating outside or stored food, and are others who ate the same food unwell?',
      'Do you have high fever, bloody diarrhea, or inability to retain fluids?',
      'Any drug allergies or chronic kidney/heart conditions?'
    ],
    questionsBn: [
      'বাইরের বা বাসি খাবার খাওয়ার কয়েক ঘণ্টার মধ্যে কি লক্ষণ শুরু হয়েছে?',
      'তীব্র জ্বর, রক্ত পায়খানা বা একেবারেই পানি ধরে রাখতে না পারার সমস্যা আছে কি?',
      'কোনো ওষুধে অ্যালার্জি বা দীর্ঘমেয়াদী রোগ আছে কি?'
    ],
    differentialsEn: [
      'Acute food-borne gastroenteritis (toxin or viral mediated)',
      'Acute indigestion / gastritis'
    ],
    differentialsBn: [
      'খাদ্যজনিত গ্যাস্ট্রোএন্টেরাইটিস',
      'তীব্র বদহজম'
    ],
    selfCareEn: [
      'Focus on frequent small sips of ORS and clean boiled/filtered water.',
      'Avoid anti-diarrheal motility drugs if you have fever or bloody stools; consult a doctor.'
    ],
    selfCareBn: [
      'অল্প অল্প করে বারবার ওআরএস ও বিশুদ্ধ পানি পান করুন।',
      'জ্বর বা রক্ত পায়খানা থাকলে ডাক্তারের পরামর্শ ছাড়া পায়খানা বন্ধের ওষুধ খাবেন না।'
    ],
    otcGeneric: 'Oral Rehydration Salts (ORS)',
    sourceCitation: 'NCDC Food-Borne Illness & WHO Self-Care Guidance'
  },
  {
    id: 'p15_headache_migraine',
    category: 'Pain & Neuro',
    symptomEn: 'Tension Headache & Migraine Screen',
    symptomBn: 'টেনশন মাথাব্যথা ও মাইগ্রেন',
    specialty: 'Neurologist / General Physician',
    keywords: ['headache', 'migraine', 'throbbing', 'temple', 'মাথাব্যথা', 'মাথা ব্যথা', 'মাথায় ব্যথা', 'মাইগ্রেন', 'matha byatha', 'matha betha', 'matha batha', 'matha dhora', 'sar dard'],
    questionsEn: [
      'Did the headache build gradually, or was it a sudden explosive "worst-ever" pain within seconds?',
      'Is it one-sided and throbbing with nausea/light sensitivity, or a tight band around both sides?',
      'Do you have fever, neck stiffness, vision loss, or limb weakness?'
    ],
    questionsBn: [
      'মাথাব্যথা কি ধীরে ধীরে বেড়েছে, নাকি কয়েক সেকেন্ডের মধ্যে তীব্রতম ব্যথা শুরু হয়েছে?',
      'ব্যথা কি একপাশে দপদপ করে ও আলো/শব্দে বাড়ে, নাকি মাথার চারপাশে চাপ ধরে আছে?',
      'সাথে জ্বর, ঘাড় শক্ত হয়ে যাওয়া, ঝাপসা দেখা বা হাত-পা অবশ লাগছে কি?'
    ],
    differentialsEn: [
      'Tension-type headache (often linked to stress, screen fatigue, dehydration, or poor sleep)',
      'Migraine without aura / with aura'
    ],
    differentialsBn: [
      'টেনশন-টাইপ মাথাব্যথা (মানসিক চাপ, ঘুম কম হওয়া বা পানিশূন্যতাজনিত)',
      'মাইগ্রেন মাথাব্যথা'
    ],
    selfCareEn: [
      'Rest in a quiet, dimly lit room, drink water, and take breaks from screens.',
      'Apply a cool compress on the forehead or warm compress on tight neck muscles.'
    ],
    selfCareBn: [
      'নিরিবিলি ও কম আলোযুক্ত ঘরে বিশ্রাম নিন, পানি পান করুন এবং মোবাইল/কম্পিউটার স্ক্রিন থেকে বিরতি নিন।',
      'কপালে ঠান্ডা পট্টি বা ঘাড়ের পেশীতে হালকা গরম সেঁক দিতে পারেন।'
    ],
    otcGeneric: 'Paracetamol',
    sourceCitation: 'ICMR STW — Headache in Adults'
  },
  {
    id: 'p16_back_neck_pain',
    category: 'Musculoskeletal',
    symptomEn: 'Mechanical Lower Back / Neck Strain',
    symptomBn: 'কোমর ও ঘাড়ের পেশীতে ব্যথা',
    specialty: 'Orthopedist / Physiotherapist',
    keywords: ['back pain', 'neck pain', 'muscle strain', 'stiff neck', 'কোমর ব্যথা', 'কোমরে ব্যথা', 'ঘাড় ব্যথা', 'ঘাড়ে ব্যথা', 'পিঠে ব্যথা', 'komor byatha', 'komor betha', 'komor batha', 'ghar byatha', 'ghar betha', 'ghar batha', 'pith byatha', 'pith batha', 'kamar dard'],
    questionsEn: [
      'Did the pain start after lifting, long sitting, or awkward posture, and does it stay localized?',
      'Do you have numbness/tingling shooting down the leg/arm, leg weakness, or bladder/bowel control changes?',
      'Do you have any stomach ulcer history or drug allergies?'
    ],
    questionsBn: [
      'ভারী কিছু তোলা বা দীর্ঘক্ষণ বসে থাকার পর কি ব্যথা শুরু হয়েছে?',
      'ব্যথা কি পা বা হাতে ছড়িয়ে ঝিনঝিন/অবশ ভাব করছে বা প্রস্রাব-পায়খানার নিয়ন্ত্রণে সমস্যা হচ্ছে?',
      'আপনার কি গ্যাস্ট্রিক আলসার বা ওষুধে অ্যালার্জির ইতিহাস আছে?'
    ],
    differentialsEn: [
      'Non-specific mechanical lumbar or cervical muscle strain',
      'Lumbar/cervical radiculopathy (if radiating tingling/numbness is present)'
    ],
    differentialsBn: [
      'সাধারণ পেশী বা লিগামেন্টের টান (মেকানিক্যাল ব্যাক/নেক পেইন)',
      'স্নায়ুর চাপজনিত ব্যথা (হাত বা পায়ে ঝিনঝিন করলে)'
    ],
    selfCareEn: [
      'Stay gently active with short walks; avoid prolonged strict bed rest.',
      'Apply local warm compress for muscle stiffness and maintain ergonomic sitting posture.'
    ],
    selfCareBn: [
      'হালকা হাঁটাহাঁটি চালু রাখুন; একটানা বিছানায় শুয়ে থাকবেন না।',
      'পেশীর শক্তভাব কমাতে হালকা গরম সেঁক দিন এবং সোজা হয়ে বসার অভ্যাস করুন।'
    ],
    otcGeneric: 'Topical Diclofenac Gel / Paracetamol',
    sourceCitation: 'WHO Guideline on Chronic Primary Low Back Pain & MoHFW STG'
  },
  {
    id: 'p17_joint_flare',
    category: 'Musculoskeletal',
    symptomEn: 'Joint Pain / Osteoarthritis Flare',
    symptomBn: 'গাঁটে ব্যথা / আর্থ্রাইটিস ফ্লেয়ার',
    specialty: 'Orthopedist / Rheumatologist',
    keywords: ['joint', 'knee pain', 'arthritis', 'swollen joint', 'গাঁটে ব্যথা', 'হাঁটু ব্যথা'],
    questionsEn: [
      'Which joints are affected, and is there visible redness, warmth, or fever?',
      'Did this follow a recent injury/fall or viral fever?',
      'Do you have kidney, liver, or gastric ulcer issues?'
    ],
    questionsBn: [
      'কোন কোন জয়েন্টে ব্যথা হচ্ছে এবং সেখানে লালভাব, গরম ভাব বা জ্বর আছে কি?',
      'সম্প্রতি পড়ে যাওয়া বা ভাইরাল জ্বরের পর কি এটি শুরু হয়েছে?',
      'আপনার কি কিডনি, লিভার বা গ্যাস্ট্রিক আলসারের সমস্যা আছে?'
    ],
    differentialsEn: [
      'Mechanical joint overload or osteoarthritis flare',
      'Post-viral arthralgia or inflammatory arthritis (requires physician evaluation if hot/swollen)'
    ],
    differentialsBn: [
      'অস্টিওআর্থ্রাইটিস বা জয়েন্টের ওপর অতিরিক্ত চাপ',
      'পোস্ট-ভাইরাল আর্থ্রালজিয়া বা প্রদাহজনিত আর্থ্রাইটিস'
    ],
    selfCareEn: [
      'Rest the painful joint from heavy impact, use cold pack if acutely swollen or warm compress if stiff.',
      'Consult a doctor promptly if a single joint is hot, red, and acutely swollen with fever.'
    ],
    selfCareBn: [
      'ব্যথাযুক্ত জয়েন্টে ভারী চাপ দেবেন না; ফোলা থাকলে ঠান্ডা সেঁক এবং শক্তভাব থাকলে গরম সেঁক দিন।',
      'জয়েন্ট লাল ও গরম হয়ে ফুলে গেলে এবং জ্বর থাকলে দ্রুত ডাক্তার দেখান।'
    ],
    otcGeneric: 'Topical Diclofenac Gel / Paracetamol',
    sourceCitation: 'ICMR STW — Osteoarthritis Knee'
  },
  {
    id: 'p18_dizziness_dehydration',
    category: 'Pain & Neuro',
    symptomEn: 'Mild Dizziness / Dehydration Screen',
    symptomBn: 'হালকা মাথা ঘোরা / পানিশূন্যতা',
    specialty: 'General Physician / ENT / Neurologist',
    keywords: ['dizzy', 'dizziness', 'vertigo', 'lightheaded', 'মাথা ঘোরা'],
    questionsEn: [
      'Does it feel like lightheadedness when standing up, or like the room is spinning around you (vertigo)?',
      'Do you have double vision, slurred speech, facial droop, weakness on one side, or chest pain?',
      'Have you skipped meals, been exposed to heat, or had low water intake today?'
    ],
    questionsBn: [
      'দাঁড়ালে মাথা হালকা লাগে নাকি চারপাশ ঘুরছে (ভার্টিগো) বলে মনে হয়?',
      'চোখে ডাবল দেখা, কথা জড়িয়ে যাওয়া, একপাশ অবশ লাগা বা বুকে ব্যথা আছে কি?',
      'আজ কি খাবার বাদ পড়েছে, রোদে ছিলেন বা পানি কম খাওয়া হয়েছে?'
    ],
    differentialsEn: [
      'Dehydration, heat exhaustion, or orthostatic blood pressure drop',
      'Benign positional vertigo (inner ear balance disturbance)'
    ],
    differentialsBn: [
      'পানিশূন্যতা, গরমে ক্লান্তি বা রক্তচাপ সাময়িক কমে যাওয়া',
      'অন্তঃকর্ণের ভারসাম্যজনিত ভার্টিগো'
    ],
    selfCareEn: [
      'Sit or lie down immediately to prevent falls; sip water or ORS slowly.',
      'Rise slowly from bed/chair and avoid driving until dizziness resolves completely.'
    ],
    selfCareBn: [
      'পড়ে যাওয়া এড়াতে সাথে সাথে বসে বা শুয়ে পড়ুন এবং ধীরে ধীরে পানি বা ওআরএস পান করুন।',
      'মাথা ঘোরা সম্পূর্ণ না কমা পর্যন্ত গাড়ি চালাবেন না।'
    ],
    otcGeneric: 'Oral Rehydration Salts (ORS)',
    sourceCitation: 'MoHFW Heat-Related Illness & Primary Care Guidelines'
  },
  {
    id: 'p19_skin_rash',
    category: 'Skin & General',
    symptomEn: 'Contact Dermatitis / Urticaria / Fungal Rash',
    symptomBn: 'ত্বকে র‍্যাশ, চুলকানি বা ছত্রাক সংক্রমণ',
    specialty: 'Dermatologist',
    keywords: ['rash', 'itching', 'hives', 'skin', 'ringworm', 'র‍্যাশ', 'চুলকানি', 'chulkani', 'daad', 'ghama'],
    questionsEn: [
      'Is the rash raised itchy welts (hives), dry scaly patches, or a ring-shaped itchy patch in skin folds?',
      'Do you have any lip/tongue swelling, trouble breathing, or high fever with blistering?',
      'Have you applied any over-the-counter steroid creams (like betamethasone/clobetasol) already?'
    ],
    questionsBn: [
      'র‍্যাশটি কি চাকার মতো ফোলা চুলকানি, শুষ্ক খসখসে দাগ নাকি ভাঁজে গোল চাকার মতো দাগ?',
      'ঠোঁট বা জিহ্বা ফুলে যাওয়া, শ্বাসকষ্ট বা জ্বরের সাথে ফোস্কা পড়ছে কি?',
      'আপনি কি ইতিমধ্যে কোনো স্টেরয়েড মলম লাগিয়েছেন?'
    ],
    differentialsEn: [
      'Acute urticaria (hives) or allergic contact dermatitis',
      'Superficial dermatophytosis (fungal infection — very common in humid climates)'
    ],
    differentialsBn: [
      'অ্যালার্জিক কন্টাক্ট ডার্মাটাইটিস বা আর্টিকারিয়া',
      'সুপারফিশিয়াল ফাঙ্গাল বা ছত্রাক সংক্রমণ'
    ],
    selfCareEn: [
      'Keep skin clean, dry, and wear loose breathable cotton clothing.',
      'Never apply mixed steroid-antifungal creams without a dermatologist prescription, as steroids worsen fungal infections.'
    ],
    selfCareBn: [
      'ত্বক পরিষ্কার ও শুষ্ক রাখুন এবং ঢিলেঢালা সুতির পোশাক পরুন।',
      'চর্মরোগ বিশেষজ্ঞের পরামর্শ ছাড়া স্টেরয়েড যুক্ত মলম লাগাবেন না, এতে ছত্রাক সংক্রমণ মারাত্মকভাবে বেড়ে যায়।'
    ],
    otcGeneric: 'Calamine Lotion / Cetirizine',
    sourceCitation: 'IADVL & ICMR STW — Superficial Fungal Infections & Urticaria'
  },
  {
    id: 'p20_uti_symptoms',
    category: 'Skin & General',
    symptomEn: 'Uncomplicated Lower Urinary Tract Symptoms',
    symptomBn: 'প্রস্রাবে জ্বালাপোড়া (UTI স্ক্রিনিং)',
    specialty: 'General Physician / Urologist / Gynecologist',
    keywords: ['urine', 'burning urination', 'uti', 'frequent urination', 'প্রস্রাবে জ্বালা', 'প্রস্রাবে জ্বালাপোড়া', 'prosrab', 'peshab'],
    questionsEn: [
      'Do you have burning on urination and frequent urge, without fever, chills, or flank/back pain?',
      'Could you be pregnant, or are you experiencing vaginal discharge or severe lower abdominal pain?',
      'Do you have diabetes or recurrent urinary infections?'
    ],
    questionsBn: [
      'জ্বর, কাঁপুনি বা কোমরের পাশে ব্যথা ছাড়াই কি প্রস্রাবে জ্বালাপোড়া ও ঘন ঘন প্রস্রাব হচ্ছে?',
      'গর্ভধারণের সম্ভাবনা আছে কি, অথবা তীব্র তলপেটে ব্যথা হচ্ছে কি?',
      'আপনার কি ডায়াবেটিস বা বারবার ইউরিন ইনফেকশনের ইতিহাস আছে?'
    ],
    differentialsEn: [
      'Acute uncomplicated cystitis (lower urinary tract infection — requires urine test & doctor prescription)',
      'Dehydration-related concentrated urine irritation'
    ],
    differentialsBn: [
      'অ্যাকিউট সিস্টাইটিস বা মূত্রনালীর সংক্রমণ (ইউরিন টেস্ট ও ডাক্তারের প্রেসক্রিপশন প্রয়োজন)',
      'পানি কম খাওয়ার কারণে প্রস্রাবে জ্বালা'
    ],
    selfCareEn: [
      'Drink plenty of water to flush the urinary tract and do not hold urine for long periods.',
      'Consult a physician for a urine routine/culture test; never take leftover antibiotics.'
    ],
    selfCareBn: [
      'প্রচুর পানি পান করুন এবং দীর্ঘক্ষণ প্রস্রাব চেপে রাখবেন না।',
      'ইউরিন পরীক্ষার জন্য চিকিৎসকের পরামর্শ নিন; পুরনো বা অবশিষ্ট অ্যান্টিবায়োটিক খাবেন না।'
    ],
    otcGeneric: null,
    sourceCitation: 'ICMR STW — Urinary Tract Infection in Adults'
  }
];

// ==================== DETERMINISTIC RED-FLAG & AGE SCREENER (LAYER A) ====================
function checkRedFlags(text) {
  const lower = (text || '').toLowerCase();

  if (
    /\b(child|baby|infant|toddler|kid|my son|my daughter|under 18|1[0-7] years old|[1-9] years old)\b/i.test(
      lower
    ) ||
    lower.includes('বাচ্চা') ||
    lower.includes('শিশু')
  ) {
    return {
      level: 'AMBER',
      specialty: 'Paediatrician',
      messageEn:
        'AGE BOUNDARY NOTICE: MedCare Pro is validated for adults aged 18+ only. Because your message mentions a child or minor under 18, adult self-care pathways are halted. Please consult a qualified Paediatrician immediately, or call 112 if the child is acutely unwell.',
      messageBn:
        'বয়সসীমা সতর্কতা: MedCare Pro শুধুমাত্র ১৮ বছর বা তার বেশি বয়সী প্রাপ্তবয়স্কদের জন্য। অপ্রাপ্তবয়স্ক বা শিশুর ক্ষেত্রে অনুগ্রহ করে শিশু বিশেষজ্ঞের পরামর্শ নিন অথবা জরুরি অবস্থায় ১১২ নম্বরে কল করুন।'
    };
  }

  const emergencyPatterns = [
    /chest (pain|tightness|pressure|heaviness)/i,
    /shortness of breath|trouble breathing|cannot breathe|breathless|gasping/i,
    /slurred speech|face droop|arm weakness|stroke|paralysis|seizure|unconscious|fainted/i,
    /vomiting blood|blood in vomit|black tarry stool|coughing up blood/i,
    /throat swelling|lip swelling|tongue swelling|anaphylaxis/i,
    /suicid|kill myself|end my life/i,
    /বুকে (ব্যথা|চাপ)|শ্বাসকষ্ট|রক্তবমি|অজ্ঞান/,
    /\b(buker byatha|buke byatha|buke chap|shash koshto|shashkosto|rokto bomi|oggyan)\b/i
  ];

  if (emergencyPatterns.some((rx) => rx.test(lower))) {
    return {
      level: 'RED',
      specialty: 'Emergency Medicine (24×7)',
      messageEn:
        'RED ALERT — IMMEDIATE EMERGENCY CARE ADVISED: Your symptoms include potential time-critical warning signs (such as chest pressure, breathing difficulty, neurological signs, bleeding, or airway swelling). Routine questioning has been stopped. Please call 112 (India National Emergency) or go to the nearest 24×7 Emergency Hospital immediately. Do not drive yourself.',
      messageBn:
        'জরুরি সতর্কতা (RED ALERT): আপনার লক্ষণগুলোতে তাৎক্ষণিক চিকিৎসাযোগ্য বিপদসংকেত রয়েছে। সাধারণ প্রশ্নোত্তর বন্ধ করা হয়েছে। অনুগ্রহ করে অবিলম্বে ১১২ (112) নম্বরে কল করুন অথবা নিকটস্থ ২৪×৭ ইমার্জেন্সি হাসপাতালে যান। নিজে গাড়ি চালাবেন না।'
    };
  }

  return null;
}

// ==================== MULTI-SOURCE REFERENCE REGISTRY (ABDM HFR / DATA.GOV.IN / TPA) ====================
const ABDM_HFR_AND_GOV_DATASET = [
  {
    id: 'hfr_aiims_kalyani',
    name: 'AIIMS Kalyani (All India Institute of Medical Sciences)',
    type: 'Hospital',
    specialty: 'Multi-Specialty & 24×7 Emergency',
    locality: 'NH-34 Connector, Basantapur, Kalyani, Nadia 741245',
    lat: 22.9636,
    lon: 88.5245,
    source: 'ABDM HFR + MoHFW Central Registry',
    verified: true,
    hoursStatus: 'verified',
    hoursText: '24×7 Emergency • OPD 08:30–16:00',
    phone: '033-29516004',
    cashlessEmpanelled: true,
    tpaSchemes: ['PM-JAY', 'CGHS', 'ECHS', 'IIB ROHINI Registered']
  },
  {
    id: 'hfr_jnm_kalyani',
    name: 'College of Medicine & JNM Hospital (WBUHS)',
    type: 'Hospital',
    specialty: 'Multi-Specialty & 24×7 Emergency',
    locality: 'Kalyani, Nadia, West Bengal 741235',
    lat: 22.9762,
    lon: 88.4508,
    source: 'ABDM HFR + data.gov.in Hospital Directory',
    verified: true,
    hoursStatus: 'verified',
    hoursText: '24×7 Emergency & Trauma',
    phone: '033-25828562',
    cashlessEmpanelled: true,
    tpaSchemes: ['Swasthya Sathi', 'PM-JAY', 'IIB ROHINI Registered']
  },
  {
    id: 'hfr_gandhi_memorial',
    name: 'Gandhi Memorial Hospital (Cardiology & Chest Centre)',
    type: 'Hospital',
    specialty: 'Cardiologist / Pulmonologist',
    locality: 'Kalyani, Nadia, West Bengal 741235',
    lat: 22.9815,
    lon: 88.4422,
    source: 'data.gov.in State Govt. Health Directory',
    verified: true,
    hoursStatus: 'verified',
    hoursText: '24×7 Cardiac & Respiratory Care',
    phone: '033-25828112',
    cashlessEmpanelled: true,
    tpaSchemes: ['Swasthya Sathi', 'PM-JAY']
  },
  {
    id: 'hfr_krishnanagar_district',
    name: 'Nadia District Hospital (Shaktinagar)',
    type: 'Hospital',
    specialty: 'Multi-Specialty & 24×7 Emergency',
    locality: 'Shaktinagar, Krishnanagar, Nadia 741102',
    lat: 23.4095,
    lon: 88.4912,
    source: 'ABDM HFR + data.gov.in Hospital Directory',
    verified: true,
    hoursStatus: 'verified',
    hoursText: '24×7 District Emergency & OPD',
    phone: '03472-252052',
    cashlessEmpanelled: true,
    tpaSchemes: ['Swasthya Sathi', 'PM-JAY', 'IIB ROHINI Registered']
  },
  {
    id: 'hfr_barrackpore_bn_bose',
    name: 'Dr. B.N. Bose Sub-Divisional Hospital',
    type: 'Hospital',
    specialty: 'Multi-Specialty & 24×7 Emergency',
    locality: 'Barrackpore, North 24 Parganas 700120',
    lat: 22.7642,
    lon: 88.3685,
    source: 'ABDM HFR + data.gov.in Hospital Directory',
    verified: true,
    hoursStatus: 'verified',
    hoursText: '24×7 Emergency & General OPD',
    phone: '033-25920232',
    cashlessEmpanelled: true,
    tpaSchemes: ['Swasthya Sathi', 'PM-JAY']
  },
  {
    id: 'hfr_sskm_kolkata',
    name: 'IPGMER & SSKM Hospital (PG Hospital)',
    type: 'Hospital',
    specialty: 'Multi-Specialty Tertiary Referral',
    locality: 'AJC Bose Road, Bhowanipore, Kolkata 700020',
    lat: 22.5396,
    lon: 88.3425,
    source: 'ABDM HFR + MoHFW Tertiary Registry',
    verified: true,
    hoursStatus: 'verified',
    hoursText: '24×7 Apex Tertiary Emergency',
    phone: '033-22041100',
    cashlessEmpanelled: true,
    tpaSchemes: ['Swasthya Sathi', 'PM-JAY', 'CGHS', 'IIB ROHINI Registered']
  },
  {
    id: 'hfr_apollo_kolkata',
    name: 'Apollo Multispeciality Hospitals Kolkata',
    type: 'Hospital',
    specialty: 'Multi-Specialty & 24×7 Emergency',
    locality: 'Canal Circular Road, Kadapara, Kolkata 700054',
    lat: 22.5748,
    lon: 88.4015,
    source: 'ABDM HFR + IIB ROHINI TPA Network',
    verified: true,
    hoursStatus: 'verified',
    hoursText: '24×7 Emergency & Cashless TPA Desk',
    phone: '033-23203040',
    cashlessEmpanelled: true,
    tpaSchemes: ['Medi Assist', 'Vidal Health', 'Paramount', 'Heritage Health', 'IIB ROHINI Registered']
  }
];

// ==================== PERMANENT WELLNESS MODULE DATA (SECTION 6) ====================
const WELLNESS_PILLARS = [
  {
    id: 'nutrition',
    pillarEn: 'Nutrition',
    pillarBn: 'পুষ্টি ও খাদ্যাভ্যাস',
    subtitleEn: 'Balanced meals, hydration and food habits',
    subtitleBn: 'সুষম আহার, পর্যাপ্ত পানি ও স্বাস্থ্যকর খাদ্যাভ্যাস',
    featuredTitleEn: 'Indian Thali Balance & Daily Adult Nutrition Needs',
    featuredTitleBn: 'ভারতীয় থালির সুষম পুষ্টি ও দৈনিক চাহিদা',
    imageUrl:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Colorful balanced plate with fresh vegetables, grains, and protein',
    summaryEn:
      'Fill half your plate with seasonal vegetables and fruits, one-quarter with whole grains (roti, brown/parboiled rice, millets), and one-quarter with protein (dal, chana, curd, eggs, fish, or paneer). Keep salt below 5 g/day and limit ultra-processed fried snacks.',
    summaryBn:
      'আপনার প্লেটের অর্ধেক মৌসুমি শাকসবজি ও ফল, এক-চতুর্থাংশ পূর্ণ শস্য (রুটি, ঢেঁকিছাঁটা চাল, মিলেট) এবং বাকি এক-চতুর্থাংশ প্রোটিন (ডাল, ছোলা, দই, ডিম, মাছ বা পনির) দিয়ে সাজান। দৈনিক লবণ ৫ গ্রামের নিচে রাখুন।',
    source: 'ICMR-NIN Dietary Guidelines for Indians (2024)'
  },
  {
    id: 'physical_activity',
    pillarEn: 'Physical Activity',
    pillarBn: 'শারীরিক ব্যায়াম ও সচলতা',
    subtitleEn: 'Walking, exercise and mobility',
    subtitleBn: 'হাঁটা, ব্যায়াম এবং শরীরের সচলতা',
    featuredTitleEn: 'Japanese Interval Walking vs. 10,000 Steps: Building Sustainable Fitness',
    featuredTitleBn: 'জাপানি ইন্টারভ্যাল ওয়াকিং বনাম ১০,০০০ কদম: টেকসই ফিটনেস রুটিন',
    imageUrl:
      'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Adult walking briskly outdoors along a morning park path',
    summaryEn:
      'Alternating 3 minutes of brisk walking with 3 minutes of relaxed walking for 30 minutes (5 cycles) improves aerobic fitness, blood pressure, and insulin sensitivity efficiently—making it an ideal alternative when 10,000 steps feel hard to fit into a busy schedule.',
    summaryBn:
      '৩০ মিনিটের মধ্যে ৩ মিনিট দ্রুত হাঁটা ও ৩ মিনিট স্বাভাবিক গতিতে হাঁটার ৫টি চক্র হৃদযন্ত্রের সক্ষমতা, রক্তচাপ ও ব্লাড সুগার নিয়ন্ত্রণে দারুণ কার্যকর—যাদের ১০,০০০ কদম হাঁটার সময় কম, তাদের জন্য এটি চমৎকার বিকল্প।',
    source: 'WHO Physical Activity Guidelines & Exercise Physiology Consensus'
  },
  {
    id: 'sleep',
    pillarEn: 'Sleep',
    pillarBn: 'ঘুম ও বিশ্রাম',
    subtitleEn: 'Sleep hygiene and healthy routines',
    subtitleBn: 'উন্নত ঘুমের অভ্যাস ও দৈনন্দিন রুটিন',
    featuredTitleEn: 'Restorative Sleep Hygiene: Aligning Your Circadian Rhythm',
    featuredTitleBn: 'গভীর ও প্রশান্তিময় ঘুমের বিজ্ঞানসম্মত অভ্যাস',
    imageUrl:
      'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Peaceful sunlit bedroom promoting healthy morning wake routine',
    summaryEn:
      'Adults require 7–8 hours of regular sleep. Keep a fixed wake-up time, step into natural morning sunlight within 30 minutes of waking, avoid caffeine after 3 PM, and dim bright phone screens 45 minutes before bed.',
    summaryBn:
      'প্রাপ্তবয়স্কদের প্রতিদিন ৭–৮ ঘণ্টা নিয়মিত ঘুম প্রয়োজন। প্রতিদিন একই সময়ে ঘুম থেকে উঠুন, সকালে রোদের আলোয় কিছুক্ষণ থাকুন, বিকেল ৩টার পর চা-কফি এড়িয়ে চলুন এবং ঘুমানোর ৪৫ মিনিট আগে মোবাইল স্ক্রিন বন্ধ করুন।',
    source: 'National Sleep Foundation & ICMR Preventive Health Guidance'
  },
  {
    id: 'mental_wellbeing',
    pillarEn: 'Mental Well-Being',
    pillarBn: 'মানসিক সুস্থতা',
    subtitleEn: 'Stress management and emotional health',
    subtitleBn: 'মানসিক চাপ নিয়ন্ত্রণ ও আবেগীয় সুস্থতা',
    featuredTitleEn: 'Connecting with Nature & Micro-Breaks for Inner Calm',
    featuredTitleBn: 'প্রকৃতির সান্নিধ্য ও মানসিক প্রশান্তি',
    imageUrl:
      'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Calm morning greenery and mindfulness breathing outdoors',
    summaryEn:
      'Spending 20 minutes outdoors among trees or practicing slow diaphragmatic breathing (4-second inhale, 6-second exhale) lowers cortisol and heart rate. Seek professional mental health support early if low mood or anxiety persists beyond 2 weeks.',
    summaryBn:
      'সবুজ প্রকৃতির মাঝে ২০ মিনিট সময় কাটানো বা গভীর শ্বাস-প্রশ্বাসের ব্যায়াম মানসিক চাপ কমায়। মন খারাপ বা উদ্বেগ ২ সপ্তাহের বেশি স্থায়ী হলে মানসিক স্বাস্থ্য বিশেষজ্ঞের পরামর্শ নিন।',
    source: 'WHO Mental Health & Tele-MANAS (14416) India Guidance'
  },
  {
    id: 'preventive_screening',
    pillarEn: 'Preventive Screening',
    pillarBn: 'প্রতিরোধমূলক স্বাস্থ্য পরীক্ষা',
    subtitleEn: 'Age- and risk-appropriate health checks',
    subtitleBn: 'বয়স ও ঝুঁকি অনুযায়ী নিয়মিত স্বাস্থ্য পরীক্ষা',
    featuredTitleEn: 'Proactive Adult Health Checkups: Detecting Silent Risks Early',
    featuredTitleBn: 'নীরব রোগ শনাক্তকরণে নিয়মিত স্বাস্থ্য পরীক্ষা',
    imageUrl:
      'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Primary care physician discussing preventive health checkup results',
    summaryEn:
      'High blood pressure, pre-diabetes, and high cholesterol rarely cause early symptoms. Routine annual checks of BP, fasting glucose/HbA1c, lipid profile, and kidney/liver panels empower timely lifestyle action under physician guidance.',
    summaryBn:
      'উচ্চ রক্তচাপ, প্রি-ডায়াবেটিস ও কোলেস্টেরল প্রাথমিক অবস্থায় কোনো লক্ষণ দেখায় না। বছরে অন্তত একবার রক্তচাপ, ব্লাড সুগার ও লিপিড প্রোফাইল পরীক্ষা করান।',
    source: 'MoHFW NP-NCD Population-Based Screening Guidelines'
  },
  {
    id: 'daily_habits',
    pillarEn: 'Daily Health Habits',
    pillarBn: 'দৈনন্দিন স্বাস্থ্যকর অভ্যাস',
    subtitleEn: 'Hygiene, hydration and prevention',
    subtitleBn: 'পরিচ্ছন্নতা, নিরাপদ পানি ও রোগ প্রতিরোধ',
    featuredTitleEn: 'Safe Drinking Water, Hygiene & Sustainable Hydration Habits',
    featuredTitleBn: 'নিরাপদ পানীয় জল, পরিচ্ছন্নতা ও সুস্থ অভ্যাস',
    imageUrl:
      'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Clean glass of filtered drinking water supporting daily hydration',
    summaryEn:
      'Use clean RO/UV/boiled water stored in steel or glass containers to avoid waterborne infections and single-use plastic waste. Wash hands with soap before meals and clean purifier filters on schedule.',
    summaryBn:
      'পানিবাহিত রোগ এড়াতে ও প্লাস্টিক বর্জ্য কমাতে স্টিল বা কাচের বোতলে বিশুদ্ধ ফিল্টার করা বা ফোটানো পানি পান করুন। খাওয়ার আগে সাবান দিয়ে হাত ধুয়ে নিন।',
    source: 'NCDC Waterborne Disease Prevention & WHO WASH Guidelines'
  }
];

const SEASONAL_INDIA_GUIDANCE = [
  {
    id: 'monsoon',
    seasonEn: 'Monsoon & Post-Monsoon (Jul–Oct)',
    seasonBn: 'বর্ষা ও শরৎকাল (জুলাই–অক্টোবর)',
    focusEn: 'Dengue/Malaria Vector Control & Safe Water',
    focusBn: 'ডেঙ্গু/ম্যালেরিয়া প্রতিরোধ ও নিরাপদ পানি',
    tipsEn: [
      'Empty stagnant water from flower pots, coolers, and rooftop containers every 48 hours to stop Aedes mosquito breeding.',
      'Drink boiled or verified filtered water and avoid uncovered street-cut fruits to prevent typhoid and acute gastroenteritis.'
    ],
    tipsBn: [
      'এডিস মশার বংশবিস্তার রোধে প্রতি ৪৮ ঘণ্টা পরপর ফুলের টব, কুলার ও ছাদে জমে থাকা পানি ফেলে দিন।',
      'টাইফয়েড ও ডায়রিয়া এড়াতে ফোটানো বা বিশুদ্ধ পানি পান করুন এবং খোলা কাটা ফল এড়িয়ে চলুন।'
    ],
    source: 'NVBDCP & NCDC Seasonal Advisory'
  },
  {
    id: 'summer',
    seasonEn: 'Peak Summer & Heatwave (Mar–Jun)',
    seasonBn: 'গ্রীষ্ম ও তাপপ্রবাহ (মার্চ–জুন)',
    focusEn: 'Heat Exhaustion Prevention & Electrolyte Balance',
    focusBn: 'হিট স্ট্রোক প্রতিরোধ ও ইলেকট্রোলাইট ভারসাম্য',
    tipsEn: [
      'Carry plain water or WHO-formula ORS outdoors; wear loose light-colored cotton clothes and avoid direct sun between 12 PM and 3 PM.',
      'Watch for heatstroke red flags (hot dry skin, confusion, fainting) which require immediate cooling and 112 emergency help.'
    ],
    tipsBn: [
      'বাইরে বের হলে সাথে পানি বা ওআরএস রাখুন; দুপুর ১২টা থেকে ৩টা পর্যন্ত সরাসরি রোদ এড়িয়ে চলুন।',
      'হিট স্ট্রোকের লক্ষণ (অতিরিক্ত গরম শুষ্ক ত্বক, অজ্ঞান হওয়া) দেখা দিলে দ্রুত ঠান্ডা স্থানে নিন ও ১১২ নম্বরে কল করুন।'
    ],
    source: 'NDMA & MoHFW National Heatwave Action Plan'
  },
  {
    id: 'winter',
    seasonEn: 'Winter & Urban Air Quality (Nov–Feb)',
    seasonBn: 'শীতকাল ও বায়ুদূষণ সুরক্ষা (নভেম্বর–ফেব্রুয়ারি)',
    focusEn: 'Respiratory Hygiene, BP Monitoring & Skin Care',
    focusBn: 'শ্বাসযন্ত্রের সুরক্ষা, রক্তচাপ পর্যবেক্ষণ ও ত্বকের যত্ন',
    tipsEn: [
      'Cold mornings can trigger blood pressure spikes and airway narrowing—dress in warm layers and use an N95 mask on high-AQI smog days.',
      'Maintain indoor hydration and moisturize dry skin immediately after bathing.'
    ],
    tipsBn: [
      'শীতের সকালে রক্তচাপ বাড়তে পারে—গরম পোশাক পরুন এবং বায়ুদূষণ বেশি থাকলে N95 মাস্ক ব্যবহার করুন।',
      'শীতেও পর্যাপ্ত পানি পান করুন এবং গোসলের পর ত্বকে ময়েশ্চারাইজার ব্যবহার করুন।'
    ],
    source: 'MoHFW Air Pollution & Winter Health Advisory'
  }
];

const AGE_PREVENTIVE_SCHEDULES = {
  '18-29': {
    labelEn: 'Ages 18–29 (Young Adults)',
    labelBn: '১৮–২৯ বছর (তরুণ প্রাপ্তবয়স্ক)',
    items: [
      'Baseline Blood Pressure & BMI check every 1–2 years',
      'Complete Hepatitis B & Tetanus/Td booster immunization verification',
      'Hemoglobin / Anemia & Vitamin D/B12 screening if fatigued or vegetarian',
      'Annual dental checkup and eye refraction review for heavy screen users'
    ]
  },
  '30-44': {
    labelEn: 'Ages 30–44 (Early Midlife)',
    labelBn: '৩০–৪৪ বছর (প্রাথমিক মধ্যবয়স)',
    items: [
      'Annual Blood Pressure, Fasting Blood Glucose & HbA1c screening (NP-NCD India 30+ protocol)',
      'Baseline Fasting Lipid Profile (Cholesterol & Triglycerides) every 2–3 years',
      'Liver & Kidney function panel if taking regular medications or family history',
      'Women: Cervical health screening (Pap/HPV) & clinical breast self-awareness'
    ]
  },
  '45-59': {
    labelEn: 'Ages 45–59 (Midlife Prevention)',
    labelBn: '৪৫–৫৯ বছর (মধ্যবয়সী প্রতিরোধ)',
    items: [
      'Annual Comprehensive Metabolic Panel: BP, HbA1c, Lipid Profile, Creatinine & ECG',
      'Comprehensive Eye Exam (glaucoma, cataract & diabetic/hypertensive retinopathy)',
      'Women: Mammography screening schedule & bone health review per clinician advice',
      'Colorectal screening discussion if family history or persistent bowel changes exist'
    ]
  },
  '60+': {
    labelEn: 'Ages 60+ (Senior Healthy Ageing)',
    labelBn: '৬০+ বছর (প্রবীণ সুস্থতা)',
    items: [
      '6-monthly Blood Pressure, Diabetes, Kidney function & medication interaction review',
      'Adult vaccinations per physician guidance (Annual Influenza & Pneumococcal vaccine)',
      'Bone Mineral Density (DEXA) & fall-prevention balance/vision assessment',
      'Hearing check and cognitive/memory wellness review'
    ]
  }
};

const MYTH_VS_FACT_ITEMS = [
  {
    mythEn: '“Antibiotics cure viral fever, common cold, and sore throat faster.”',
    factEn:
      'Antibiotics only kill bacteria—they have zero effect on viruses that cause 90%+ of colds and seasonal fevers. Unnecessary antibiotics cause antimicrobial resistance and gut side effects.',
    mythBn: '“অ্যান্টিবায়োটিক খেলে ভাইরাল জ্বর, সর্দি ও গলা ব্যথা তাড়াতাড়ি সারে।”',
    factBn:
      'অ্যান্টিবায়োটিক শুধুমাত্র ব্যাকটেরিয়ার বিরুদ্ধে কাজ করে—ভাইরাল জ্বর বা সর্দিতে এর কোনো ভূমিকা নেই। অপ্রয়োজনীয় অ্যান্টিবায়োটিক শরীরে ওষুধ-প্রতিরোধ ক্ষমতা তৈরি করে।',
    source: 'ICMR Antimicrobial Stewardship Guidelines'
  },
  {
    mythEn: '“Drinking 8–10 glasses of water in one sitting flushes out fever or infections.”',
    factEn:
      'Steady, spaced-out hydration throughout the day supports kidney function and replaces sweat/fever losses safely. Gulping excessive water at once can disturb blood sodium balance.',
    mythBn: '“একসাথে ৮–১০ গ্লাস পানি খেলে জ্বর বা সংক্রমণ দ্রুত বেরিয়ে যায়।”',
    factBn:
      'সারাদিন অল্প অল্প করে নিয়মিত পানি ও ওআরএস পান করাই নিরাপদ। একসাথে অতিরিক্ত পানি পান করলে রক্তে সোডিয়ামের ভারসাম্য নষ্ট হতে পারে।',
    source: 'ICMR-NIN Hydration Guidance'
  },
  {
    mythEn: '“If my blood pressure reading is normal today, I can stop my prescribed BP tablets.”',
    factEn:
      'Your blood pressure is normal because the medicine is working. Stopping prescribed hypertension tablets abruptly can trigger dangerous rebound blood pressure spikes.',
    mythBn: '“আজ রক্তচাপ স্বাভাবিক আছে, তাই ডাক্তারের দেওয়া প্রেশারের ওষুধ বন্ধ করা যায়।”',
    factBn:
      'ওষুধ কাজ করছে বলেই রক্তচাপ স্বাভাবিক রয়েছে। চিকিৎসকের পরামর্শ ছাড়া হঠাৎ ওষুধ বন্ধ করলে রক্তচাপ বিপজ্জনকভাবে বেড়ে যেতে পারে।',
    source: 'MoHFW Hypertension Management Protocol'
  }
];

const DAILY_HABITS_LIST = [
  { id: 'h_water', labelEn: 'Drank 2.5+ litres of clean water / fluids today', labelBn: 'আজ ২.৫+ লিটার বিশুদ্ধ পানি পান করেছি' },
  { id: 'h_walk', labelEn: 'Completed 30 mins brisk or interval walking', labelBn: '৩০ মিনিট দ্রুত বা ইন্টারভ্যাল হাঁটা সম্পন্ন করেছি' },
  { id: 'h_veggies', labelEn: 'Ate 3+ servings of seasonal vegetables & fruits', labelBn: '৩+ পরিবেশন মৌসুমি শাকসবজি ও ফল খেয়েছি' },
  { id: 'h_sleep', labelEn: 'Slept 7–8 hours with screen-free wind-down', labelBn: 'স্ক্রিন-মুক্ত রুটিনে ৭–৮ ঘণ্টা ঘুমিয়েছি' },
  { id: 'h_calm', labelEn: 'Practiced 10 mins of nature time / deep breathing', labelBn: '১০ মিনিট প্রকৃতির মাঝে বা গভীর শ্বাসের ব্যায়াম করেছি' }
];

const IMPORTANT_MEDICAL_AGENCIES = [
  { name: 'MoHFW (Ministry of Health & Family Welfare)', url: 'https://www.mohfw.gov.in/' },
  { name: 'ICMR Standard Treatment Workflows', url: 'https://www.icmr.gov.in/standard-treatment-workflows-stws' },
  { name: 'CDSCO Drug Regulatory Authority', url: 'https://cdsco.gov.in/' },
  { name: 'NCDC National Centre for Disease Control', url: 'https://ncdc.mohfw.gov.in/' },
  { name: 'WHO World Health Organization', url: 'https://www.who.int/' },
  { name: 'eSanjeevani Free National Teleconsultation', url: 'https://esanjeevani.mohfw.gov.in/' }
];

// ==================== HELPER FUNCTIONS ====================
function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
}

function inferSpecialtyFromName(name = '', rawTag = '') {
  const n = `${name} ${rawTag}`.toLowerCase();
  if (n.includes('eye') || n.includes('netralaya') || n.includes('vision') || n.includes('ophthalm'))
    return 'Ophthalmologist';
  if (n.includes('skin') || n.includes('derma')) return 'Dermatologist';
  if (n.includes('ortho') || n.includes('bone') || n.includes('fracture')) return 'Orthopedist';
  if (n.includes('heart') || n.includes('cardiac') || n.includes('cardio')) return 'Cardiologist';
  if (n.includes('ent') || n.includes('ear') || n.includes('nose')) return 'ENT Specialist';
  if (n.includes('gynae') || n.includes('maternity') || n.includes('women'))
    return 'Gynecologist & Obstetrician';
  if (n.includes('child') || n.includes('paediatric') || n.includes('pediatric'))
    return 'Paediatrician';
  if (n.includes('neuro') || n.includes('brain')) return 'Neurologist';
  if (n.includes('gastro') || n.includes('liver')) return 'Gastroenterologist';
  if (n.includes('chest') || n.includes('pulmo') || n.includes('lung')) return 'Pulmonologist';
  if (n.includes('urology') || n.includes('kidney')) return 'Urologist';
  return 'General Physician / Multi-Specialty';
}

function getISTTimeContext() {
  const now = new Date();
  const formatted = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  const istHour = Number(
    now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false })
  );
  const istDay = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short' });
  const isOffHours = istHour < 9 || istHour >= 21 || istDay === 'Sun';
  return {
    formatted,
    isOffHours,
    windowLabel: isOffHours
      ? 'Off-Hours / Late Evening / Sunday: Prioritize 24×7 Emergency Hospitals, 24×7 Chemists & eSanjeevani'
      : 'Regular OPD Window: Hospitals, Clinics & Pharmacies Active'
  };
}

// ==================== CLIENT-SIDE PHONETIC BANGLA TRANSLITERATION ENGINE ====================
const BANGLA_MEDICAL_PHONETIC_MAP = {
  gas: ['গ্যাস'],
  gash: ['গ্যাস'],
  gastric: ['গ্যাস্ট্রিক'],
  acidity: ['অ্যাসিডিটি'],
  ombul: ['অম্বল'],
  ombol: ['অম্বল'],
  pet: ['পেট', 'পেটে'],
  pete: ['পেটে', 'পেট'],
  fapa: ['ফাঁপা'],
  batha: ['ব্যথা', 'ব্যাথা'],
  betha: ['ব্যথা', 'ব্যাথা'],
  byatha: ['ব্যথা', 'ব্যাথা'],
  jor: ['জ্বর', 'জোর'],
  jwar: ['জ্বর'],
  jwor: ['জ্বর'],
  sordi: ['সর্দি'],
  sardi: ['সর্দি'],
  shordi: ['সর্দি'],
  kashi: ['কাশি'],
  khasi: ['কাশি'],
  khashi: ['কাশি'],
  matha: ['মাথা', 'মাথায়'],
  mathay: ['মাথায়', 'মাথা'],
  buk: ['বুক', 'বুকে'],
  buke: ['বুকে', 'বুক'],
  buker: ['বুকের'],
  jala: ['জ্বালা', 'জ্বালাপোড়া'],
  jalapora: ['জ্বালাপোড়া'],
  gola: ['গলা', 'গলায়'],
  golay: ['গলায়', 'গলা'],
  komor: ['কোমর', 'কোমরে'],
  komore: ['কোমরে', 'কোমর'],
  ghar: ['ঘাড়', 'ঘাড়ে'],
  ghare: ['ঘাড়ে', 'ঘাড়'],
  ga: ['গা', 'গায়ে'],
  gaye: ['গায়ে', 'গা'],
  patla: ['পাতলা'],
  poti: ['পায়খানা', 'পটি'],
  paykhana: ['পায়খানা'],
  bomi: ['বমি', 'বমি ভাব'],
  chulkani: ['চুলকানি'],
  prosrab: ['প্রস্রাব', 'প্রস্রাবে'],
  prosrabe: ['প্রস্রাবে'],
  shash: ['শ্বাস', 'শ্বাসকষ্ট'],
  koshto: ['কষ্ট'],
  shashkoshto: ['শ্বাসকষ্ট'],
  kal: ['কাল', 'গতকাল'],
  gotokal: ['গতকাল'],
  theke: ['থেকে'],
  aj: ['আজ'],
  ajke: ['আজকে'],
  khub: ['খুব'],
  beshi: ['বেশি'],
  kom: ['কম'],
  na: ['না'],
  ha: ['হ্যাঁ'],
  hyan: ['হ্যাঁ'],
  amar: ['আমার'],
  ache: ['আছে'],
  hochhe: ['হচ্ছে'],
  hoyeche: ['হয়েছে'],
  din: ['দিন'],
  dhore: ['ধরে'],
  oshudh: ['ওষুধ'],
  kheyechi: ['খেয়েছি'],
  khaini: ['খাইনি'],
  durbol: ['দুর্বল', 'দুর্বলতা'],
  durbolota: ['দুর্বলতা'],
  chokh: ['চোখ', 'চোখে'],
  kan: ['কান', 'কানে'],
  hath: ['হাত', 'হাতে'],
  pa: ['পা', 'পায়ে'],
  hantu: ['হাঁটু', 'হাঁটুতে']
};

function phoneticSyllableToBangla(word) {
  if (!word || /[\u0980-\u09FF]/.test(word)) return word;
  let s = word.toLowerCase();
  const rules = [
    ['ksh', 'ক্ষ'], ['kh', 'খ'], ['gh', 'ঘ'], ['chh', 'ছ'], ['ch', 'চ'],
    ['jh', 'ঝ'], ['th', 'থ'], ['dh', 'ধ'], ['ph', 'ফ'], ['bh', 'ভ'],
    ['sh', 'শ'], ['ng', 'ং'], ['oy', 'য়'], ['ai', 'াই'], ['oi', 'ৈ'],
    ['ou', 'ৌ'], ['au', 'ৌ'], ['ee', 'ী'], ['oo', 'ূ'],
    ['k', 'ক'], ['g', 'গ'], ['c', 'চ'], ['j', 'জ'], ['t', 'ত'],
    ['d', 'দ'], ['n', 'ন'], ['p', 'প'], ['f', 'ফ'], ['b', 'ব'],
    ['v', 'ভ'], ['m', 'ম'], ['y', 'য'], ['r', 'র'], ['l', 'ল'],
    ['s', 'স'], ['h', 'হ'], ['a', 'া'], ['i', 'ি'], ['u', 'ু'],
    ['e', 'ে'], ['o', 'ো']
  ];
  s = s
    .replace(/^aa/, 'আ')
    .replace(/^a/, 'অ')
    .replace(/^i/, 'ই')
    .replace(/^u/, 'উ')
    .replace(/^e/, 'এ')
    .replace(/^o/, 'ও');

  for (const [latin, bn] of rules) {
    s = s.split(latin).join(bn);
  }
  return s;
}

function getBanglaSuggestionsForWord(rawWord) {
  const clean = (rawWord || '').trim().toLowerCase();
  if (!clean || /[\u0980-\u09FF]/.test(clean) || !/[a-z]/.test(clean)) return [];
  const dictMatches = BANGLA_MEDICAL_PHONETIC_MAP[clean] || [];
  const fallbackBn = phoneticSyllableToBangla(clean);
  const combined = Array.from(new Set([...dictMatches, fallbackBn, rawWord]));
  return combined.slice(0, 4);
}

// ==================== BRAND LOGO COMPONENT (FULL-BLEED TRANSPARENT EMBLEM) ====================
function MedCareLogo({ size = 'lg' }) {
  const dim = size === 'lg' ? 'w-12 h-12 sm:w-16 sm:h-16' : 'w-10 h-10';
  return (
    <div
      className={`${dim} rounded-2xl bg-white/95 shadow-md flex items-center justify-center overflow-hidden shrink-0 border border-teal-200/60`}
    >
      <svg
        viewBox="12 12 96 98"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="MedCare Pro Emblem"
      >
        <defs>
          <linearGradient id="mcpNavyTeal" x1="15" y1="20" x2="105" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#003B5C" />
            <stop offset="55%" stopColor="#008B9A" />
            <stop offset="100%" stopColor="#18B6A8" />
          </linearGradient>
          <linearGradient id="mcpCoralAccent" x1="65" y1="18" x2="102" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#18B6A8" />
            <stop offset="55%" stopColor="#E05A47" />
            <stop offset="100%" stopColor="#F28C6F" />
          </linearGradient>
        </defs>
        <path
          d="M24 44C30 26 45 17 60 17C75 17 90 26 96 44"
          stroke="url(#mcpCoralAccent)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M32 54C26 42 36 30 48 34C54 36 58 41 60 44C62 41 66 36 72 34C84 30 94 42 88 54"
          stroke="url(#mcpNavyTeal)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <rect x="53" y="34" width="14" height="36" rx="3" fill="url(#mcpNavyTeal)" />
        <rect x="42" y="45" width="36" height="14" rx="3" fill="url(#mcpNavyTeal)" />
        <path
          d="M60 46C52.5 46 47 51.5 47 58.5C47 67.5 60 80 60 80C60 80 73 67.5 73 58.5C73 51.5 67.5 46 60 46Z"
          fill="#FFFFFF"
          stroke="#E05A47"
          strokeWidth="3.2"
        />
        <circle cx="60" cy="58" r="4.8" fill="#008B9A" />
        <path
          d="M20 56C20 78 36 96 56 102C50 90 40 81 28 74C24 69 21 63 20 56Z"
          fill="url(#mcpNavyTeal)"
        />
        <path
          d="M100 56C100 78 84 96 64 102C70 90 80 81 92 74C96 69 99 63 100 56Z"
          fill="url(#mcpNavyTeal)"
        />
      </svg>
    </div>
  );
}

// ==================== MAIN APPLICATION ====================
export default function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('home');
  const [adultConfirmed, setAdultConfirmed] = useState(true);

  // Q&A Assessment & Deterministic Safety State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [extractedFacts, setExtractedFacts] = useState([]);
  const [activePathway, setActivePathway] = useState(null);
  const [questionStep, setQuestionStep] = useState(0);
  const [urgencyLevel, setUrgencyLevel] = useState('GREY');
  const [redFlagAlert, setRedFlagAlert] = useState(null);
  const [differentialList, setDifferentialList] = useState([]);
  const [selfCareSteps, setSelfCareSteps] = useState([]);
  const [allergyStatus, setAllergyStatus] = useState('unknown');
  const [pregnancyStatus, setPregnancyStatus] = useState('unknown');
  const [otcDecision, setOtcDecision] = useState('WITHHELD');
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [docNoteInput, setDocNoteInput] = useState('');

  // Care Finder (PIN-Code & Multi-Source Registry) State
  const [pinInput, setPinInput] = useState('741235');
  const [activePin, setActivePin] = useState('741235');
  const [resolvedLocality, setResolvedLocality] = useState('Kalyani, Nadia, West Bengal');
  const [coords, setCoords] = useState({ lat: 22.9747, lon: 88.4337 });
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('All Specialties');
  const [pharmacyRadiusKm, setPharmacyRadiusKm] = useState(8);
  const [sortBy, setSortBy] = useState('distance');
  const [cashlessOnly, setCashlessOnly] = useState(false);
  const [tpaSchemeFilter, setTpaSchemeFilter] = useState('all');
  const [facilities, setFacilities] = useState([]);
  const [isSearchingCare, setIsSearchingCare] = useState(false);
  const [careSearchStatus, setCareSearchStatus] = useState('');
  const [lastFetchedTime, setLastFetchedTime] = useState('');

  // Permanent Wellness Module State (Section 6 — Session-Only Opt-In)
  const [selectedAgeGroup, setSelectedAgeGroup] = useState('30-44');
  const [selectedSeason, setSelectedSeason] = useState('monsoon');
  const [habitTrackerOptIn, setHabitTrackerOptIn] = useState(false);
  const [completedHabits, setCompletedHabits] = useState([]);
  const [checkedScreenings, setCheckedScreenings] = useState([]);

  // Step 4: Groq AI & Session-Only API Config State
  const [apiConfigModalOpen, setApiConfigModalOpen] = useState(false);
  const [dataGovApiKey, setDataGovApiKey] = useState('');
  const [abdmSandboxToken, setAbdmSandboxToken] = useState('');
  const [groqWorkerUrl, setGroqWorkerUrl] = useState('https://medcare.clbrsnc.workers.dev');
  const [groqApiKey, setGroqApiKey] = useState('');
  const [groqModel, setGroqModel] = useState('llama-3.3-70b-versatile');
  const [aiEngineMode, setAiEngineMode] = useState('hybrid');
  const [aiStatusBadge, setAiStatusBadge] = useState('Cloudflare Worker + Groq Live');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [summaryConsentChecked, setSummaryConsentChecked] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [outOfScopeTurnCount, setOutOfScopeTurnCount] = useState(0);
  const [assessmentClosed, setAssessmentClosed] = useState(false);

  // Phonetic English-to-Bengali Typing Assistant State
  const [phoneticBnEnabled, setPhoneticBnEnabled] = useState(true);
  const [lastRawEnglishInput, setLastRawEnglishInput] = useState('');

  const activeWordSuggestions = useMemo(() => {
    if (lang !== 'bn' || !phoneticBnEnabled) return [];
    const tokens = chatInput.split(/\s+/);
    const currentToken = tokens[tokens.length - 1] || '';
    return getBanglaSuggestionsForWord(currentToken);
  }, [chatInput, lang, phoneticBnEnabled]);

  function handleSmartSymptomInputChange(newValue) {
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

  function applyBanglaSuggestion(chosenWord) {
    const hasTrailingSpace = chatInput.endsWith(' ');
    const parts = chatInput.trim().split(/\s+/);
    if (parts.length === 0) {
      setChatInput(`${chosenWord} `);
    } else {
      parts[parts.length - 1] = chosenWord;
      setChatInput(`${parts.join(' ')}${hasTrailingSpace ? ' ' : ' '}`);
    }
  }

  const [istTime, setIstTime] = useState(() => getISTTimeContext());
  useEffect(() => {
    const timer = setInterval(() => {
      setIstTime(getISTTimeContext());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const t = TRANSLATIONS[lang];

  const dailyTipIndex = useMemo(() => {
    const dayOfYear = Math.floor(Date.now() / 86400000);
    return dayOfYear % WELLNESS_PILLARS.length;
  }, []);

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
  }

  function sanitizeClinicalAiText(text) {
    if (!text) return '';
    return text
      .replace(/\b(you have|diagnosed with|confirmed diagnosis of)\b/gi, 'possible explanation includes')
      .replace(
        /\b(Crocin|Dolo|Calpol|Pan-D|Pan 40|Augmentin|Azithral|Allegra|Montair|Omez|Gelusil|Digene)\b/gi,
        '[Generic INN Recommended — Check Label]'
      );
  }

  async function queryGroqClinicalAssistant({ userText, history, facts, attachedNotes, language, userTurnCount }) {
    const endpoint = groqWorkerUrl.trim()
      ? `${groqWorkerUrl.trim().replace(/\/$/, '')}/api/v1/ai/assess`
      : groqApiKey.trim()
      ? 'https://api.groq.com/openai/v1/chat/completions'
      : null;

    if (!endpoint || aiEngineMode === 'deterministic') {
      return null;
    }

    const systemPrompt = `You are MedCare Pro (Mindful Medical Mapping), a cautious, empathetic, evidence-grounded adult (18+) clinical triage and healthcare-navigation assistant in India.
UNDERSTANDING USER INPUTS:
- Users may write in English, Bengali script (বাংলা), or Romanized Banglish (e.g., "gash hoyeche" / "গাস হয়েছে" = gas/acidity, "konota nei" = none of these).
- If the user says "none of these" / "konota nei" / "কোনোটা নেই", politely ask them to describe their physical symptom in their own words (where and since when), with isComplete: false.
- Review conversation history and NEVER repeat a question already asked. Ask ONE targeted follow-up question per turn.
- By User Turn 3 (current turn: ${userTurnCount}), set "isComplete": true and summarize next steps.
CRITICAL SAFETY RULES:
1. Never claim a definitive diagnosis ("you have X"). Use "possible explanations".
2. Never prescribe antibiotics, steroids, controlled drugs, or prescription-only medicines.
3. Never use commercial brand names; use generic INN names only (e.g., Paracetamol, Cetirizine, ORS).
4. Respond in ${language === 'bn' ? 'natural Bengali (বাংলা) keeping generic medicine names in Latin script' : 'clear, empathetic English'}.
5. Return ONLY valid JSON with keys:
   "reply": string,
   "explanations": string[],
   "selfCare": string[],
   "recommendedSpecialty": string,
   "urgency": "GREEN" | "YELLOW" | "AMBER",
   "isComplete": boolean`;

    try {
      setIsAiThinking(true);
      const headers = { 'Content-Type': 'application/json' };
      if (!groqWorkerUrl.trim() && groqApiKey.trim()) {
        headers['Authorization'] = `Bearer ${groqApiKey.trim()}`;
      }

      const formattedHistory = (history || [])
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.text)
        .slice(-10)
        .map((m) => ({ role: m.role, content: String(m.text).slice(0, 800) }));

      const body = groqWorkerUrl.trim()
        ? JSON.stringify({
            message: userText,
            history: (history || []).slice(-10),
            facts,
            attachedNotes,
            language,
            userTurnCount,
            model: groqModel
          })
        : JSON.stringify({
            model: groqModel,
            temperature: 0.2,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              ...formattedHistory,
              {
                role: 'user',
                content: `Latest user statement: "${userText}"\nTurn: ${userTurnCount}\nExtracted session facts: ${JSON.stringify(facts)}\nAttached notes: "${attachedNotes || 'None'}"`
              }
            ]
          });

      const res = await fetch(endpoint, { method: 'POST', headers, body });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const parsed = groqWorkerUrl.trim()
        ? data
        : JSON.parse(data?.choices?.[0]?.message?.content || '{}');

      setAiStatusBadge(
        groqWorkerUrl.trim()
          ? `Cloudflare Worker + Groq (${groqModel})`
          : `Groq Live (${groqModel})`
      );

      return {
        reply: sanitizeClinicalAiText(parsed.reply || ''),
        explanations: Array.isArray(parsed.explanations)
          ? parsed.explanations.map(sanitizeClinicalAiText)
          : [],
        selfCare: Array.isArray(parsed.selfCare) ? parsed.selfCare.map(sanitizeClinicalAiText) : [],
        recommendedSpecialty: parsed.recommendedSpecialty || 'General Physician',
        urgency: ['GREEN', 'YELLOW', 'AMBER'].includes(parsed.urgency) ? parsed.urgency : 'YELLOW',
        isComplete: Boolean(parsed.isComplete) || userTurnCount >= 3
      };
    } catch {
      setAiStatusBadge('Deterministic Fallback Active (Groq Offline/Quota)');
      return null;
    } finally {
      setIsAiThinking(false);
    }
  }

  async function handleAssessmentSubmit(rawInput) {
    const text = (rawInput || chatInput).trim();
    if (!text) return;

    const updatedHistory = [...chatMessages, { role: 'user', text }];
    setChatMessages(updatedHistory);
    setChatInput('');

    // Layer A: Deterministic Red-Flag & Under-18 Gate
    const redFlagHit = checkRedFlags(text);
    if (redFlagHit) {
      setUrgencyLevel(redFlagHit.level);
      setRedFlagAlert(redFlagHit);
      setOtcDecision('BLOCKED');
      setAssessmentClosed(true);
      setSpecialtyFilter(redFlagHit.specialty || 'Emergency Medicine');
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
    const isNoneOfThese =
      /\b(none of these|none|konota nei|konotai na|konota na|kichu na|onno kichu|other symptom)\b/i.test(lower) ||
      text.includes('কোনোটা নেই') ||
      text.includes('কোনোটাই না') ||
      text.includes('অন্য সমস্যা');

    const newFacts = [...extractedFacts];
    const addFact = (field, value) => {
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

    if (lower.includes('no allerg') || lower.includes('কোনো অ্যালার্জি নেই')) {
      setAllergyStatus('none');
      addFact('Allergies', 'None reported');
    } else if (lower.includes('allerg') || lower.includes('অ্যালার্জি')) {
      setAllergyStatus('yes');
      addFact('Allergies', text);
    }

    if (lower.includes('pregnan') || lower.includes('breastfeed') || lower.includes('গর্ভবতী')) {
      setPregnancyStatus('yes');
      setOtcDecision('BLOCKED');
      addFact('Pregnancy / Lactation', 'Reported — Clinician review required');
    }

    setExtractedFacts(newFacts);

    const isBengaliScript = /[\u0980-\u09FF]/.test(text);
    const replyLang = isBengaliScript ? 'bn' : lang;
    const meaningfulUserTurns = newFacts.length;

    // Match pathway in background for OTC safety guardrails, but DO NOT lock LLM into rigid scripts
    const combinedContext = `${newFacts.map((f) => f.value).join(' ')} ${text}`.toLowerCase();
    const matched =
      activePathway ||
      CLINICAL_PATHWAYS.find((p) =>
        p.keywords.some((kw) => combinedContext.includes(kw.toLowerCase()))
      ) ||
      null;

    if (matched) {
      setActivePathway(matched);
      setSpecialtyFilter(matched.specialty);
    }

    // Primary Intelligence: Query Groq AI with full conversation history FIRST
    const aiResult = await queryGroqClinicalAssistant({
      userText: text,
      history: chatMessages,
      facts: newFacts,
      attachedNotes: uploadedDocs.map((d) => `${d.name}: ${d.notes}`).join(' | '),
      language: replyLang,
      userTurnCount: Math.max(1, meaningfulUserTurns)
    });

    if (aiResult && aiResult.reply) {
      setUrgencyLevel(aiResult.urgency);
      if (aiResult.recommendedSpecialty) {
        setSpecialtyFilter(aiResult.recommendedSpecialty);
      }
      if (aiResult.explanations.length > 0) {
        setDifferentialList(aiResult.explanations);
      }
      if (aiResult.selfCare.length > 0) {
        setSelfCareSteps(aiResult.selfCare);
      }
      if (allergyStatus === 'none' && pregnancyStatus !== 'yes' && matched?.otcGeneric) {
        setOtcDecision('ALLOW');
      }
      if (aiResult.isComplete && !isNoneOfThese) {
        setAssessmentClosed(true);
      }
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: aiResult.reply,
          badge: aiResult.isComplete
            ? `Assessment Complete • ${aiResult.recommendedSpecialty}`
            : `AI Guided Q&A • ${aiResult.recommendedSpecialty}`,
          offerCareFinder: aiResult.isComplete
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
      const nextStep = questionStep + 1;
      setQuestionStep(nextStep);
      setDifferentialList(replyLang === 'bn' ? matched.differentialsBn : matched.differentialsEn);
      setSelfCareSteps(replyLang === 'bn' ? matched.selfCareBn : matched.selfCareEn);

      if (nextStep <= matched.questionsEn.length) {
        setUrgencyLevel('YELLOW');
        const qText =
          replyLang === 'bn' ? matched.questionsBn[nextStep - 1] : matched.questionsEn[nextStep - 1];
        setChatMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: qText,
            badge: `Step ${nextStep}/${matched.questionsEn.length} • ${matched.specialty}`
          }
        ]);
      } else {
        setUrgencyLevel('GREEN');
        const hasDuplicateMed = uploadedDocs.some((d) =>
          d.notes.toLowerCase().includes((matched.otcGeneric || '').toLowerCase())
        );
        if (hasDuplicateMed) {
          setOtcDecision('BLOCKED');
        } else if (allergyStatus === 'none' && pregnancyStatus !== 'yes' && matched.otcGeneric) {
          setOtcDecision('ALLOW');
        } else {
          setOtcDecision('WITHHELD');
        }
        setAssessmentClosed(true);

        setChatMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              replyLang === 'bn'
                ? `ধন্যবাদ। আপনার তথ্যের ভিত্তিতে প্রাথমিক মূল্যায়ন সম্পন্ন হয়েছে। সম্ভাব্য কারণ, নিরাপদ ঘরোয়া যত্ন এবং ${matched.specialty}-এর পরামর্শ নিচে আপডেট করা হয়েছে।`
                : `Thank you. Based on your answers, I have updated the plausible non-diagnostic explanations, conservative self-care steps, and ${matched.specialty} navigation guidance below.`,
            badge: `Assessment Complete • ${matched.specialty}`
          }
        ]);
      }
    } else {
      const hasPhysicalDescriptor =
        /\b(pain|ache|fever|cough|cold|rash|itch|burn|vomit|nausea|dizzy|swell|bleed|tired|weak|breath|cramp|head|stomach|chest|back|neck|throat|ear|eye|skin|urine|joint|knee|leg|arm|bp|sugar|sleep|anxiety|period|pelvic|gas|poti|paykhana|jor|byatha|betha|batha|kashi|sordi|sardi|bomi|matha|pet|buk|komor|ghar|chokh|kan|prosrab|ব্যথা|জ্বর|কাশি|সর্দি|বমি|মাথা|পেট|বুক|কোমর|ঘাড়|চোখ|কান|ত্বক|প্রস্রাব|দুর্বল|গ্যাস|গাস)\b/i.test(
          combinedContext
        );

      if (!hasPhysicalDescriptor && outOfScopeTurnCount === 0) {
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
        setUrgencyLevel('YELLOW');
        setAssessmentClosed(true);
        setDifferentialList([
          `Based on your responses, your symptoms warrant direct clinical examination by a ${inferredSpec}.`,
          'Remote text Q&A cannot replace physical examination or diagnostic tests.'
        ]);
        setSelfCareSteps([
          'Note down when the symptoms started, triggers, and any current medicines before your visit.',
          'Seek immediate 24×7 care (112) if severe pain, high fever, dizziness, or breathing trouble develops.'
        ]);
        setChatMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              replyLang === 'bn'
                ? `আপনার উত্তরগুলো পর্যালোচনা করে মনে হচ্ছে নিরাপদ মূল্যায়নের জন্য একজন ${inferredSpec}-এর সরাসরি চিকিৎসকীয় তত্ত্বাবধান (Medical Supervision) প্রয়োজন। আপনি কি আপনার পিন কোড অনুযায়ী নিকটস্থ হাসপাতাল ও বিশেষজ্ঞ ডাক্তারের তালিকা দেখতে 'Care Finder' খুলতে চান?`
                : `Based on your answers, this concern warrants direct medical supervision by a ${inferredSpec}. Would you like me to open the Care Finder to show nearby hospitals, clinics, and specialists for your PIN code?`,
            badge: `Medical Supervision Advised • ${inferredSpec}`,
            offerCareFinder: true
          }
        ]);
      }
    }
  }

  function handleDocumentUpload(e) {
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

  // ==================== 8-STEP MULTI-SOURCE CARE FINDER PIPELINE ====================
  async function executeCareSearch(targetPin = pinInput, customPharmacyRadius = pharmacyRadiusKm, overrideCoords = null) {
    const cleanPin = String(targetPin || '').trim();
    if (!overrideCoords && !/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setCareSearchStatus('Please enter a valid 6-digit Indian PIN code (e.g., 741235, 741201, 700016).');
      return;
    }

    setIsSearchingCare(true);
    setCareSearchStatus('Step 1–2: Validating PIN & resolving geographic coordinates...');

    let lat = overrideCoords?.lat ?? coords.lat;
    let lon = overrideCoords?.lon ?? coords.lon;
    let localityLabel = resolvedLocality;

    try {
      if (!overrideCoords) {
        setActivePin(cleanPin);
        const pinRes = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
        const pinData = await pinRes.json();
        const postOffice = pinData?.[0]?.PostOffice?.[0];
        if (postOffice) {
          localityLabel = `${postOffice.Name}, ${postOffice.District}, ${postOffice.State}`;
          setResolvedLocality(localityLabel);
        }

        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/search?postalcode=${cleanPin}&country=India&format=json&limit=1`
        );
        const geoData = await geoRes.json();
        if (geoData?.[0]) {
          lat = parseFloat(geoData[0].lat);
          lon = parseFloat(geoData[0].lon);
          setCoords({ lat, lon });
        }
      }

      setCareSearchStatus(
        `Step 3–5: Querying ABDM HFR, data.gov.in & OpenStreetMap (Pharmacies within ${customPharmacyRadius} km, Hospitals up to 65 km)...`
      );

      const pharmMeters = customPharmacyRadius * 1000;
      const overpassQuery = `
        [out:json][timeout:18];
        (
          node["amenity"="pharmacy"](around:${pharmMeters},${lat},${lon});
          way["amenity"="pharmacy"](around:${pharmMeters},${lat},${lon});
          node["shop"="chemist"](around:${pharmMeters},${lat},${lon});
          node["healthcare"="pharmacy"](around:${pharmMeters},${lat},${lon});
          node["amenity"~"clinic|doctors"](around:15000,${lat},${lon});
          way["amenity"~"clinic|doctors"](around:15000,${lat},${lon});
          node["healthcare"~"clinic|doctor|centre|laboratory"](around:15000,${lat},${lon});
          node["amenity"="hospital"](around:60000,${lat},${lon});
          way["amenity"="hospital"](around:60000,${lat},${lon});
        );
        out center 85;
      `;

      let osmRecords = [];
      try {
        const osmRes = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          body: overpassQuery
        });
        const osmJson = await osmRes.json();
        osmRecords = (osmJson?.elements || [])
          .filter((el) => el.tags?.name)
          .map((el) => {
            const elLat = el.lat ?? el.center?.lat;
            const elLon = el.lon ?? el.center?.lon;
            const tags = el.tags || {};
            const isPharmacy =
              tags.amenity === 'pharmacy' ||
              tags.shop === 'chemist' ||
              tags.healthcare === 'pharmacy';
            const isHospital = tags.amenity === 'hospital';
            const facilityType = isPharmacy
              ? 'Pharmacy'
              : isHospital
              ? 'Hospital'
              : 'Clinic / Doctor';
            const distKm =
              elLat && elLon ? calculateHaversineKm(lat, lon, elLat, elLon) : 999;

            return {
              id: `osm_${el.id}`,
              name: tags.name,
              type: facilityType,
              specialty: isPharmacy
                ? 'Pharmacy & Medicines'
                : inferSpecialtyFromName(tags.name, tags['healthcare:speciality'] || ''),
              locality:
                [tags['addr:street'], tags['addr:suburb'], tags['addr:city'] || localityLabel]
                  .filter(Boolean)
                  .join(', ') || localityLabel,
              lat: elLat,
              lon: elLon,
              distanceKm: distKm,
              source: 'OpenStreetMap Live',
              verified: false,
              hoursStatus: tags.opening_hours === '24/7' ? 'verified' : 'unknown',
              hoursText:
                tags.opening_hours === '24/7'
                  ? 'Open 24×7 (OSM Tagged)'
                  : tags.opening_hours
                  ? `Hours: ${tags.opening_hours}`
                  : '',
              phone: tags.phone || tags['contact:phone'] || '',
              cashlessEmpanelled: false,
              tpaSchemes: []
            };
          });
      } catch {
        // Graceful fallback
      }

      const govHfrRecords = ABDM_HFR_AND_GOV_DATASET.map((item) => ({
        ...item,
        distanceKm: calculateHaversineKm(lat, lon, item.lat, item.lon)
      })).filter((item) => item.distanceKm <= 70);

      const mergedMap = new Map();
      [...govHfrRecords, ...osmRecords].forEach((rec) => {
        const normKey = rec.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18);
        if (!mergedMap.has(normKey)) {
          mergedMap.set(normKey, rec);
        } else {
          const existing = mergedMap.get(normKey);
          if (!existing.phone && rec.phone) existing.phone = rec.phone;
          if (rec.verified && !existing.verified) {
            mergedMap.set(normKey, { ...rec, phone: rec.phone || existing.phone });
          }
        }
      });

      const finalMerged = Array.from(mergedMap.values());
      setFacilities(finalMerged);
      setLastFetchedTime(
        new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit'
        })
      );
      setCareSearchStatus(
        `Resolved ${localityLabel} (${cleanPin}) • ${finalMerged.length} facilities merged across ABDM HFR, data.gov.in & OpenStreetMap.`
      );
    } catch {
      setCareSearchStatus('Unable to reach external PIN service right now; showing reference hospitals.');
    } finally {
      setIsSearchingCare(false);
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

  useEffect(() => {
    executeCareSearch('741235', 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const displayedFacilities = useMemo(() => {
    const filtered = facilities.filter((f) => {
      if (categoryFilter === 'hospital' && f.type !== 'Hospital') return false;
      if (categoryFilter === 'clinic' && f.type !== 'Clinic / Doctor') return false;
      if (categoryFilter === 'pharmacy' && f.type !== 'Pharmacy') return false;

      if (
        specialtyFilter &&
        specialtyFilter !== 'All Specialties' &&
        categoryFilter !== 'pharmacy'
      ) {
        const specLower = specialtyFilter.toLowerCase();
        const fSpecLower = (f.specialty || '').toLowerCase();
        const isMulti = fSpecLower.includes('multi-specialty') || fSpecLower.includes('general physician');
        if (!fSpecLower.includes(specLower) && !isMulti) return false;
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

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'verified') {
        if (a.hoursStatus === 'verified' && b.hoursStatus !== 'verified') return -1;
        if (b.hoursStatus === 'verified' && a.hoursStatus !== 'verified') return 1;
        return a.distanceKm - b.distanceKm;
      }
      if (sortBy === 'cashless') {
        if (a.cashlessEmpanelled && !b.cashlessEmpanelled) return -1;
        if (b.cashlessEmpanelled && !a.cashlessEmpanelled) return 1;
        return a.distanceKm - b.distanceKm;
      }
      return a.distanceKm - b.distanceKm;
    });
  }, [facilities, categoryFilter, specialtyFilter, cashlessOnly, tpaSchemeFilter, sortBy]);

  const dailyFeaturedPillar = WELLNESS_PILLARS[dailyTipIndex];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#162B3D] font-sans flex flex-col">
      {/* ==================== TOP UTILITY STRIP (DEEP NAVY #003B5C) ==================== */}
      <div className="bg-[#003B5C] text-white text-xs py-2 px-4 print:hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <ShieldAlert className="w-4 h-4 text-[#E05A47] shrink-0" />
            <span>{t.emergencyStrip}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-semibold text-teal-100">
              <Cpu className="w-3 h-3 text-[#18B6A8]" />
              {aiStatusBadge}
            </span>
            <span className="hidden md:inline text-teal-200">{t.adultOnlyBadge}</span>
            <button
              onClick={() => setApiConfigModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-teal-100 font-semibold transition"
            >
              <KeyRound className="w-3 h-3" />
              {t.apiConfigBtn}
            </button>
          </div>
        </div>
      </div>

      {/* ==================== MAIN BRAND HEADER (#0A4D68 — COMPACT ON MOBILE) ==================== */}
      <header className="bg-[#0A4D68] text-white shadow-md sticky top-0 z-30 print:hidden">
        <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <MedCareLogo size="lg" />
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Med<span className="text-[#5CE1E6]">Care</span>
                  </span>
                  <span className="text-xs sm:text-base font-extrabold italic text-[#FF8A75]">
                    Pro
                  </span>
                </div>
                <p className="text-[11px] sm:text-sm font-medium text-teal-100 tracking-wide">
                  {t.tagline}
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1.5 lg:hidden">
              <button
                onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#003B5C] hover:bg-[#002B44] text-white text-xs font-bold border border-teal-400/30 transition"
              >
                <Globe className="w-3.5 h-3.5 text-[#5CE1E6]" />
                {lang === 'en' ? 'বাংলা' : 'English'}
              </button>
              <button
                onClick={handleClearSession}
                className="inline-flex items-center gap-1 p-2 rounded-xl bg-white/10 hover:bg-[#E05A47] text-white text-xs font-semibold transition"
                title="Clear all session data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-2 overflow-x-auto pb-0.5 lg:pb-0">
            <nav className="flex items-center gap-1 flex-nowrap">
              {[
                { id: 'home', label: t.tabs.home },
                { id: 'common', label: t.tabs.common },
                { id: 'assessment', label: t.tabs.assessment },
                { id: 'careFinder', label: t.tabs.careFinder },
                { id: 'wellness', label: t.tabs.wellness },
                { id: 'summary', label: t.tabs.summary }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                    activeTab === tab.id
                      ? 'bg-white text-[#003B5C] shadow-xs'
                      : 'text-teal-50 hover:bg-white/15'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-2 ml-2">
              <div className="h-5 w-px bg-white/20" />
              <button
                onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#003B5C] hover:bg-[#002B44] text-white text-xs font-bold border border-teal-400/30 transition"
                title="Switch English / Bengali"
              >
                <Globe className="w-3.5 h-3.5 text-[#5CE1E6]" />
                {lang === 'en' ? 'বাংলা' : 'English'}
              </button>

              <button
                onClick={handleClearSession}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/10 hover:bg-[#E05A47] text-white text-xs font-semibold transition"
                title="Clear all session data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.clearSession}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT AREA ==================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:py-8">
        {/* ==================== TAB 1: HOME & TRIAGE ==================== */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-300/80 shadow-xs">
              <div className="max-w-3xl space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-[#003B5C] text-xs font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#008B9A]" />
                  {t.heroBadge}
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#003B5C] leading-tight">
                  {t.heroTitle}
                </h1>

                <p className="text-sm sm:text-base text-[#3B556E] leading-relaxed">
                  {t.heroSubtitle}
                </p>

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
                            অ ইংরেজি → বাংলা টাইপিং: {phoneticBnEnabled ? 'চালু (ON)' : 'বন্ধ (OFF)'}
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
                      className={`p-4 rounded-2xl border text-left transition shadow-xs hover:shadow-md flex flex-col justify-between gap-2 ${
                        item.id === 'red_flag_demo'
                          ? 'bg-rose-50/85 border-rose-300 hover:border-[#E05A47]'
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
                <h3 className="font-extrabold text-base text-[#003B5C]">
                  Deterministic Safety First
                </h3>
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
                  Enter any 6-digit Indian PIN code to locate nearby pharmacies (within 8–25 km) and multi-specialty hospitals (up to 65 km) across ABDM HFR, data.gov.in & OpenStreetMap.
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
        )}

        {/* ==================== TAB 2: COMMON SYMPTOMS (20 PATHWAYS) ==================== */}
        {activeTab === 'common' && (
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
                      <span className="text-[11px] font-semibold text-[#3B556E]">
                        {pw.specialty}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-[#003B5C]">
                      {lang === 'bn' ? pw.symptomBn : pw.symptomEn}
                    </h3>
                    <p className="text-xs text-[#3B556E] line-clamp-2">
                      {(lang === 'bn' ? pw.differentialsBn : pw.differentialsEn)[0]}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/90 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-600 truncate">
                      {pw.sourceCitation}
                    </span>
                    <button
                      onClick={() => {
                        setActivePathway(pw);
                        setQuestionStep(0);
                        setActiveTab('assessment');
                        handleAssessmentSubmit(lang === 'bn' ? pw.symptomBn : pw.symptomEn);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold shrink-0 shadow-2xs"
                    >
                      {lang === 'bn' ? 'মূল্যায়ন শুরু' : 'Start Q&A'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: Q&A ASSESSMENT WORKSPACE ==================== */}
        {activeTab === 'assessment' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-300/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-[#008B9A]" />
                  <h2 className="font-extrabold text-base text-[#003B5C]">
                    {lang === 'bn' ? 'অভিযোজিত লক্ষণ প্রশ্নোত্তর' : 'Adaptive Symptom Assessment'}
                  </h2>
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
                      className={`flex flex-col ${
                        msg.role === 'user' ? 'items-end' : 'items-start'
                      }`}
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
                    <span>{lang === 'bn' ? 'প্রশ্নোত্তর বিশ্লেষণ করা হচ্ছে...' : 'Analyzing clinical context...'}</span>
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
                            অ ফোনেটিক বাংলা: {phoneticBnEnabled ? 'চালু' : 'বন্ধ'}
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
            <div className="space-y-4">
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
        )}

        {/* ==================== TAB 4: CARE FINDER (PIN-CODE & MULTI-SOURCE REGISTRY) ==================== */}
        {activeTab === 'careFinder' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-300/80 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#003B5C] flex items-center gap-2">
                    <MapPin className="w-6 h-6 text-[#008B9A]" />
                    PIN-Code & Time-Aware Care Finder
                  </h2>
                  <p className="text-xs text-[#3B556E] mt-0.5">
                    Pharmacies searched locally (8–25 km) • Hospitals & multi-specialty centres up to 65 km
                  </p>
                </div>

                <div className="px-3.5 py-2 rounded-xl bg-[#F4F9FB] border border-slate-300/80 text-xs">
                  <div className="font-extrabold text-[#003B5C] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#008B9A]" />
                    IST: {istTime.formatted}
                  </div>
                  <div className="text-[11px] text-[#3B556E]">{istTime.windowLabel}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit Indian PIN"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-[#008B9A] focus:outline-none text-sm font-bold"
                  />
                </div>
                <button
                  onClick={() => executeCareSearch(pinInput, pharmacyRadiusKm)}
                  disabled={isSearchingCare}
                  className="px-5 py-2.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white font-bold text-xs sm:text-sm"
                >
                  {isSearchingCare ? 'Searching...' : 'Search PIN'}
                </button>
                <button
                  onClick={handleUseGps}
                  className="px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#003B5C] border border-teal-200 font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#008B9A]" />
                  Use Device GPS
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500">Quick PINs:</span>
                  {['741235', '741201', '700120', '700016'].map((pinCode) => (
                    <button
                      key={pinCode}
                      onClick={() => {
                        setPinInput(pinCode);
                        executeCareSearch(pinCode, pharmacyRadiusKm);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                        activePin === pinCode
                          ? 'bg-[#003B5C] text-white border-[#003B5C]'
                          : 'bg-slate-50 text-[#3B556E] border-slate-200 hover:border-teal-300'
                      }`}
                    >
                      {pinCode}
                    </button>
                  ))}
                </div>

                {careSearchStatus && (
                  <span className="text-[11px] font-semibold text-[#008B9A]">
                    {careSearchStatus} {lastFetchedTime ? `• Updated ${lastFetchedTime} IST` : ''}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-3 border-t border-slate-200">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#162B3D]"
                >
                  <option value="all">All Facility Types</option>
                  <option value="hospital">Hospitals (up to 65 km)</option>
                  <option value="clinic">Clinics & Doctors (15 km)</option>
                  <option value="pharmacy">Pharmacies ({pharmacyRadiusKm} km)</option>
                </select>

                <select
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#162B3D]"
                >
                  <option value="All Specialties">All Specialties</option>
                  <option value="General Physician">General Physician</option>
                  <option value="Cardiologist">Cardiologist</option>
                  <option value="Pulmonologist">Pulmonologist</option>
                  <option value="Gastroenterologist">Gastroenterologist</option>
                  <option value="Neurologist">Neurologist</option>
                  <option value="Orthopedist">Orthopedist</option>
                  <option value="ENT Specialist">ENT Specialist</option>
                  <option value="Ophthalmologist">Ophthalmologist</option>
                  <option value="Dermatologist">Dermatologist</option>
                  <option value="Gynecologist">Gynecologist & Obstetrician</option>
                </select>

                <select
                  value={pharmacyRadiusKm}
                  onChange={(e) => {
                    const r = Number(e.target.value);
                    setPharmacyRadiusKm(r);
                    executeCareSearch(activePin, r);
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#162B3D]"
                >
                  <option value={8}>Pharmacy Radius: 8 km</option>
                  <option value={10}>Pharmacy Radius: 10 km</option>
                  <option value={15}>Pharmacy Radius: 15 km</option>
                  <option value={25}>Pharmacy Radius: 25 km</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#162B3D]"
                >
                  <option value="distance">Sort: Nearest Distance First</option>
                  <option value="name">Sort: Name (A–Z)</option>
                  <option value="verified">Sort: Verified Hours First</option>
                  <option value="cashless">Sort: Cashless TPA First</option>
                </select>

                <div className="flex items-center gap-2">
                  <select
                    value={tpaSchemeFilter}
                    onChange={(e) => setTpaSchemeFilter(e.target.value)}
                    className="flex-1 px-2.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#162B3D]"
                  >
                    <option value="all">All Insurance / Schemes</option>
                    <option value="PM-JAY">PM-JAY (Ayushman)</option>
                    <option value="Swasthya Sathi">Swasthya Sathi</option>
                    <option value="CGHS">CGHS</option>
                    <option value="ROHINI">IIB ROHINI TPA</option>
                  </select>
                  <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#003B5C] cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={cashlessOnly}
                      onChange={(e) => setCashlessOnly(e.target.checked)}
                      className="accent-[#003B5C]"
                    />
                    Cashless
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                {displayedFacilities.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-slate-300/80 text-center space-y-2">
                    <p className="text-sm font-bold text-[#003B5C]">
                      No facilities matched the current filter combination.
                    </p>
                    <p className="text-xs text-[#3B556E]">
                      Try selecting “All Specialties”, increasing the pharmacy radius, or opening live Google Maps results on the right.
                    </p>
                  </div>
                ) : (
                  displayedFacilities.map((fac) => (
                    <div
                      key={fac.id}
                      className="bg-white p-5 rounded-2xl border border-slate-300/90 hover:border-[#008B9A] transition shadow-2xs space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-[#003B5C] text-[11px] font-extrabold">
                              {fac.type}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#3B556E] text-[11px] font-semibold">
                              {fac.source}
                            </span>
                            {fac.verified && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold">
                                Verified Registry
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-extrabold text-[#003B5C]">{fac.name}</h3>
                          <p className="text-xs text-[#3B556E]">{fac.locality}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="px-3 py-1 rounded-xl bg-[#003B5C] text-white text-xs font-extrabold">
                            ~{fac.distanceKm} km
                          </span>
                          <div className="text-[11px] font-semibold text-[#008B9A] mt-1">
                            {fac.specialty}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          {fac.hoursText && (
                            <span className="text-emerald-800 font-semibold">{fac.hoursText}</span>
                          )}
                          {fac.phone && (
                            <a
                              href={`tel:${fac.phone}`}
                              className="text-[#003B5C] font-bold hover:underline inline-flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3" /> {fac.phone}
                            </a>
                          )}
                          {fac.tpaSchemes?.length > 0 && (
                            <span className="text-[11px] text-slate-600">
                              Schemes: {fac.tpaSchemes.join(', ')}
                            </span>
                          )}
                        </div>

                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            `${fac.name} ${fac.locality}`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#003B5C] font-bold text-xs inline-flex items-center gap-1"
                        >
                          Google Maps Directions <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-300/80 space-y-3 shadow-2xs sticky top-24">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#003B5C]">
                    Live Map View — PIN {activePin}
                  </h3>
                  <a
                    href={`https://www.google.com/maps/search/${encodeURIComponent(
                      `${categoryFilter === 'pharmacy' ? 'pharmacy' : 'hospital clinic'} near ${activePin}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-[#008B9A] hover:underline inline-flex items-center gap-1"
                  >
                    Open Full Map <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="w-full h-80 rounded-xl overflow-hidden border border-slate-200">
                  <iframe
                    title="MedCare Pro Care Finder Map"
                    width="100%"
                    height="100%"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(
                      `${categoryFilter === 'pharmacy' ? 'pharmacy' : 'hospital'} near ${activePin} India`
                    )}&z=13&output=embed`}
                  />
                </div>
                <p className="text-[11px] text-[#3B556E]">
                  Straight-line distances calculated from resolved PIN centroid ({coords.lat.toFixed(4)}, {coords.lon.toFixed(4)}). Always verify emergency bed or medicine availability by phone before travel.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: PERMANENT WELLNESS MODULE (SECTION 6) ==================== */}
        {activeTab === 'wellness' && (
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
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#008B9A]">
                      {lang === 'bn' ? dailyFeaturedPillar.subtitleBn : dailyFeaturedPillar.subtitleEn}
                    </span>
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
                            <span className={isDone ? 'line-through text-slate-500' : ''}>
                              {itemText}
                            </span>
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
        )}

        {/* ==================== TAB 6: SUMMARY & POLICY ==================== */}
        {activeTab === 'summary' && (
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
                    Generated on {istTime.formatted} IST • PIN Context: {activePin} ({resolvedLocality}) • Zero Server Persistence
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 print:hidden">
                  <button
                    onClick={() => {
                      const plainSummary = [
                        `MEDCARE PRO — PATIENT CONSULTATION SUMMARY`,
                        `Generated: ${istTime.formatted} IST | Locality/PIN: ${resolvedLocality} (${activePin})`,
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
                        ...(selfCareSteps.length > 0
                          ? selfCareSteps.map((s) => `- ${s}`)
                          : ['- None yet']),
                        `\nDISCLAIMER: Informational summary generated from patient-reported inputs. Not a confirmed medical diagnosis.`
                      ].join('\n');
                      navigator.clipboard?.writeText(plainSummary);
                      setSummaryCopied(true);
                      setTimeout(() => setSummaryCopied(false), 2500);
                    }}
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
                        <li
                          key={i}
                          className="flex justify-between gap-2 border-b border-slate-200/70 pb-1"
                        >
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

      {/* ==================== API & GROQ WORKER CONFIG MODAL (SESSION-ONLY BYOK) ==================== */}
      {apiConfigModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#008B9A]" />
                <h3 className="font-extrabold text-base text-[#003B5C]">
                  AI & Registry Connector Settings (Session-Only)
                </h3>
              </div>
              <button
                onClick={() => setApiConfigModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#3B556E] leading-relaxed">
              MedCare Pro runs completely free out-of-the-box using its deterministic 20-pathway clinical engine + OpenStreetMap/HFR. Optionally connect your <strong>Cloudflare Worker Proxy</strong> or a free <strong>Groq API Key</strong> (held in browser RAM only—never saved to disk) for live AI follow-up reasoning.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#003B5C] mb-1">
                  Reasoning Engine Mode
                </label>
                <select
                  value={aiEngineMode}
                  onChange={(e) => setAiEngineMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#162B3D]"
                >
                  <option value="hybrid">Hybrid (Groq AI when configured + Deterministic Fallback)</option>
                  <option value="deterministic">Deterministic 20-Pathway Engine Only (0 API Calls)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#003B5C] mb-1">
                  Cloudflare Worker Proxy URL (Recommended for Production)
                </label>
                <input
                  type="url"
                  value={groqWorkerUrl}
                  onChange={(e) => setGroqWorkerUrl(e.target.value)}
                  placeholder="https://medcare.clbrsnc.workers.dev"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#162B3D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#003B5C] mb-1">
                    Or Direct Groq API Key (BYOK Testing)
                  </label>
                  <input
                    type="password"
                    value={groqApiKey}
                    onChange={(e) => setGroqApiKey(e.target.value)}
                    placeholder="gsk_..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#162B3D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#003B5C] mb-1">
                    Groq Free-Tier Model
                  </label>
                  <select
                    value={groqModel}
                    onChange={(e) => setGroqModel(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#162B3D]"
                  >
                    <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile</option>
                    <option value="openai/gpt-oss-20b">openai/gpt-oss-20b (Fast)</option>
                    <option value="qwen/qwen3-32b">qwen/qwen3-32b</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-[#003B5C] mb-1">
                    Optional data.gov.in API Key
                  </label>
                  <input
                    type="password"
                    value={dataGovApiKey}
                    onChange={(e) => setDataGovApiKey(e.target.value)}
                    placeholder="Optional OGD key"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#162B3D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#003B5C] mb-1">
                    Optional ABDM HFR Sandbox Token
                  </label>
                  <input
                    type="password"
                    value={abdmSandboxToken}
                    onChange={(e) => setAbdmSandboxToken(e.target.value)}
                    placeholder="Optional HFR token"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-[#162B3D]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  setAiStatusBadge(
                    groqWorkerUrl.trim()
                      ? `Cloudflare Worker Ready (${groqModel})`
                      : groqApiKey.trim()
                      ? `Groq BYOK Ready (${groqModel})`
                      : 'Hybrid Ready (Deterministic + Groq)'
                  );
                  setApiConfigModalOpen(false);
                }}
                className="px-5 py-2 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white font-bold text-xs"
              >
                Save to Session Memory
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}