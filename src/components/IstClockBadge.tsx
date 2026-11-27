import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { getISTTimeContext } from '../utils/geoAndClock';

/**
 * Isolated IST Clock badge so the 1-second timer never re-renders the entire App tree.
 */
export function IstClockBadge({ variant = 'header' }: { variant?: 'header' | 'careBanner' }) {
  const [istTime, setIstTime] = useState(() => getISTTimeContext());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIstTime(getISTTimeContext());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (variant === 'careBanner') {
    return (
      <div
        className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
          istTime.isOffHours
            ? 'bg-amber-50 border-amber-300 text-amber-900'
            : 'bg-teal-50 border-teal-200 text-[#003B5C]'
        }`}
      >
        <Clock className="w-4 h-4 shrink-0" />
        <span>
          IST {istTime.formatted} — {istTime.windowLabel}
        </span>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-teal-200 font-semibold">
      <Clock className="w-3.5 h-3.5" />
      IST: {istTime.formatted}
    </span>
  );
}
