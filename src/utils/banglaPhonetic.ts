// ==================== CLIENT-SIDE PHONETIC BANGLA TRANSLITERATION ENGINE ====================
export const BANGLA_MEDICAL_PHONETIC_MAP: Record<string, string[]> = {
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
  nei: ['নেই', 'নাই'],
  nai: ['নাই', 'নেই'],
  kichu: ['কিছু'],
  kono: ['কোনো'],
  konota: ['কোনোটা'],
  ar: ['আর'],
  aar: ['আর'],
  ha: ['হ্যাঁ'],
  hyan: ['হ্যাঁ'],
  karun: ['করুন'],
  korun: ['করুন'],
  koren: ['করেন'],
  bolun: ['বলুন'],
  shuru: ['শুরু'],
  amar: ['আমার'],
  ache: ['আছে'],
  achhe: ['আছে'],
  hochhe: ['হচ্ছে'],
  hoche: ['হচ্ছে'],
  hoyeche: ['হয়েছে'],
  hoyechhe: ['হয়েছে'],
  dhoreche: ['ধরেছে'],
  dhorechhe: ['ধরেছে'],
  din: ['দিন'],
  dhore: ['ধরে'],
  dupur: ['দুপুর'],
  sokal: ['সকাল'],
  shokal: ['সকাল'],
  bikel: ['বিকেল'],
  rat: ['রাত'],
  raat: ['রাত'],
  halka: ['হালকা'],
  tibro: ['তীব্র'],
  allergy: ['অ্যালার্জি'],
  oshudh: ['ওষুধ'],
  oshud: ['ওষুধ'],
  daktar: ['ডাক্তার'],
  kheyechi: ['খেয়েছি'],
  khaini: ['খাইনি'],
  durbol: ['দুর্বল', 'দুর্বলতা'],
  durbolota: ['দুর্বলতা'],
  chokh: ['চোখ', 'চোখে'],
  kan: ['কান', 'কানে'],
  hath: ['হাত', 'হাতে'],
  pa: ['পা', 'পায়ে'],
  hantu: ['হাঁটু', 'হাঁটুতে'],
  thik: ['ঠিক'],
  valo: ['ভালো'],
  bhalo: ['ভালো'],
  kharap: ['খারাপ'],
  onek: ['অনেক'],
  ektu: ['একটু'],
  ekhon: ['এখন'],
  ekhoni: ['এখনই'],
  kintu: ['কিন্তু'],
  ebong: ['এবং']
};

export function phoneticSyllableToBangla(word: string): string {
  if (!word || /[\u0980-\u09FF]/.test(word)) return word;
  let s = word.toLowerCase();
  const rules = [
    ['ksh', 'ক্ষ'], ['kh', 'খ'], ['gh', 'ঘ'], ['chh', 'ছ'], ['ch', 'চ'],
    ['jh', 'ঝ'], ['th', 'থ'], ['dh', 'ধ'], ['ph', 'ফ'], ['bh', 'ভ'],
    ['sh', 'শ'], ['ng', 'ং'], ['oy', 'য়'], ['ei', 'েই'], ['ai', 'াই'], ['oi', 'ৈ'],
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

export function getBanglaSuggestionsForWord(rawWord: string): string[] {
  const clean = (rawWord || '').trim().toLowerCase();
  if (!clean || /[\u0980-\u09FF]/.test(clean) || !/[a-z]/.test(clean)) return [];
  const dictMatches = BANGLA_MEDICAL_PHONETIC_MAP[clean] || [];
  const fallbackBn = phoneticSyllableToBangla(clean);
  const combined = Array.from(new Set([...dictMatches, fallbackBn, rawWord]));
  return combined.slice(0, 4);
}

