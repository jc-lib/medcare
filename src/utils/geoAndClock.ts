import type { FacilityType } from '../types/medcare';

export const SPECIALTY_FILTER_OPTIONS = [
  'All Specialties',
  'General Physician',
  'Cardiologist',
  'Pulmonologist',
  'Gastroenterologist',
  'Neurologist',
  'Orthopedist',
  'ENT Specialist',
  'Ophthalmologist',
  'Dermatologist',
  'Gynecologist',
  'Urologist',
  'Paediatrician'
] as const;

export function calculateHaversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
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

export function inferSpecialtyFromName(name = '', rawTag = ''): string {
  const n = `${name} ${rawTag}`.toLowerCase();
  if (n.includes('eye') || n.includes('netralaya') || n.includes('vision') || n.includes('ophthalm'))
    return 'Ophthalmologist';
  if (n.includes('skin') || n.includes('derma')) return 'Dermatologist';
  if (n.includes('ortho') || n.includes('bone') || n.includes('fracture')) return 'Orthopedist';
  if (n.includes('heart') || n.includes('cardiac') || n.includes('cardio')) return 'Cardiologist';
  if (/\bent\b/.test(n) || n.includes('ear') || n.includes('nose') || n.includes('throat'))
    return 'ENT Specialist';
  if (n.includes('gynae') || n.includes('gynec') || n.includes('maternity') || n.includes('women') || n.includes('obstet'))
    return 'Gynecologist & Obstetrician';
  if (n.includes('child') || n.includes('paediatric') || n.includes('pediatric'))
    return 'Paediatrician';
  if (n.includes('neuro') || n.includes('brain')) return 'Neurologist';
  if (n.includes('gastro') || n.includes('liver')) return 'Gastroenterologist';
  if (n.includes('chest') || n.includes('pulmo') || n.includes('lung')) return 'Pulmonologist';
  if (n.includes('urology') || n.includes('urolog') || n.includes('kidney') || n.includes('nephro'))
    return 'Urologist';
  return 'General Physician / Multi-Specialty';
}

export function classifyFacilityType(
  name = '',
  tags: Record<string, string | undefined> = {}
): FacilityType {
  const lowerName = name.toLowerCase();
  const isPharmacy =
    tags.amenity === 'pharmacy' ||
    tags.shop === 'chemist' ||
    tags.healthcare === 'pharmacy';
  if (isPharmacy) return 'Pharmacy';

  const isNursingHome =
    tags.amenity === 'nursing_home' ||
    tags.healthcare === 'nursing_home' ||
    tags.social_facility === 'nursing_home' ||
    /nursing\s*home|নার্সিং\s*হোম/i.test(lowerName);
  if (isNursingHome) return 'Nursing Home';

  const isHospital =
    tags.amenity === 'hospital' ||
    tags.healthcare === 'hospital' ||
    /\bhospital\b|হাসপাতাল|medical\s*college|infirmary/i.test(lowerName);
  if (isHospital) return 'Hospital';

  return 'Clinic / Doctor';
}

/**
 * Maps compound pathway specialties like "Orthopedist / Physiotherapist" or
 * "Gastroenterologist / General Physician" to a canonical dropdown option so the
 * Care Finder <select> stays synced and matches OSM/Directory facilities cleanly.
 */
export function normalizeSpecialtyToFilterOption(rawSpecialty?: string): string {
  if (!rawSpecialty) return 'All Specialties';
  const lower = rawSpecialty.toLowerCase();
  if (lower.includes('all specialties') || lower.includes('emergency')) return 'All Specialties';
  if (lower.includes('cardio')) return 'Cardiologist';
  if (lower.includes('pulmo') || lower.includes('chest')) return 'Pulmonologist';
  if (lower.includes('gastro')) return 'Gastroenterologist';
  if (lower.includes('neuro')) return 'Neurologist';
  if (lower.includes('ortho')) return 'Orthopedist';
  if (lower.includes('ent')) return 'ENT Specialist';
  if (lower.includes('ophthalm') || lower.includes('eye')) return 'Ophthalmologist';
  if (lower.includes('derma') || lower.includes('skin')) return 'Dermatologist';
  if (lower.includes('gynec') || lower.includes('gynae')) return 'Gynecologist';
  if (lower.includes('urolo')) return 'Urologist';
  if (lower.includes('paediat') || lower.includes('pediat')) return 'Paediatrician';
  if (lower.includes('general physician') || lower.includes('internal medicine'))
    return 'General Physician';
  return 'All Specialties';
}

export function matchesSpecialtyFilter(
  facilitySpecialty: string,
  facilityType: FacilityType,
  selectedSpecialty: string,
  categoryFilter: string
): boolean {
  if (!selectedSpecialty || selectedSpecialty === 'All Specialties') return true;
  // Never hide pharmacies because of a medical specialty filter (fixes pharmacy disappearing in "all" view)
  if (facilityType === 'Pharmacy' || categoryFilter === 'pharmacy') return true;

  const fSpecLower = (facilitySpecialty || '').toLowerCase();
  const isMulti =
    fSpecLower.includes('multi-specialty') ||
    fSpecLower.includes('multispecialty') ||
    fSpecLower.includes('general physician') ||
    fSpecLower.includes('general hospital') ||
    fSpecLower.includes('allopathy');
  if (isMulti) return true;

  // Match any token in compound specialty filter
  const tokens = selectedSpecialty
    .toLowerCase()
    .split(/[\/,&]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);

  return tokens.some((tok) => fSpecLower.includes(tok));
}

export function getISTTimeContext() {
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
