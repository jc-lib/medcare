import { ABDM_HFR_AND_GOV_DATASET } from '../data/abdmHfrFallback';
import type { CareSearchDiagnostics, Coordinates, Facility, FacilityType } from '../types/medcare';
import {
  calculateHaversineKm,
  classifyFacilityType,
  inferSpecialtyFromName
} from '../utils/geoAndClock';
import { getDirectoryMeta, queryHospitalDirectory } from './hospitalDirectoryService';

interface OsmElement {
  id: number;
  type: 'node' | 'way' | 'relation';
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string | undefined>;
}

interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_id?: number;
    osm_type?: string;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    street?: string;
    district?: string;
    locality?: string;
    city?: string;
    state?: string;
    postcode?: string;
  };
}

interface OverpassQueryResult {
  elements: OsmElement[];
  mirrorUsed: string | null;
  ok: boolean;
}

export interface CareSearchResult {
  facilities: Facility[];
  coords: Coordinates | null;
  localityLabel: string;
  diagnostics: CareSearchDiagnostics;
  statusMessage: string;
  pinNotFound?: boolean;
}

const OVERPASS_MIRRORS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
];

// Per-mirror mutex queue prevents concurrent POSTs to the same Overpass server (avoids HTTP 429)
const mirrorTailLocks = new Map<string, Promise<void>>();

async function withMirrorLock<T>(mirror: string, fn: () => Promise<T>): Promise<T> {
  const prev = mirrorTailLocks.get(mirror) || Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  const chained = prev.then(() => next);
  mirrorTailLocks.set(mirror, chained);

  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (mirrorTailLocks.get(mirror) === chained) {
      mirrorTailLocks.delete(mirror);
    }
  }
}

const mirrorCooldownUntil = new Map<string, number>();

// In-memory cache for fast repeat PIN lookups (only caches complete results)
const searchCache = new Map<string, { timestamp: number; result: CareSearchResult }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export function clearCareSearchCache() {
  searchCache.clear();
}

