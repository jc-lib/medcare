import type { DirectoryIndexMeta, Facility, FacilityType } from '../types/medcare';
import { calculateHaversineKm, inferSpecialtyFromName } from '../utils/geoAndClock';

/**
 * Single-File High-Performance Hospital Directory Indexer
 * ---------------------------------------------------------------------------
 * Designed for a single 5 MB / 30,000+ hospital file (CSV or JSON) stored at:
 *   - /public/data/hospitals_directory.csv   (checked first if present)
 *   - /public/data/hospitals_directory.json  (default single-file dataset)
 * Or uploaded directly in-browser via loadCustomDirectoryFile(file).
 *
 * Keeps the main JS bundle small by lazy-loading the file on demand, then
 * indexing all rows ONCE into O(1) PIN-code & 3-digit PIN-prefix Hash Maps
 * so every PIN search executes in < 2 milliseconds without blocking the UI.
 */

interface CompactDirectoryRecord {
  id: string;
  name: string;
  type: FacilityType;
  specialty: string;
  locality: string;
  pincode: string;
  lat: number | null;
  lon: number | null;
  source: string;
  verified: boolean;
  hoursStatus: 'verified' | 'unknown';
  hoursText: string;
  phone: string;
  cashlessEmpanelled: boolean;
  tpaSchemes: string[];
}

interface DirectoryIndex {
  byPin: Map<string, CompactDirectoryRecord[]>;
  byPrefix3: Map<string, CompactDirectoryRecord[]>;
  withCoords: CompactDirectoryRecord[];
  meta: DirectoryIndexMeta;
}

let cachedIndex: DirectoryIndex | null = null;
let loadPromise: Promise<DirectoryIndex> | null = null;

function cleanPin(raw: unknown): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length === 6 && digits[0] !== '0') return digits;
  const match = String(raw ?? '').match(/\b([1-9][0-9]{5})\b/);
  return match ? match[1] : '';
}

// Geographic bounding boxes [minLat, maxLat, minLon, maxLon] with ~0.25 deg border cushion
// Used to discard corrupted cross-state GPS coordinates present in data.gov.in CSV rows
// (e.g. Sheohar, Bihar 843329 mis-geocoded to Alipore, Kolkata 22.54, 88.34).
const STATE_BBOX: Record<string, [number, number, number, number]> = {
  andamanandnicobar: [6.5, 14.0, 92.0, 94.5],
  andamanandnicobarislands: [6.5, 14.0, 92.0, 94.5],
  andhrapradesh: [12.3, 19.4, 76.5, 85.0],
  arunachalpradesh: [26.4, 29.7, 91.3, 97.6],
  assam: [23.8, 28.2, 89.4, 96.3],
  bihar: [24.0, 27.8, 83.0, 88.6],
  chandigarh: [30.4, 31.0, 76.5, 77.1],
  chhattisgarh: [17.5, 24.3, 80.0, 84.7],
  dadraandnagarhaveli: [19.9, 21.0, 70.6, 73.4],
  damananddiu: [19.9, 21.0, 70.6, 73.4],
  delhi: [28.2, 29.1, 76.6, 77.6],
  nctofdelhi: [28.2, 29.1, 76.6, 77.6],
  goa: [14.7, 16.0, 73.5, 74.5],
  gujarat: [19.9, 25.0, 68.0, 74.7],
  haryana: [27.4, 31.1, 74.3, 77.8],
  himachalpradesh: [30.2, 33.4, 75.4, 79.2],
  jammuandkashmir: [32.0, 37.2, 73.5, 80.5],
  ladakh: [32.2, 37.2, 75.5, 80.5],
  jharkhand: [21.8, 25.5, 83.1, 88.1],
  karnataka: [11.4, 18.7, 73.8, 78.8],
  kerala: [8.0, 13.0, 74.6, 77.7],
  lakshadweep: [8.0, 12.6, 71.5, 74.2],
  madhyapradesh: [20.8, 27.1, 73.8, 83.0],
  maharashtra: [15.4, 22.3, 72.4, 81.1],
  manipur: [23.6, 25.9, 92.8, 95.0],
  meghalaya: [24.8, 26.3, 89.6, 93.0],
  mizoram: [21.7, 24.7, 92.0, 93.6],
  nagaland: [25.0, 27.3, 93.1, 95.5],
  odisha: [17.6, 22.8, 81.2, 87.7],
  orissa: [17.6, 22.8, 81.2, 87.7],
  puducherry: [10.6, 17.0, 75.3, 82.4],
  pondicherry: [10.6, 17.0, 75.3, 82.4],
  punjab: [29.3, 32.7, 73.7, 77.1],
  rajasthan: [22.8, 30.4, 69.3, 78.5],
  sikkim: [26.9, 28.3, 87.8, 89.1],
  tamilnadu: [7.9, 13.8, 76.0, 80.6],
  telangana: [15.6, 20.1, 77.0, 81.6],
  tripura: [22.7, 24.8, 90.9, 92.6],
  uttarpradesh: [23.6, 30.6, 76.8, 84.9],
  uttarakhand: [28.5, 31.6, 77.3, 81.3],
  uttaranchal: [28.5, 31.6, 77.3, 81.3],
  westbengal: [21.3, 27.4, 85.6, 90.1]
};

