
import type { ClinicalPathway, RedFlagAlert } from "../types/medcare";

export const CLINICAL_PATHWAYS: ClinicalPathway[] = [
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
export function checkRedFlags(text: string): RedFlagAlert | null {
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


// Fixed Unicode-aware physical symptom & health-intent matcher (JS \b fails on Bengali characters)
export function hasPhysicalSymptomDescriptor(text: string): boolean {
  const asciiRx =
    /\b(pain|ache|fever|cough|cold|flu|rash|itch|burn|vomit|nausea|dizzy|vertigo|swell|bleed|tired|weak|fatigue|breath|wheeze|asthma|cramp|spasm|numb|tingl|head|headache|migraine|stomach|abdomen|belly|chest|back|neck|throat|ear|eye|skin|urine|urinary|kidney|liver|heart|lung|joint|knee|leg|arm|hand|foot|ankle|shoulder|tooth|teeth|gum|dental|mouth|ulcer|bp|blood pressure|sugar|diabetes|thyroid|cholesterol|sleep|insomnia|stress|anxiety|depress|period|menstru|pelvic|pregnan|allerg|acid|acidity|gas|gastric|bloat|indigestion|diarrh|constipat|poti|paykhana|loose motion|stool|infection|wound|cut|injury|fracture|sprain|hair fall|dandruff|acne|pimple|symptom|health|medical|medicine|tablet|capsule|syrup|doctor|hospital|clinic|pharmacy|otc|dose|dosage|jor|jwar|jwor|byatha|betha|batha|kashi|khasi|sordi|sardi|bomi|matha|dhoreche|dhorechhe|pet|pete|buk|buke|komor|ghar|chokh|kan|prosrab|chulkani|ombol|ombul|jala|oshudh|oshud|daktar|shorir|durbol|shash|koshto)\b/i;
  const bengaliRx =
    /(ব্যথা|ব্যাথা|জ্বর|কাশি|সর্দি|বমি|মাথা|পেট|বুক|কোমর|ঘাড়|চোখ|কান|ত্বক|প্রস্রাব|দুর্বল|গ্যাস|গাস|চুলকানি|অম্বল|জ্বালা|অ্যাসিডিটি|গ্যাস্ট্রিক|ডায়রিয়া|পায়খানা|কোষ্ঠকাঠিন্য|শ্বাসকষ্ট|শ্বাস|ফোলা|রক্ত|ক্ষত|আঘাত|দাঁত|মাড়ি|হাঁটু|হাত|পা|গলা|শরীর|অসুস্থ|রোগ|উপসর্গ|লক্ষণ|স্বাস্থ্য|অ্যালার্জি|ওষুধ|ডাক্তার|হাসপাতাল|প্রেসার|সুগার|ডায়াবেটিস|থাইরয়েড|ঘুম|মাইগ্রেন|অবসাদ|ক্লান্ত|ধরেছে|ধোরেচে|ঘোরা|গর্ভবতী|র‍্যাশ)/;
  return asciiRx.test(text) || bengaliRx.test(text);
}

// Extract individual generic ingredient keywords for safer duplicate-Rx checking
export function extractOtcIngredientTokens(otcGeneric: string | null | undefined): string[] {
  if (!otcGeneric) return [];
  const stopWords = new Set(["or", "and", "dry", "wet", "cough", "gel", "drops", "lotion", "topical", "lubricating", "eye", "nasal", "saline", "oral", "salts", "husk", "fiber", "antacid"]);
  const parts = otcGeneric
    .toLowerCase()
    .split(/[\/+(),\-]+|\bor\b/g)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
  const words = otcGeneric
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));
  return Array.from(new Set([...parts, ...words]));
}