function buildBbox(lat: number, lon: number, radiusKm: number): string {
  const dLat = radiusKm / 111.32;
  const dLon = radiusKm / (111.32 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const south = (lat - dLat).toFixed(4);
  const west = (lon - dLon).toFixed(4);
  const north = (lat + dLat).toFixed(4);
  const east = (lon + dLon).toFixed(4);
  return `${south},${west},${north},${east}`;
}

function buildPhotonBbox(lat: number, lon: number, radiusKm: number): string {
  const dLat = radiusKm / 111.32;
  const dLon = radiusKm / (111.32 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const south = (lat - dLat).toFixed(4);
  const west = (lon - dLon).toFixed(4);
  const north = (lat + dLat).toFixed(4);
  const east = (lon + dLon).toFixed(4);
  return `${west},${south},${east},${north}`;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

async function queryOverpassWithFailover(
  query: string,
  startOffset = 0,
  perMirrorTimeoutMs = 15000
): Promise<OverpassQueryResult> {
  const now = Date.now();
  const baseOrder = OVERPASS_MIRRORS.map(
    (_, idx) => OVERPASS_MIRRORS[(startOffset + idx) % OVERPASS_MIRRORS.length]
  );

  const readyMirrors = baseOrder.filter((m) => (mirrorCooldownUntil.get(m) || 0) <= now);
  const coolingMirrors = baseOrder.filter((m) => (mirrorCooldownUntil.get(m) || 0) > now);
  const order = [...readyMirrors, ...coolingMirrors];

  const encodedBody = `data=${encodeURIComponent(query)}`;

  for (const mirror of order) {
    const attempt = await withMirrorLock(mirror, async (): Promise<OverpassQueryResult | null> => {
      try {
        const res = await fetchWithTimeout(
          mirror,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
              Accept: 'application/json'
            },
            body: encodedBody
          },
          perMirrorTimeoutMs
        );

        if (res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) {
          mirrorCooldownUntil.set(mirror, Date.now() + 20000);
          return null;
        }

        if (!res.ok) return null;

        const text = await res.text();
        if (!text.trim().startsWith('{')) return null;

        const json = JSON.parse(text) as { elements?: OsmElement[]; remark?: string };
        if (json.remark && /timed out|runtime error/i.test(json.remark) && !(json.elements?.length)) {
          return null;
        }

        return {
          elements: Array.isArray(json.elements) ? json.elements : [],
          mirrorUsed: new URL(mirror).hostname,
          ok: true
        };
      } catch {
        return null;
      }
    });

    if (attempt) return attempt;
  }

  return { elements: [], mirrorUsed: null, ok: false };
}

/**
 * Fast, free, keyless OpenStreetMap POI search via Photon (Komoot).
 * Acts as a resilient parallel supplement so pharmacies, chemists, medical stores,
 * clinics, and hospitals still load even if Overpass mirrors are slow or rate-limited.
 */
async function queryPhotonPois(
  lat: number,
  lon: number,
  pharmacyRadiusKm: number,
  fallbackLocality: string
): Promise<{ pharmacies: Facility[]; clinics: Facility[]; hospitals: Facility[]; ok: boolean }> {
  const pharmBox = buildPhotonBbox(lat, lon, pharmacyRadiusKm);
  const clinicBox = buildPhotonBbox(lat, lon, 10);
  const hospBox = buildPhotonBbox(lat, lon, 15);

  const queries: Array<{ url: string; forceType?: FacilityType; maxKm: number }> = [
    {
      url: `https://photon.komoot.io/api/?q=pharmacy&osm_tag=amenity:pharmacy&lat=${lat}&lon=${lon}&bbox=${pharmBox}&limit=40`,
      forceType: 'Pharmacy',
      maxKm: pharmacyRadiusKm + 0.5
    },
    {
      url: `https://photon.komoot.io/api/?q=medical&osm_tag=amenity:pharmacy&osm_tag=shop:chemist&lat=${lat}&lon=${lon}&bbox=${pharmBox}&limit=30`,
      forceType: 'Pharmacy',
      maxKm: pharmacyRadiusKm + 0.5
    },
    {
      url: `https://photon.komoot.io/api/?q=chemist&osm_tag=amenity:pharmacy&osm_tag=shop:chemist&lat=${lat}&lon=${lon}&bbox=${pharmBox}&limit=30`,
      forceType: 'Pharmacy',
      maxKm: pharmacyRadiusKm + 0.5
    },
    {
      url: `https://photon.komoot.io/api/?q=clinic&osm_tag=amenity:clinic&osm_tag=amenity:doctors&lat=${lat}&lon=${lon}&bbox=${clinicBox}&limit=30`,
      maxKm: 12
    },
    {
      url: `https://photon.komoot.io/api/?q=hospital&osm_tag=amenity:hospital&lat=${lat}&lon=${lon}&bbox=${hospBox}&limit=35`,
      maxKm: 18
    }
  ];

  const settled = await Promise.allSettled(
    queries.map(async (q) => {
      const res = await fetchWithTimeout(q.url, { headers: { Accept: 'application/json' } }, 5500);
      if (!res.ok) return null;
      const json = (await res.json()) as { features?: PhotonFeature[] };
      return { features: json.features || [], forceType: q.forceType, maxKm: q.maxKm };
    })
  );

  const pharmacies: Facility[] = [];
  const clinics: Facility[] = [];
  const hospitals: Facility[] = [];
  let anyOk = false;

  for (const s of settled) {
    if (s.status !== 'fulfilled' || !s.value) continue;
    anyOk = true;
    const { features, forceType, maxKm } = s.value;

    for (const feat of features) {
      const p = feat.properties;
      const coords = feat.geometry?.coordinates;
      if (!p?.name || !p.name.trim() || !coords || coords.length < 2) continue;

      const fLon = Number(coords[0]);
      const fLat = Number(coords[1]);
      if (!Number.isFinite(fLat) || !Number.isFinite(fLon)) continue;

      const distKm = calculateHaversineKm(lat, lon, fLat, fLon);
      if (distKm > maxKm) continue;

      const syntheticTags: Record<string, string | undefined> = {};
      if (p.osm_key && p.osm_value) {
        syntheticTags[p.osm_key] = p.osm_value;
      }
      const fType: FacilityType = forceType || classifyFacilityType(p.name, syntheticTags);

      const localityParts = [p.street, p.locality || p.district, p.city || fallbackLocality, p.postcode]
        .filter((v): v is string => Boolean(v && v.trim()))
        .map((v) => v.trim());
      const locality =
        localityParts.filter(
          (part, i) => localityParts.findIndex((x) => x.toLowerCase() === part.toLowerCase()) === i
        ).join(', ') || fallbackLocality;

      const rec: Facility = {
        id: `osm_p_${p.osm_type || 'N'}_${p.osm_id || `${fLat.toFixed(5)}_${fLon.toFixed(5)}`}`,
        name: p.name.trim(),
        type: fType,
        specialty:
          fType === 'Pharmacy'
            ? 'Pharmacy & Medicines'
            : fType === 'Nursing Home'
            ? inferSpecialtyFromName(p.name, 'Nursing Home')
            : inferSpecialtyFromName(p.name, ''),
        locality,
        pincode: p.postcode || undefined,
        lat: fLat,
        lon: fLon,
        distanceKm: distKm,
        source: 'OpenStreetMap Live',
        verified: false,
        hoursStatus: 'unknown',
        hoursText: '',
        phone: '',
        cashlessEmpanelled: false,
        tpaSchemes: []
      };

      if (fType === 'Pharmacy') pharmacies.push(rec);
      else if (fType === 'Hospital' || fType === 'Nursing Home') hospitals.push(rec);
      else clinics.push(rec);
    }
  }

  return { pharmacies, clinics, hospitals, ok: anyOk };
}

function mapOsmElementToFacility(
  el: OsmElement,
  refLat: number,
  refLon: number,
  fallbackLocality: string
): Facility | null {
  const tags = el.tags || {};
  const rawName = tags.name || tags['name:en'] || tags['name:bn'] || tags.brand || tags.operator;
  if (!rawName || !rawName.trim()) return null;

  const elLat = el.lat ?? el.center?.lat ?? null;
  const elLon = el.lon ?? el.center?.lon ?? null;
  const facilityType = classifyFacilityType(rawName, tags);
  const distKm =
    elLat !== null && elLon !== null ? calculateHaversineKm(refLat, refLon, elLat, elLon) : null;

  const addressParts = [
    tags['addr:housename'],
    tags['addr:street'],
    tags['addr:neighbourhood'] || tags['addr:place'] || tags['addr:suburb'],
    tags['addr:full'],
    tags['addr:city'] || fallbackLocality
  ]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.trim());

  const uniqueAddressParts = addressParts.filter(
    (part, i) => addressParts.findIndex((p) => p.toLowerCase() === part.toLowerCase()) === i
  );
  const locality = uniqueAddressParts.join(', ') || fallbackLocality;

  return {
    id: `osm_${el.type}_${el.id}`,
    name: rawName.trim(),
    type: facilityType,
    specialty:
      facilityType === 'Pharmacy'
        ? 'Pharmacy & Medicines'
        : facilityType === 'Nursing Home'
        ? inferSpecialtyFromName(rawName, `${tags['healthcare:speciality'] || ''} Nursing Home`)
        : inferSpecialtyFromName(rawName, tags['healthcare:speciality'] || ''),
    locality,
    pincode: tags['addr:postcode'] || undefined,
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
}

// ==================== SMART SINGLE-ENTRY DEDUPLICATION ====================

const GENERIC_ORG_WORDS = new Set([
  'hospital',
  'hospitals',
  'nursing',
  'home',
  'homes',
  'clinic',
  'clinics',
  'polyclinic',
  'medical',
  'centre',
  'center',
  'healthcare',
  'health',
  'care',
  'multi',
  'multispeciality',
  'multispecialty',
  'speciality',
  'specialty',
  'super',
  'superspeciality',
  'superspecialty',
  'institute',
  'inst',
  'research',
  'foundation',
  'memorial',
  'general',
  'govt',
  'government',
  'district',
  'sub',
  'divisional',
  'subdivisional',
  'pvt',
  'private',
  'ltd',
  'limited',
  'unit',
  'diagnostic',
  'diagnostics',
  'maternity',
  'and',
  'of',
  'the',
  'dr',
  'shri',
  'sri',
  'sree',
  'college',
  'medicine',
  'trauma'
]);

function normalizeOrgFullName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ') // strip parentheticals like (WBUHS)
    .replace(/&/g, ' and ')
    .replace(/\b(pvt\.?\s*ltd\.?|private\s+limited|ltd\.?|limited)\b/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactOrgKey(name: string): string {
  return normalizeOrgFullName(name).replace(/\s+/g, '');
}

function extractDistinctiveTokens(name: string): string[] {
  const words = normalizeOrgFullName(name)
    .split(' ')
    .filter((w) => w.length >= 2 && !GENERIC_ORG_WORDS.has(w));
  return Array.from(new Set(words));
}

function normalizePhoneDigits(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length < 7) return '';
  return digits.slice(-8);
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      edits++;
      if (edits > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  return true;
}

function areSameHospitalOrClinic(a: Facility, b: Facility): boolean {
  // Never merge a pharmacy with a hospital/clinic (e.g., Apollo Pharmacy vs Apollo Nursing Home)
  if (a.type === 'Pharmacy' || b.type === 'Pharmacy') return false;

  // Check spatial distance if both have coordinates
  let bothHaveCoords = false;
  let pairDistKm = 0;
  if (a.lat !== null && a.lon !== null && b.lat !== null && b.lon !== null) {
    bothHaveCoords = true;
    pairDistKm = calculateHaversineKm(a.lat, a.lon, b.lat, b.lon);
    // Two hospitals more than 5 km apart with known GPS coordinates are distinct branches
    if (pairDistKm > 5.0) return false;
  }

  // 1. Exact phone number match (last 8 digits)
  const phoneA = normalizePhoneDigits(a.phone);
  const phoneB = normalizePhoneDigits(b.phone);
  if (phoneA && phoneB && phoneA === phoneB) return true;

  // 2. Exact compact normalized name match (merges OSM + Directory even if one lacks coords)
  const compA = compactOrgKey(a.name);
  const compB = compactOrgKey(b.name);
  if (compA && compB && compA === compB) return true;

  // 3. Substring containment of full normalized name (e.g., "Carnival Hospital" in "Carnival Hospital Kalyani")
  const shorterComp = compA.length <= compB.length ? compA : compB;
  const longerComp = compA.length <= compB.length ? compB : compA;
  if (shorterComp.length >= 6 && longerComp.includes(shorterComp) && (!bothHaveCoords || pairDistKm <= 4.0)) {
    return true;
  }

  // 4. Distinctive core token overlap (e.g., "College of Medicine & JNM Hospital" vs "JNM Hospital",
  //    "Astha Nursing Home" vs "Aastha Nursing Home", "Apollo Nursing Home Pvt Ltd" vs "Apollo Nursing Home")
  const tokA = extractDistinctiveTokens(a.name);
  const tokB = extractDistinctiveTokens(b.name);
  if (tokA.length > 0 && tokB.length > 0 && (!bothHaveCoords || pairDistKm <= 3.5)) {
    const small = tokA.length <= tokB.length ? tokA : tokB;
    const large = tokA.length <= tokB.length ? tokB : tokA;

    const matchedCount = small.filter((t) =>
      large.some((lt) => lt === t || (t.length >= 4 && lt.length >= 4 && editDistanceAtMostOne(t, lt)))
    ).length;

    // Require strong match: all distinctive tokens of shorter name match (and not just a 2-letter token)
    const significantTokens = small.filter((t) => t.length >= 3);
    if (significantTokens.length > 0 && matchedCount === small.length) {
      // Avoid merging totally different facility types unless both are Hospital/Nursing Home
      const compatibleTypes =
        a.type === b.type ||
        ((a.type === 'Hospital' || a.type === 'Nursing Home') &&
          (b.type === 'Hospital' || b.type === 'Nursing Home'));
      if (compatibleTypes) return true;
    }

    const unionSize = new Set([...tokA, ...tokB]).size;
    if (unionSize > 0 && matchedCount / unionSize >= 0.72) {
      return true;
    }
  }

  return false;
}

function combineFacilityPair(existing: Facility, incoming: Facility): Facility {
  // Prefer verified registry metadata, while adopting real GPS coordinates & exact Haversine distance from OSM
  const preferred = incoming.verified && !existing.verified ? incoming : existing;
  const secondary = preferred === incoming ? existing : incoming;

  const hasPreferredCoords = preferred.lat !== null && preferred.lon !== null;
  const hasSecondaryCoords = secondary.lat !== null && secondary.lon !== null;

  const bestLat = hasPreferredCoords ? preferred.lat : secondary.lat;
  const bestLon = hasPreferredCoords ? preferred.lon : secondary.lon;
  const bestDistanceKm = hasPreferredCoords
    ? preferred.distanceKm
    : hasSecondaryCoords
    ? secondary.distanceKm
    : preferred.distanceKm ?? secondary.distanceKm;

  const bestSpecialty =
    preferred.specialty && preferred.specialty !== 'General Physician / Multi-Specialty'
      ? preferred.specialty
      : secondary.specialty || preferred.specialty;

  const bestLocality =
    preferred.locality.length >= secondary.locality.length ? preferred.locality : secondary.locality;

  return {
    ...preferred,
    // Keep the more descriptive name when one is clearly richer
    name: preferred.name.length >= secondary.name.length ? preferred.name : secondary.name,
    type:
      preferred.type === 'Nursing Home' || secondary.type === 'Nursing Home'
        ? 'Nursing Home'
        : preferred.type === 'Hospital' || secondary.type === 'Hospital'
        ? 'Hospital'
        : preferred.type,
    specialty: bestSpecialty,
    locality: bestLocality,
    pincode: preferred.pincode || secondary.pincode,
    lat: bestLat,
    lon: bestLon,
    distanceKm: bestDistanceKm,
    phone: preferred.phone || secondary.phone,
    hoursText: preferred.hoursText || secondary.hoursText,
    hoursStatus:
      preferred.hoursStatus === 'verified' || secondary.hoursStatus === 'verified'
        ? 'verified'
        : 'unknown',
    tpaSchemes: preferred.tpaSchemes.length > 0 ? preferred.tpaSchemes : secondary.tpaSchemes,
    cashlessEmpanelled: preferred.cashlessEmpanelled || secondary.cashlessEmpanelled
  };
}

function mergeFacilities(lists: Facility[][]): Facility[] {
  const pharmacyMap = new Map<string, Facility>();
  const nonPharmacies: Facility[] = [];

  for (const list of lists) {
    for (const rec of list) {
      if (rec.type === 'Pharmacy') {
        const normName = rec.name
          .toLowerCase()
          .replace(/[^\p{L}\p{N}]/gu, '')
          .slice(0, 22);
        const safeName = normName || rec.id;
        // Tight ~50 m grid keeps separate branches of Apollo / Frank Ross / MedPlus distinct
        // while merging Overpass + Photon hits of the exact same storefront
        const key =
          rec.lat !== null && rec.lon !== null
            ? `ph_${safeName}_${Math.round(rec.lat * 2000)}_${Math.round(rec.lon * 2000)}`
            : `ph_${safeName}_${rec.pincode || 'nopin'}`;

        const existing = pharmacyMap.get(key);
        if (!existing) {
          pharmacyMap.set(key, { ...rec });
        } else {
          pharmacyMap.set(key, combineFacilityPair(existing, rec));
        }
      } else {
        const matchIdx = nonPharmacies.findIndex((existing) =>
          areSameHospitalOrClinic(existing, rec)
        );
        if (matchIdx === -1) {
          nonPharmacies.push({ ...rec });
        } else {
          nonPharmacies[matchIdx] = combineFacilityPair(nonPharmacies[matchIdx], rec);
        }
      }
    }
  }

  return [...nonPharmacies, ...pharmacyMap.values()];
}

async function resolvePinLocation(
  cleanPin: string,
  dirCentroid: Coordinates | null
): Promise<{ coords: Coordinates | null; localityLabel: string; resolvedBy: string; pinNotFound?: boolean }> {
  let localityLabel = `PIN ${cleanPin}, India`;
  let postOfficeQuery = '';
  let pinConfirmedInvalid = false;

  const [pinSettled, nomSettled] = await Promise.allSettled([
    fetchWithTimeout(`https://api.postalpincode.in/pincode/${cleanPin}`, {}, 7000).then((r) =>
      r.ok ? r.json() : null
    ),
    fetchWithTimeout(
      `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(
        cleanPin
      )}&country=India&format=json&limit=1`,
      { headers: { Accept: 'application/json' } },
      7000
    ).then((r) => (r.ok ? r.json() : null))
  ]);

  if (pinSettled.status === 'fulfilled' && Array.isArray(pinSettled.value)) {
    const firstEntry = pinSettled.value?.[0];
    if (firstEntry?.Status === 'Error' || firstEntry?.Status === '404') {
      pinConfirmedInvalid = true;
    }
    const postOffices = (firstEntry?.PostOffice || []) as Array<Record<string, string>>;
    const po =
      postOffices.find((p) => p?.BranchType === 'Head Post Office') ||
      postOffices.find((p) => p?.BranchType === 'Sub Post Office') ||
      postOffices[0];
    if (po?.Name) {
      pinConfirmedInvalid = false;
      const cleanPlaceName = (raw: string) =>
        raw
          .replace(/\s*\((?:h\.?o\.?|s\.?o\.?|b\.?o\.?)\)\s*$/i, '')
          .replace(/\s+(?:h\.?o\.?|s\.?o\.?|b\.?o\.?)\s*$/i, '')
          .replace(/\s*-\s*(?:i+\/?i*|v|iv|\d+)\s*$/i, '')
          .replace(/\s+/g, ' ')
          .trim();

      const cleanedPoName = cleanPlaceName(po.Name);
      const cleanedBlock =
        po.Block && po.Block.toUpperCase() !== 'NA' ? cleanPlaceName(po.Block) : '';
      // For a Head Post Office (e.g. Ranaghat), its own Name is the town center,
      // whereas administrative Block names like "Ranaghat-i/ii" can resolve 8+ km off-center.
      const primaryPlace =
        po.BranchType === 'Head Post Office'
          ? cleanedPoName || cleanedBlock
          : cleanedBlock || cleanedPoName;

      localityLabel = [primaryPlace, po.District, po.State]
        .filter((v, i, arr) => Boolean(v) && arr.indexOf(v) === i)
        .join(', ');
      postOfficeQuery = [primaryPlace, po.District, po.State, 'India']
        .filter((v, i, arr) => Boolean(v) && arr.indexOf(v) === i)
        .join(', ');
    }
  }

  if (nomSettled.status === 'fulfilled' && Array.isArray(nomSettled.value) && nomSettled.value[0]) {
    const lat = Number.parseFloat(nomSettled.value[0].lat);
    const lon = Number.parseFloat(nomSettled.value[0].lon);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      if (localityLabel === `PIN ${cleanPin}, India` && nomSettled.value[0].display_name) {
        localityLabel = String(nomSettled.value[0].display_name).split(',').slice(0, 3).join(',');
      }
      return { coords: { lat, lon }, localityLabel, resolvedBy: 'Nominatim PIN' };
    }
  }

  if (pinConfirmedInvalid && !dirCentroid) {
    return {
      coords: null,
      localityLabel: `PIN ${cleanPin} (Not Found)`,
      resolvedBy: 'Invalid PIN',
      pinNotFound: true
    };
  }

  if (postOfficeQuery) {
    try {
      const fallbackRes = await fetchWithTimeout(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          postOfficeQuery
        )}&countrycodes=in&format=json&limit=1`,
        { headers: { Accept: 'application/json' } },
        7000
      );
      if (fallbackRes.ok) {
        const fbData = await fallbackRes.json();
        if (fbData?.[0]) {
          const lat = Number.parseFloat(fbData[0].lat);
          const lon = Number.parseFloat(fbData[0].lon);
          if (Number.isFinite(lat) && Number.isFinite(lon)) {
            return { coords: { lat, lon }, localityLabel, resolvedBy: 'Nominatim Locality' };
          }
        }
      }
    } catch {
      // Fall through to Photon geocoder
    }
  }

  if (postOfficeQuery) {
    try {
      const photonRes = await fetchWithTimeout(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(postOfficeQuery)}&limit=1`,
        { headers: { Accept: 'application/json' } },
        7000
      );
      if (photonRes.ok) {
        const photonData = await photonRes.json();
        const coordsArr = photonData?.features?.[0]?.geometry?.coordinates;
        if (Array.isArray(coordsArr) && coordsArr.length >= 2) {
          const lon = Number(coordsArr[0]);
          const lat = Number(coordsArr[1]);
          if (Number.isFinite(lat) && Number.isFinite(lon) && lat >= 6 && lat <= 38 && lon >= 67 && lon <= 98) {
            return { coords: { lat, lon }, localityLabel, resolvedBy: 'Photon OSM Geocoder' };
          }
        }
      }
    } catch {
      // Fall through to directory centroid
    }
  }

  if (dirCentroid) {
    return { coords: dirCentroid, localityLabel, resolvedBy: 'Hospital Directory PIN Centroid' };
  }

  return {
    coords: null,
    localityLabel: `PIN ${cleanPin} (Not Found)`,
    resolvedBy: 'PIN Not Found',
    pinNotFound: true
  };
}