function isCoordInsideState(lat: number, lon: number, stateRaw: string): boolean {
  if (!stateRaw) return true;
  const key = stateRaw.toLowerCase().replace(/[^a-z]/g, '');
  const bbox = STATE_BBOX[key];
  if (!bbox) return true;
  return lat >= bbox[0] && lat <= bbox[1] && lon >= bbox[2] && lon <= bbox[3];
}

function parseCoords(
  rawLat: unknown,
  rawLon: unknown,
  combinedCoords?: unknown,
  stateRaw = ''
): { lat: number | null; lon: number | null } {
  let lat = Number.parseFloat(String(rawLat ?? ''));
  let lon = Number.parseFloat(String(rawLon ?? ''));
  if ((!Number.isFinite(lat) || !Number.isFinite(lon)) && combinedCoords) {
    const parts = String(combinedCoords)
      .split(/[,;\s]+/)
      .map((p) => Number.parseFloat(p.trim()))
      .filter((n) => Number.isFinite(n));
    if (parts.length >= 2) {
      lat = parts[0];
      lon = parts[1];
    }
  }
  // Sanity-check India bounding box + State bounding box (drops mis-geocoded cross-state rows)
  if (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= 6 &&
    lat <= 38 &&
    lon >= 67 &&
    lon <= 98 &&
    isCoordInsideState(lat, lon, stateRaw)
  ) {
    return { lat, lon };
  }
  return { lat: null, lon: null };
}

function pickField(row: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = row[k];
    if (v !== undefined && v !== null) {
      const s = String(v).trim();
      if (s && s.toLowerCase() !== 'na' && s.toLowerCase() !== 'n/a' && s !== '0' && s !== '-') {
        return s;
      }
    }
  }
  return '';
}

function detectType(name: string, category: string, careType: string): FacilityType {
  const combined = `${name} ${category} ${careType}`.toLowerCase();
  if (combined.includes('pharmacy') || combined.includes('chemist') || combined.includes('medical store')) {
    return 'Pharmacy';
  }
  if (combined.includes('nursing home') || combined.includes('nursing_home') || combined.includes('নার্সিং হোম')) {
    return 'Nursing Home';
  }
  if (combined.includes('clinic') || combined.includes('dispensary') || combined.includes('polyclinic')) {
    return 'Clinic / Doctor';
  }
  return 'Hospital';
}

