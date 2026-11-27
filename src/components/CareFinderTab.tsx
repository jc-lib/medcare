import React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
  Search
} from 'lucide-react';
import type { Coordinates, Facility } from '../types/medcare';
import { SPECIALTY_FILTER_OPTIONS } from '../utils/geoAndClock';
import { IstClockBadge } from './IstClockBadge';

interface CareFinderTabProps {
  pinInput: string;
  setPinInput: (v: string) => void;
  activePin: string;
  isGpsMode: boolean;
  coords: Coordinates;
  categoryFilter: string;
  setCategoryFilter: (v: string) => void;
  specialtyFilter: string;
  setSpecialtyFilter: (v: string) => void;
  pharmacyRadiusKm: number;
  setPharmacyRadiusKm: (v: number) => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  cashlessOnly: boolean;
  setCashlessOnly: (v: boolean) => void;
  tpaSchemeFilter: string;
  setTpaSchemeFilter: (v: string) => void;
  displayedFacilities: Facility[];
  allFacilities: Facility[];
  isSearchingCare: boolean;
  careSearchStatus: string;
  lastFetchedTime: string;
  onSearchPin: (pin: string, radiusKm?: number) => void;
  onRadiusChange: (newRadius: number) => void;
  onUseGps: () => void;
}

export function CareFinderTab({
  pinInput,
  setPinInput,
  activePin,
  isGpsMode,
  coords,
  categoryFilter,
  setCategoryFilter,
  specialtyFilter,
  setSpecialtyFilter,
  pharmacyRadiusKm,
  setPharmacyRadiusKm,
  sortBy,
  setSortBy,
  cashlessOnly,
  setCashlessOnly,
  tpaSchemeFilter,
  setTpaSchemeFilter,
  displayedFacilities,
  allFacilities,
  isSearchingCare,
  careSearchStatus,
  lastFetchedTime,
  onSearchPin,
  onRadiusChange,
  onUseGps
}: CareFinderTabProps) {
  const counts = React.useMemo(() => {
    let hospitals = 0;
    let nursingHomes = 0;
    let clinics = 0;
    let pharmacies = 0;
    for (const f of allFacilities) {
      if (f.type === 'Hospital') hospitals++;
      else if (f.type === 'Nursing Home') nursingHomes++;
      else if (f.type === 'Clinic / Doctor') clinics++;
      else if (f.type === 'Pharmacy') pharmacies++;
    }
    return { hospitals, nursingHomes, clinics, pharmacies };
  }, [allFacilities]);

  const mapQueryLabel =
    categoryFilter === 'pharmacy'
      ? 'pharmacy'
      : categoryFilter === 'nursing_home'
      ? 'nursing home'
      : categoryFilter === 'clinic'
      ? 'clinic doctor'
      : 'hospital';

  const hasActiveLocation = isGpsMode || Boolean(activePin);

  const mapLocationQuery = isGpsMode
    ? `${coords.lat.toFixed(4)},${coords.lon.toFixed(4)}`
    : activePin
    ? `${activePin} India`
    : 'India';

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-300/80 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#003B5C] flex items-center gap-2">
              <MapPin className="w-6 h-6 text-[#008B9A]" />
              PIN-Code & Time-Aware Care Finder
            </h2>
            <p className="text-xs text-[#3B556E] mt-0.5">
              Dedicated Pharmacy search ({pharmacyRadiusKm} km) • Clinics & Nursing Homes (15 km) • Hospitals up to 65 km
            </p>
          </div>

          <IstClockBadge variant="careBanner" />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchPin(pinInput, pharmacyRadiusKm);
          }}
          className="flex flex-wrap items-center gap-2.5"
        >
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
            type="submit"
            disabled={isSearchingCare}
            className="px-5 py-2.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] disabled:opacity-70 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2"
          >
            {isSearchingCare && <Loader2 className="w-4 h-4 animate-spin text-[#5CE1E6]" />}
            {isSearchingCare ? 'Searching...' : 'Search PIN'}
          </button>
          <button
            type="button"
            onClick={onUseGps}
            disabled={isSearchingCare}
            className="px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-[#003B5C] border border-teal-200 font-bold text-xs inline-flex items-center gap-1.5"
          >
            <Navigation className="w-3.5 h-3.5 text-[#008B9A]" />
            Use Device GPS
          </button>
        </form>

        {careSearchStatus && (
          <div className="pt-1">
            <span className="text-[11px] font-semibold text-[#008B9A]">
              {careSearchStatus} {lastFetchedTime ? `• Updated ${lastFetchedTime} IST` : ''}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-3 border-t border-slate-200">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#162B3D]"
          >
            <option value="all">All Facility Types ({allFacilities.length})</option>
            <option value="hospital">
              Hospitals & Nursing Homes ({counts.hospitals + counts.nursingHomes})
            </option>
            <option value="nursing_home">Nursing Homes Only ({counts.nursingHomes})</option>
            <option value="clinic">Clinics & Doctors ({counts.clinics})</option>
            <option value="pharmacy">
              Pharmacies — {pharmacyRadiusKm} km ({counts.pharmacies})
            </option>
          </select>

          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-[#162B3D]"
          >
            {SPECIALTY_FILTER_OPTIONS.map((spec) => (
              <option key={spec} value={spec}>
                {spec === 'Gynecologist' ? 'Gynecologist & Obstetrician' : spec}
              </option>
            ))}
          </select>

          <select
            value={pharmacyRadiusKm}
            onChange={(e) => {
              const r = Number(e.target.value);
              setPharmacyRadiusKm(r);
              onRadiusChange(r);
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
          {isSearchingCare ? (
            <div className="bg-gradient-to-b from-white to-[#F4F9FB] p-10 rounded-2xl border border-teal-200/90 text-center shadow-2xs">
              <div className="flex flex-col items-center gap-4 py-2">
                {/* Creative Healthcare Pulse + Glowing Medical Cross Beacon */}
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <span
                    className="absolute inset-0 rounded-full bg-[#18B6A8]/20 animate-ping"
                    style={{ animationDuration: '2s' }}
                  />
                  <span className="absolute inset-1.5 rounded-full border-2 border-dashed border-[#008B9A]/45 animate-spin" style={{ animationDuration: '6s' }} />
                  <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[#003B5C] via-[#008B9A] to-[#18B6A8] shadow-md shadow-teal-500/25 flex items-center justify-center">
                    <svg
                      viewBox="0 0 32 32"
                      className="w-7 h-7 text-white drop-shadow-[0_0_6px_rgba(92,225,230,0.85)] animate-pulse"
                      fill="none"
                      aria-hidden="true"
                    >
                      <rect x="13" y="4" width="6" height="24" rx="2" fill="currentColor" />
                      <rect x="4" y="13" width="24" height="6" rx="2" fill="currentColor" />
                    </svg>
                  </div>
                </div>
                <div className="space-y-1.5 max-w-md">
                  <p className="text-base font-extrabold text-[#003B5C]">
                    Mapping trusted care around {isGpsMode ? 'your GPS location' : `PIN ${activePin}`}...
                  </p>
                  <p className="text-xs text-[#3B556E]">
                    Scanning nearby pharmacies, clinics, nursing homes & hospitals in real time
                  </p>
                  <p className="text-xs font-bold text-[#008B9A] pt-1">
                    {careSearchStatus || 'Validating PIN coordinates & checking live healthcare networks...'}
                  </p>
                </div>
              </div>
            </div>
          ) : displayedFacilities.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-300/80 text-center space-y-3">
              <>
                  {!hasActiveLocation && !careSearchStatus ? (
                    <>
                      <p className="text-base font-extrabold text-[#003B5C]">
                        Enter any 6-digit Indian PIN code or use Device GPS
                      </p>
                      <p className="text-xs text-[#3B556E] max-w-md mx-auto">
                        Search nearby pharmacies, clinics, nursing homes & hospitals anywhere in India using live OpenStreetMap and the National Hospital Directory.
                      </p>
                      <button
                        type="button"
                        onClick={onUseGps}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold transition"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#5CE1E6]" />
                        Use My Current Location (GPS)
                      </button>
                    </>
                  ) : careSearchStatus &&
                  (/not found|valid 6-digit/i.test(careSearchStatus)) &&
                  allFacilities.length === 0 ? (
                    <>
                      <p className="text-sm font-extrabold text-amber-800">
                        {careSearchStatus}
                      </p>
                      <p className="text-xs text-[#3B556E]">
                        You can enter another 6-digit Indian PIN above or locate nearby care with Device GPS.
                      </p>
                      <button
                        type="button"
                        onClick={onUseGps}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold transition"
                      >
                        <Navigation className="w-3.5 h-3.5 text-[#5CE1E6]" />
                        Use Device GPS Instead
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-bold text-[#003B5C]">
                        {categoryFilter === 'pharmacy' && counts.pharmacies === 0
                          ? `0 pharmacies are mapped on free OpenStreetMap within ${pharmacyRadiusKm} km of ${isGpsMode ? 'your GPS location' : `PIN ${activePin}`}.`
                          : allFacilities.length > 0
                          ? `0 facilities matched the current filter, though ${allFacilities.length} facilities were retrieved for this PIN.`
                          : 'No facilities matched the current filter combination.'}
                      </p>
                      <p className="text-xs text-[#3B556E]">
                        {categoryFilter === 'pharmacy' && counts.pharmacies === 0
                          ? 'Because OpenStreetMap is volunteer-mapped, smaller towns often have incomplete pharmacy coverage. Expand the search radius or open live Google Maps for complete local pharmacy storefronts.'
                          : 'Try resetting filters, increasing the pharmacy radius, or opening live Google Maps results on the right.'}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        {categoryFilter === 'pharmacy' && counts.pharmacies === 0 && pharmacyRadiusKm < 15 && (
                          <button
                            type="button"
                            onClick={() => {
                              setPharmacyRadiusKm(15);
                              onRadiusChange(15);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
                          >
                            Expand Pharmacy Radius to 15 km
                          </button>
                        )}
                        {categoryFilter === 'pharmacy' && counts.pharmacies === 0 && (
                          <a
                            href={`https://www.google.com/maps/search/${encodeURIComponent(
                              `pharmacy near ${mapLocationQuery}`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#003B5C] hover:bg-[#0A4D68] text-white text-xs font-bold transition"
                          >
                            Open Live Google Maps Pharmacies <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {allFacilities.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setCategoryFilter('all');
                              setSpecialtyFilter('All Specialties');
                              setCashlessOnly(false);
                              setTpaSchemeFilter('all');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#003B5C] text-xs font-bold transition"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Show All {allFacilities.length} Retrieved Facilities
                          </button>
                        )}
                      </div>
                    </>
                  )}
              </>
            </div>
          ) : (
            displayedFacilities.slice(0, 80).map((fac) => (
              <div
                key={fac.id}
                className="bg-white p-5 rounded-2xl border border-slate-300/90 hover:border-[#008B9A] transition shadow-2xs space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                          fac.type === 'Pharmacy'
                            ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                            : fac.type === 'Nursing Home'
                            ? 'bg-indigo-50 text-indigo-900 border border-indigo-200'
                            : 'bg-teal-50 text-[#003B5C]'
                        }`}
                      >
                        {fac.type}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#3B556E] text-[11px] font-semibold">
                        {fac.source}
                      </span>
                      {fac.verified && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified Registry
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-base text-[#003B5C]">{fac.name}</h3>
                    <p className="text-xs text-[#3B556E] mt-0.5">{fac.locality}</p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="px-2.5 py-1 rounded-xl bg-[#F4F9FB] border border-slate-200 text-[#003B5C] text-xs font-extrabold">
                      {fac.distanceKm !== null ? `~${fac.distanceKm} km` : fac.pincode ? `PIN ${fac.pincode}` : 'Local'}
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
          {displayedFacilities.length > 80 && (
            <p className="text-center text-xs font-semibold text-[#3B556E] py-2">
              Showing top 80 of {displayedFacilities.length} matched facilities (narrow filters to view more).
            </p>
          )}
        </div>

        <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-300/80 space-y-3 shadow-2xs sticky top-24">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#003B5C]">
              Live Map View — {isGpsMode ? 'GPS Location' : activePin ? `PIN ${activePin}` : 'India'}
            </h3>
            <a
              href={`https://www.google.com/maps/search/${encodeURIComponent(
                hasActiveLocation ? `${mapQueryLabel} near ${mapLocationQuery}` : `${mapQueryLabel} in India`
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
                hasActiveLocation ? `${mapQueryLabel} near ${mapLocationQuery}` : 'India'
              )}&z=${hasActiveLocation ? 13 : 5}&output=embed`}
            />
          </div>
          <p className="text-[11px] text-[#3B556E]">
            Lists combine free OpenStreetMap community data & built-in hospital records (no API key needed). Because smaller local pharmacy branches are sometimes unmapped on OpenStreetMap, use the live Google Maps view above for full storefront coverage. Always verify emergency bed or medicine availability by phone before travel.
          </p>
        </div>
      </div>
    </div>
  );
}