export async function runCareFinderPipeline(params: {
  pin: string;
  pharmacyRadiusKm: number;
  overrideCoords?: Coordinates | null;
  onProgress?: (msg: string) => void;
}): Promise<CareSearchResult> {
  const cleanPin = String(params.pin || '').trim();
  const { pharmacyRadiusKm, overrideCoords, onProgress } = params;
  const dirMetaBefore = getDirectoryMeta();

  const cacheKey = overrideCoords
    ? `gps_${overrideCoords.lat.toFixed(3)}_${overrideCoords.lon.toFixed(3)}_r${pharmacyRadiusKm}_d${dirMetaBefore.totalRecords}`
    : `pin_${cleanPin}_r${pharmacyRadiusKm}_d${dirMetaBefore.totalRecords}`;

  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.result;
  }

  onProgress?.('Step 1/3: Validating PIN code, resolving coordinates & checking National Hospital Directory...');

  const preDirLookup = await queryHospitalDirectory({
    pin: overrideCoords ? '' : cleanPin,
    lat: overrideCoords?.lat ?? null,
    lon: overrideCoords?.lon ?? null,
    maxDistanceKm: 35
  });

  let resolvedCoords: Coordinates | null = overrideCoords ?? null;
  let localityLabel = overrideCoords
    ? `GPS Coordinates (${overrideCoords.lat.toFixed(4)}, ${overrideCoords.lon.toFixed(4)})`
    : `PIN ${cleanPin}, India`;
  let resolvedBy = overrideCoords ? 'Browser GPS' : 'PIN';

  let pinNotFound = false;
  if (!overrideCoords) {
    const pinLoc = await resolvePinLocation(cleanPin, preDirLookup.centroidFromDir);
    resolvedCoords = pinLoc.coords;
    localityLabel = pinLoc.localityLabel;
    resolvedBy = pinLoc.resolvedBy;
    pinNotFound = Boolean(pinLoc.pinNotFound);
  }

  if (pinNotFound && !resolvedCoords) {
    return {
      facilities: [],
      coords: null,
      localityLabel,
      pinNotFound: true,
      diagnostics: {
        osmStatus: 'unavailable',
        osmMirrorUsed: null,
        osmPharmacies: 0,
        osmClinics: 0,
        osmHospitals: 0,
        directoryMatches: 0,
        hfrMatches: 0,
        resolvedBy
      },
      statusMessage: `PIN code ${cleanPin} was not found in India Post records. Please double-check the 6-digit PIN or use Device GPS.`
    };
  }

  const dirLookup = resolvedCoords
    ? await queryHospitalDirectory({
        pin: overrideCoords ? '' : cleanPin,
        lat: resolvedCoords.lat,
        lon: resolvedCoords.lon,
        maxDistanceKm: 35
      })
    : preDirLookup;

  let osmPharmacies: Facility[] = [];
  let osmClinics: Facility[] = [];
  let osmHospitals: Facility[] = [];
  let photonPharmacies: Facility[] = [];
  let photonClinics: Facility[] = [];
  let photonHospitals: Facility[] = [];
  let osmStatus: 'ok' | 'partial' | 'unavailable' = 'unavailable';
  let osmMirrorUsed: string | null = null;

  if (resolvedCoords) {
    const { lat, lon } = resolvedCoords;
    onProgress?.(
      `Step 2/3: Searching Pharmacies (${pharmacyRadiusKm} km), Clinics, Nursing Homes & Hospitals near ${localityLabel}...`
    );

    const pharmBbox = buildBbox(lat, lon, pharmacyRadiusKm);
    const clinicBbox = buildBbox(lat, lon, 8);
    const hospBbox15 = buildBbox(lat, lon, 15);

    const pharmacyQuery = `
      [out:json][timeout:14];
      (
        node["amenity"="pharmacy"](${pharmBbox});
        way["amenity"="pharmacy"](${pharmBbox});
        node["shop"="chemist"](${pharmBbox});
        way["shop"="chemist"](${pharmBbox});
        node["healthcare"="pharmacy"](${pharmBbox});
      );
      out center 200;
    `;

    const clinicAndNursingQuery = `
      [out:json][timeout:14];
      (
        node["amenity"="clinic"](${clinicBbox});
        way["amenity"="clinic"](${clinicBbox});
        node["amenity"="doctors"](${clinicBbox});
        node["amenity"="nursing_home"](${clinicBbox});
        way["amenity"="nursing_home"](${clinicBbox});
        node["social_facility"="nursing_home"](${clinicBbox});
      );
      out center 120;
    `;

    const hospitalQuery15km = `
      [out:json][timeout:14];
      (
        node["amenity"="hospital"](${hospBbox15});
        way["amenity"="hospital"](${hospBbox15});
      );
      out center 120;
    `;

    // Run Photon fast POI search (~400ms) IN PARALLEL with serialized Overpass queries so pharmacies never drop to 0
    const [photonRes, pharmRes, hospRes, clinicRes] = await Promise.all([
      queryPhotonPois(lat, lon, pharmacyRadiusKm, localityLabel),
      queryOverpassWithFailover(pharmacyQuery, 0, 16000),
      queryOverpassWithFailover(hospitalQuery15km, 0, 16000),
      queryOverpassWithFailover(clinicAndNursingQuery, 0, 16000)
    ]);

    photonPharmacies = photonRes.pharmacies;
    photonClinics = photonRes.clinics;
    photonHospitals = photonRes.hospitals;

    let finalHospRes = hospRes;
    if (hospRes.ok && hospRes.elements.length < 8) {
      const hospBbox40 = buildBbox(lat, lon, 40);
      const hospitalQuery40km = `
        [out:json][timeout:14];
        (
          node["amenity"="hospital"](${hospBbox40});
          way["amenity"="hospital"](${hospBbox40});
        );
        out center 90;
      `;
      const expanded = await queryOverpassWithFailover(hospitalQuery40km, 0, 16000);
      if (expanded.ok && expanded.elements.length > hospRes.elements.length) {
        finalHospRes = expanded;
      }
    }

    const okCount = [pharmRes.ok, clinicRes.ok, finalHospRes.ok].filter(Boolean).length;
    osmStatus =
      okCount === 3 || (okCount >= 2 && photonRes.ok)
        ? 'ok'
        : okCount > 0 || photonRes.ok
        ? 'partial'
        : 'unavailable';

    const usedMirrors = Array.from(
      new Set(
        [
          pharmRes.mirrorUsed,
          clinicRes.mirrorUsed,
          finalHospRes.mirrorUsed,
          photonRes.ok ? 'photon.komoot.io' : null
        ].filter((m): m is string => Boolean(m))
      )
    );
    osmMirrorUsed = usedMirrors.length > 0 ? usedMirrors.join(' + ') : null;

    osmPharmacies = pharmRes.elements
      .map((el) => mapOsmElementToFacility(el, lat, lon, localityLabel))
      .filter(
        (f): f is Facility =>
          f !== null && (f.distanceKm === null || f.distanceKm <= pharmacyRadiusKm + 0.5)
      );
    osmClinics = clinicRes.elements
      .map((el) => mapOsmElementToFacility(el, lat, lon, localityLabel))
      .filter((f): f is Facility => f !== null);
    osmHospitals = finalHospRes.elements
      .map((el) => mapOsmElementToFacility(el, lat, lon, localityLabel))
      .filter((f): f is Facility => f !== null);
  }

  onProgress?.('Step 3/3: Deduplicating facilities across sources & sorting nearest first...');

  const hfrRecords: Facility[] = resolvedCoords
    ? ABDM_HFR_AND_GOV_DATASET.map((item) => ({
        ...item,
        distanceKm:
          item.lat !== null && item.lon !== null
            ? calculateHaversineKm(resolvedCoords!.lat, resolvedCoords!.lon, item.lat, item.lon)
            : null
      })).filter((item) => item.distanceKm !== null && item.distanceKm <= 70)
    : [];

  // Merge with smart single-entry entity deduplication across HFR, National Directory, Overpass & Photon
  const finalMerged = mergeFacilities([
    hfrRecords,
    dirLookup.facilities,
    osmHospitals,
    photonHospitals,
    osmClinics,
    photonClinics,
    osmPharmacies,
    photonPharmacies
  ]);

  const pharmacyTotal = finalMerged.filter((f) => f.type === 'Pharmacy').length;
  const hospitalNursingTotal = finalMerged.filter(
    (f) => f.type === 'Hospital' || f.type === 'Nursing Home'
  ).length;
  const clinicTotal = finalMerged.filter((f) => f.type === 'Clinic / Doctor').length;

  const osmNote =
    osmStatus === 'ok'
      ? 'OpenStreetMap + Directory Live'
      : osmStatus === 'partial'
      ? 'OpenStreetMap + Directory Active'
      : 'Directory/HFR + Live Google Maps';

  const statusMessage = `Resolved ${localityLabel}${overrideCoords ? '' : ` (${cleanPin})`} • ${finalMerged.length} unique facilities (${pharmacyTotal} pharmacies, ${hospitalNursingTotal} hospitals/nursing homes, ${clinicTotal} clinics) • ${osmNote}.`;

  const result: CareSearchResult = {
    facilities: finalMerged,
    coords: resolvedCoords,
    localityLabel,
    diagnostics: {
      osmStatus,
      osmMirrorUsed,
      osmPharmacies: osmPharmacies.length + photonPharmacies.length,
      osmClinics: osmClinics.length + photonClinics.length,
      osmHospitals: osmHospitals.length + photonHospitals.length,
      directoryMatches: dirLookup.facilities.length,
      hfrMatches: hfrRecords.length,
      resolvedBy
    },
    statusMessage
  };

  if (osmStatus === 'ok') {
    searchCache.set(cacheKey, { timestamp: Date.now(), result });
  }

  return result;
}