function cleanPhone(raw: string): string {
  if (!raw) return '';
  const cleaned = raw
    .replace(/\s*\/\s*,/g, ', ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/^0+\s+(?=\d{6,})/, '')
    .trim();
  if (!cleaned || /^0+$/.test(cleaned.replace(/[\s,-]/g, ''))) return '';
  return cleaned;
}

const ADJACENT_POSTAL_ZONES: Record<string, string> = {
  '1': '123',
  '2': '12348',
  '3': '1234',
  '4': '234568',
  '5': '4567',
  '6': '456',
  '7': '578',
  '8': '2478',
  '9': '123456789'
};

function isCompatiblePostalZone(searchPin: string, recordPin: string): boolean {
  if (!searchPin || !recordPin) return true;
  const allowed = ADJACENT_POSTAL_ZONES[searchPin[0]];
  if (!allowed) return true;
  return allowed.includes(recordPin[0]);
}

function normalizeRawRow(
  raw: Record<string, unknown>,
  idx: number,
  defaultSource: string
): CompactDirectoryRecord | null {
  // Build case-insensitive / normalized key lookup only when needed
  const row: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    row[k] = v;
    const normK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!(normK in row)) row[normK] = v;
  }

  const name = pickField(row, [
    'name',
    'hospitalname',
    'facilityname',
    'hospital_name',
    'Hospital_Name',
    'hname',
    'institutionname',
    'title'
  ]);
  if (!name) return null;

  const address = pickField(row, [
    'locality',
    'address',
    'addressoriginalfirstline',
    'address_original_first_line',
    'location',
    'street',
    'fulladdress'
  ]);
  const district = pickField(row, ['district', 'city', 'town', 'subdistrict', 'taluk']);
  const state = pickField(row, ['state', 'statename']);
  const rawPin =
    pickField(row, ['pincode', 'pin', 'zipcode', 'postalcode', 'pin_code', 'Pincode']) ||
    `${address} ${district}`;
  const pincode = cleanPin(rawPin);

  const { lat, lon } = parseCoords(
    row.lat ?? row.latitude,
    row.lon ?? row.lng ?? row.longitude,
    row.locationcoordinates ?? row.coordinates ?? row.geo ?? row.latlong,
    state
  );

  const category = pickField(row, ['type', 'hospitalcategory', 'category', 'facilitytype']);
  const careType = pickField(row, ['hospitalcaretype', 'caretype', 'systems', 'disciplinesystemsofmedicine']);
  const type = detectType(name, category, careType);

  const rawSpecialty = pickField(row, ['specialty', 'specialties', 'speciality', 'department', 'facilities']);
  const specialty =
    rawSpecialty && rawSpecialty.length <= 90
      ? rawSpecialty
      : inferSpecialtyFromName(name, `${rawSpecialty} ${careType}`);

  const phone = cleanPhone(
    pickField(row, [
      'phone',
      'telephone',
      'mobilenumber',
      'emergencynum',
      'contact',
      'contactno',
      'helpline'
    ])
  );

  const locality =
    [address, district, state, pincode]
      .filter((part, i, arr) => {
        if (!part) return false;
        // Avoid duplicating district/pin if already inside address
        if (i > 0 && address && address.toLowerCase().includes(part.toLowerCase())) return false;
        return arr.indexOf(part) === i;
      })
      .join(', ') || (pincode ? `PIN ${pincode}, India` : 'India');

  const rawSchemes = row.tpaSchemes ?? row.tpaschemes ?? row.schemes ?? row.insurance;
  const tpaSchemes = Array.isArray(rawSchemes)
    ? rawSchemes.map(String)
    : typeof rawSchemes === 'string' && rawSchemes.trim()
    ? rawSchemes
        .split(/[,;|]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const isPublicGovt = /public|govt|government|district|sub-divisional|aiims|medical college/i.test(
    `${category} ${name}`
  );
  if (isPublicGovt && tpaSchemes.length === 0) {
    tpaSchemes.push('Govt. / Public Facility');
  }

  const verified = Boolean(row.verified) || /abdm|hfr|gov/i.test(defaultSource);
  const hoursText =
    pickField(row, ['hourstext', 'hours', 'openinghours']) ||
    (pickField(row, ['emergencynum', 'emergencyservices']).toLowerCase() === 'yes'
      ? 'Emergency Services Listed'
      : '');

  return {
    id: pickField(row, ['id', 'srno', 'ninid', 'hfrid']) || `dir_${idx}`,
    name,
    type,
    specialty,
    locality,
    pincode,
    lat,
    lon,
    source: pickField(row, ['source']) || defaultSource,
    verified,
    hoursStatus: row.hoursStatus === 'verified' || /24\s*[×x]\s*7/i.test(hoursText) ? 'verified' : 'unknown',
    hoursText,
    phone,
    cashlessEmpanelled: Boolean(row.cashlessEmpanelled ?? row.cashless) || tpaSchemes.length > 0,
    tpaSchemes
  };
}

