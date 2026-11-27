export type Language = 'en' | 'bn';

export type ActiveTab =
  | 'home'
  | 'common'
  | 'assessment'
  | 'careFinder'
  | 'wellness'
  | 'summary';

export type UrgencyLevel = 'GREY' | 'GREEN' | 'YELLOW' | 'AMBER' | 'RED';

export type FacilityType = 'Hospital' | 'Nursing Home' | 'Clinic / Doctor' | 'Pharmacy';

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  specialty: string;
  locality: string;
  pincode?: string;
  lat: number | null;
  lon: number | null;
  distanceKm: number | null;
  source: string;
  verified: boolean;
  hoursStatus: 'verified' | 'unknown';
  hoursText: string;
  phone: string;
  cashlessEmpanelled: boolean;
  tpaSchemes: string[];
}

export interface RedFlagAlert {
  level: 'RED' | 'AMBER';
  specialty: string;
  messageEn: string;
  messageBn: string;
}

export interface ClinicalPathway {
  id: string;
  category: string;
  symptomEn: string;
  symptomBn: string;
  specialty: string;
  keywords: string[];
  questionsEn: string[];
  questionsBn: string[];
  differentialsEn: string[];
  differentialsBn: string[];
  selfCareEn: string[];
  selfCareBn: string[];
  otcGeneric: string | null;
  sourceCitation: string;
}

export interface SuggestedSymptomChip {
  labelEn: string;
  labelBn: string;
  promptEn: string;
  promptBn: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  badge?: string;
  suggestedSymptoms?: SuggestedSymptomChip[];
  offerCareFinder?: boolean;
  offerFinalizeConfirmation?: boolean;
}

export interface ExtractedFact {
  field: string;
  value: string;
  source: string;
}

export interface UploadedDoc {
  id: number;
  name: string;
  type: string;
  notes: string;
}

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface DirectoryIndexMeta {
  loaded: boolean;
  loading: boolean;
  sourceName: string;
  totalRecords: number;
  uniquePins: number;
  loadTimeMs: number;
  error: string | null;
}

export interface CareSearchDiagnostics {
  osmStatus: 'ok' | 'partial' | 'unavailable';
  osmMirrorUsed: string | null;
  osmPharmacies: number;
  osmClinics: number;
  osmHospitals: number;
  directoryMatches: number;
  hfrMatches: number;
  resolvedBy: string;
}
