import React, { useId } from 'react';

interface MedCareLogoProps {
  size?: 'sm' | 'lg';
}

export function MedCareLogo({ size = 'lg' }: MedCareLogoProps) {
  const uid = useId().replace(/:/g, '');
  const dim = size === 'lg' ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-10 h-10';

  return (
    <svg
      viewBox="12 12 96 98"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dim} shrink-0 drop-shadow-sm`}
      aria-label="MedCare Pro Logo"
    >
      <defs>
        <linearGradient
          id={`mcTealGrad-${uid}`}
          x1="15"
          y1="20"
          x2="105"
          y2="105"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#003B5C" />
          <stop offset="55%" stopColor="#008B9A" />
          <stop offset="100%" stopColor="#18B6A8" />
        </linearGradient>
        <linearGradient
          id={`mcCoralArc-${uid}`}
          x1="65"
          y1="18"
          x2="102"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#18B6A8" />
          <stop offset="55%" stopColor="#E05A47" />
          <stop offset="100%" stopColor="#F28C6F" />
        </linearGradient>
      </defs>
      {/* Crisp white rounded emblem box matching brand identity */}
      <rect x="12" y="12" width="96" height="98" rx="24" fill="#FFFFFF" />
      <path
        d="M24 44C30 26 45 17 60 17C75 17 90 26 96 44"
        stroke={`url(#mcCoralArc-${uid})`}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M32 54C26 42 36 30 48 34C54 36 58 41 60 44C62 41 66 36 72 34C84 30 94 42 88 54"
        stroke={`url(#mcTealGrad-${uid})`}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <rect x="53" y="34" width="14" height="36" rx="3" fill={`url(#mcTealGrad-${uid})`} />
      <rect x="42" y="45" width="36" height="14" rx="3" fill={`url(#mcTealGrad-${uid})`} />
      <path
        d="M60 46C52.5 46 47 51.5 47 58.5C47 67.5 60 80 60 80C60 80 73 67.5 73 58.5C73 51.5 67.5 46 60 46Z"
        fill="#FFFFFF"
        stroke="#E05A47"
        strokeWidth="3.2"
      />
      <circle cx="60" cy="58" r="4.8" fill="#008B9A" />
      <path
        d="M20 56C20 78 36 96 56 102C50 90 40 81 28 74C24 69 21 63 20 56Z"
        fill={`url(#mcTealGrad-${uid})`}
      />
      <path
        d="M100 56C100 78 84 96 64 102C70 90 80 81 92 74C96 69 99 63 100 56Z"
        fill={`url(#mcTealGrad-${uid})`}
      />
    </svg>
  );
}