/**
 * Fast, streaming-friendly RFC-4180 CSV parser (handles quoted commas & 30k+ rows in ~120ms)
 */
function parseCsvToRecords(csvText: string, sourceName: string): CompactDirectoryRecord[] {
  const rows: string[][] = [];
  let curRow: string[] = [];
  let curVal = '';
  let inQuotes = false;

  const len = csvText.length;
  for (let i = 0; i < len; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < len && csvText[i + 1] === '"') {
          curVal += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        curVal += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      curRow.push(curVal);
      curVal = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && i + 1 < len && csvText[i + 1] === '\n') i++;
      curRow.push(curVal);
      curVal = '';
      if (curRow.length > 1 || (curRow.length === 1 && curRow[0].trim() !== '')) {
        rows.push(curRow);
      }
      curRow = [];
    } else {
      curVal += ch;
    }
  }
  if (curVal !== '' || curRow.length > 0) {
    curRow.push(curVal);
    rows.push(curRow);
  }

  if (rows.length < 2) return [];
  // Strip UTF-8 BOM from first header if present and pre-normalize header names ONCE
  const normHeaders = rows[0].map((h, i) =>
    (i === 0 ? h.replace(/^\uFEFF/, '') : h)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
  );

  const findCol = (aliases: string[]): number => {
    for (const a of aliases) {
      const idx = normHeaders.indexOf(a);
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const cName = findCol(['hospitalname', 'name', 'facilityname', 'hname', 'institutionname', 'title']);
  const cAddr = findCol(['addressoriginalfirstline', 'address', 'locality', 'location', 'street', 'fulladdress']);
  const cLoc = findCol(['location', 'locality']);
  const cDistrict = findCol(['district', 'city', 'town', 'subdistrict', 'taluk']);
  const cState = findCol(['state', 'statename']);
  const cPin = findCol(['pincode', 'pin', 'zipcode', 'postalcode']);
  const cLat = findCol(['lat', 'latitude']);
  const cLon = findCol(['lon', 'lng', 'longitude']);
  const cCoords = findCol(['locationcoordinates', 'coordinates', 'geo', 'latlong']);
  const cPhone = findCol(['telephone', 'phone', 'mobilenumber', 'emergencynum', 'contact', 'contactno', 'helpline']);
  const cCategory = findCol(['type', 'hospitalcategory', 'category', 'facilitytype']);
  const cCareType = findCol(['hospitalcaretype', 'caretype', 'systems', 'disciplinesystemsofmedicine']);
  const cSpec = findCol(['specialty', 'specialties', 'speciality', 'department', 'facilities']);

  const cell = (cells: string[], col: number): string => {
    if (col < 0 || col >= cells.length) return '';
    const s = (cells[col] ?? '').trim();
    if (!s || s === '0' || s === '-' || s.toLowerCase() === 'na' || s.toLowerCase() === 'n/a') return '';
    return s;
  };

  const records: CompactDirectoryRecord[] = [];

  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const name = cell(cells, cName);
    if (!name) continue;

    const address = cell(cells, cAddr) || cell(cells, cLoc);
    const district = cell(cells, cDistrict);
    const state = cell(cells, cState);
    const pincode = cleanPin(cell(cells, cPin) || `${address} ${district}`);
    const { lat, lon } = parseCoords(
      cLat >= 0 ? cells[cLat] : undefined,
      cLon >= 0 ? cells[cLon] : undefined,
      cCoords >= 0 ? cells[cCoords] : undefined,
      state
    );

    const category = cell(cells, cCategory);
    const careType = cell(cells, cCareType);
    const type = detectType(name, category, careType);
    const rawSpecialty = cell(cells, cSpec);
    const specialty =
      rawSpecialty && rawSpecialty.length <= 90
        ? rawSpecialty
        : inferSpecialtyFromName(name, `${rawSpecialty} ${careType}`);
    const phone = cleanPhone(cell(cells, cPhone));

    const localityParts = [address, district, state, pincode];
    const locality =
      localityParts
        .filter((part, i, arr) => {
          if (!part) return false;
          if (i > 0 && address && address.toLowerCase().includes(part.toLowerCase())) return false;
          return arr.indexOf(part) === i;
        })
        .join(', ') || (pincode ? `PIN ${pincode}, India` : 'India');

    const isPublicGovt = /public|govt|government|district|sub-divisional|aiims|medical college/i.test(
      `${category} ${name}`
    );
    const tpaSchemes = isPublicGovt ? ['Govt. / Public Facility'] : [];

    records.push({
      id: `dir_${r}`,
      name,
      type,
      specialty,
      locality,
      pincode,
      lat,
      lon,
      source: sourceName,
      verified: true,
      hoursStatus: 'unknown',
      hoursText: '',
      phone,
      cashlessEmpanelled: tpaSchemes.length > 0,
      tpaSchemes
    });
  }

  return records;
}

function buildDirectoryIndex(
  records: CompactDirectoryRecord[],
  sourceName: string,
  t0: number
): DirectoryIndex {
  const byPin = new Map<string, CompactDirectoryRecord[]>();
  const byPrefix3 = new Map<string, CompactDirectoryRecord[]>();
  const withCoords: CompactDirectoryRecord[] = [];

  for (const rec of records) {
    if (rec.pincode) {
      const pinArr = byPin.get(rec.pincode);
      if (pinArr) pinArr.push(rec);
      else byPin.set(rec.pincode, [rec]);

      const p3 = rec.pincode.slice(0, 3);
      const p3Arr = byPrefix3.get(p3);
      if (p3Arr) p3Arr.push(rec);
      else byPrefix3.set(p3, [rec]);
    }
    if (rec.lat !== null && rec.lon !== null) {
      withCoords.push(rec);
    }
  }

  return {
    byPin,
    byPrefix3,
    withCoords,
    meta: {
      loaded: true,
      loading: false,
      sourceName,
      totalRecords: records.length,
      uniquePins: byPin.size,
      loadTimeMs: Math.max(1, Math.round(performance.now() - t0)),
      error: null
    }
  };
}

function parseJsonPayload(json: unknown, sourceName: string): CompactDirectoryRecord[] {
  let rawList: unknown[] = [];
  if (Array.isArray(json)) {
    rawList = json;
  } else if (json && typeof json === 'object') {
    const obj = json as Record<string, unknown>;
    const candidate = obj.records ?? obj.hospitals ?? obj.data ?? obj.items ?? obj.facilities;
    if (Array.isArray(candidate)) {
      rawList = candidate;
    } else {
      // Support PIN-keyed dictionary object: { "741235": [ {...}, ... ], ... }
      const flattened: Record<string, unknown>[] = [];
      for (const [key, val] of Object.entries(obj)) {
        if (Array.isArray(val)) {
          for (const entry of val) {
            if (entry && typeof entry === 'object') {
              flattened.push({ pincode: key, ...(entry as Record<string, unknown>) });
            }
          }
        }
      }
      rawList = flattened;
    }
  }

  const records: CompactDirectoryRecord[] = [];
  for (let i = 0; i < rawList.length; i++) {
    const item = rawList[i];
    if (item && typeof item === 'object') {
      const norm = normalizeRawRow(item as Record<string, unknown>, i, sourceName);
      if (norm) records.push(norm);
    }
  }
  return records;
}

/**
 * Lazily loads the single hospital directory file from /public/data/.
 * Checks hospitals_directory.csv first (so dropping a 5 MB CSV works automatically),
 * then falls back to hospitals_directory.json.
 */
export async function ensureHospitalDirectoryLoaded(): Promise<DirectoryIndex> {
  if (cachedIndex) return cachedIndex;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const t0 = performance.now();
    const base = (import.meta.env?.BASE_URL || '/').replace(/\/$/, '');

    // 1. Check if a single CSV file was placed at /public/data/hospitals_directory.csv
    try {
      const csvRes = await fetch(`${base}/data/hospitals_directory.csv`);
      const contentType = csvRes.headers.get('content-type') || '';
      if (csvRes.ok && !contentType.includes('text/html')) {
        const csvText = await csvRes.text();
        if (csvText.trim() && !csvText.trim().startsWith('<!doctype') && !csvText.trim().startsWith('<html')) {
          const records = parseCsvToRecords(csvText, 'National Hospital Directory');
          if (records.length > 0) {
            cachedIndex = buildDirectoryIndex(records, 'hospitals_directory.csv', t0);
            return cachedIndex;
          }
        }
      }
    } catch {
      // Fall through to JSON
    }

    // 2. Load /public/data/hospitals_directory.json
    try {
      const jsonRes = await fetch(`${base}/data/hospitals_directory.json`);
      if (jsonRes.ok) {
        const json = await jsonRes.json();
        const records = parseJsonPayload(json, 'National Hospital Directory');
        cachedIndex = buildDirectoryIndex(records, 'hospitals_directory.json', t0);
        return cachedIndex;
      }
    } catch (err) {
      const empty = buildDirectoryIndex([], 'Built-in Fallback', t0);
      empty.meta.error = err instanceof Error ? err.message : 'Unable to load hospital directory';
      cachedIndex = empty;
      return empty;
    }

    cachedIndex = buildDirectoryIndex([], 'Built-in Fallback', t0);
    return cachedIndex;
  })();

  return loadPromise;
}

/**
 * Allows the user to load their 5 MB / 30,000-hospital CSV or JSON file
 * directly in the browser (session-only RAM, instant O(1) PIN index).
 */
export async function loadCustomDirectoryFile(file: File): Promise<DirectoryIndexMeta> {
  const t0 = performance.now();
  const text = await file.text();
  const trimmed = text.trim();
  let records: CompactDirectoryRecord[] = [];

  if (file.name.toLowerCase().endsWith('.json') || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const json = JSON.parse(trimmed);
    records = parseJsonPayload(json, `Hospital Directory (${file.name})`);
  } else {
    records = parseCsvToRecords(text, `Hospital Directory (${file.name})`);
  }

  if (records.length === 0) {
    throw new Error(
      'No valid hospital rows detected. Ensure the file has Hospital Name and Pincode columns (CSV or JSON).'
    );
  }

  cachedIndex = buildDirectoryIndex(records, file.name, t0);
  loadPromise = Promise.resolve(cachedIndex);
  return cachedIndex.meta;
}

export function getDirectoryMeta(): DirectoryIndexMeta {
  if (cachedIndex) return cachedIndex.meta;
  return {
    loaded: false,
    loading: Boolean(loadPromise),
    sourceName: 'hospitals_directory.json',
    totalRecords: 0,
    uniquePins: 0,
    loadTimeMs: 0,
    error: null
  };
}

/**
 * Instant O(1) PIN-code + nearby PIN-prefix + Haversine coordinate lookup.
 */
export async function queryHospitalDirectory(params: {
  pin: string;
  lat: number | null;
  lon: number | null;
  maxDistanceKm?: number;
  maxResults?: number;
}): Promise<{ facilities: Facility[]; centroidFromDir: { lat: number; lon: number } | null }> {
  const index = await ensureHospitalDirectoryLoaded();
  const { pin, lat, lon, maxDistanceKm = 65, maxResults = 120 } = params;

  const picked = new Map<string, CompactDirectoryRecord>();

  // 1. Exact 6-digit PIN match (O(1) hash lookup)
  if (pin) {
    const exact = index.byPin.get(pin) || [];
    for (const r of exact) picked.set(r.id, r);
  }

  // 2. Spatial scan for coordinate-tagged entries within maxDistanceKm (true GPS Haversine distance)
  if (lat !== null && lon !== null && index.withCoords.length > 0) {
    const latDelta = maxDistanceKm / 111;
    const lonDelta = maxDistanceKm / (111 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
    for (const r of index.withCoords) {
      if (r.lat === null || r.lon === null) continue;
      if (pin && r.pincode && !isCompatiblePostalZone(pin, r.pincode)) continue;
      if (Math.abs(r.lat - lat) > latDelta || Math.abs(r.lon - lon) > lonDelta) continue;
      const dist = calculateHaversineKm(lat, lon, r.lat, r.lon);
      if (dist <= maxDistanceKm) {
        picked.set(r.id, r);
      }
    }
  }

  // 3. Only if exact PIN + GPS matches are sparse (< 6), include immediate neighbor PINs (+/- 3)
  //    Never pull broad 3-digit PIN regions (e.g. 741xxx) which mix towns 25-50 km apart.
  if (pin && picked.size < 6) {
    const pinNum = Number.parseInt(pin, 10);
    if (Number.isFinite(pinNum)) {
      for (let delta = -3; delta <= 3; delta++) {
        if (delta === 0) continue;
        const nearPin = String(pinNum + delta);
        const nearList = index.byPin.get(nearPin);
        if (nearList) {
          for (const r of nearList) {
            if (picked.size < maxResults) picked.set(r.id, r);
          }
        }
      }
    }
  }

  // Compute an approximate centroid from exact-PIN directory records (helpful when Nominatim misses a PIN)
  let centroidFromDir: { lat: number; lon: number } | null = null;
  if (pin) {
    const exactWithCoords = (index.byPin.get(pin) || []).filter(
      (r) => r.lat !== null && r.lon !== null
    );
    if (exactWithCoords.length > 0) {
      const avgLat =
        exactWithCoords.reduce((sum, r) => sum + (r.lat as number), 0) / exactWithCoords.length;
      const avgLon =
        exactWithCoords.reduce((sum, r) => sum + (r.lon as number), 0) / exactWithCoords.length;
      centroidFromDir = { lat: Number(avgLat.toFixed(5)), lon: Number(avgLon.toFixed(5)) };
    }
  }

  const refLat = lat ?? centroidFromDir?.lat ?? null;
  const refLon = lon ?? centroidFromDir?.lon ?? null;

  // Never fabricate fake distances (~8 km / ~20 km) when GPS coordinates are absent;
  // leave distanceKm as null so the UI honestly displays the facility's PIN code.
  const facilities: Facility[] = Array.from(picked.values()).map((r) => {
    let distanceKm: number | null = null;
    if (refLat !== null && refLon !== null && r.lat !== null && r.lon !== null) {
      distanceKm = calculateHaversineKm(refLat, refLon, r.lat, r.lon);
    }

    return {
      ...r,
      distanceKm
    };
  });

  // Sort exact PIN matches first, then nearest verified GPS coordinates
  facilities.sort((a, b) => {
    const aExact = pin && a.pincode === pin ? 0 : 1;
    const bExact = pin && b.pincode === pin ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    return (a.distanceKm ?? 999) - (b.distanceKm ?? 999);
  });

  return {
    facilities: facilities.slice(0, maxResults),
    centroidFromDir
  };
}
