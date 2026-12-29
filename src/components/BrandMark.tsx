import React from 'react';

export const BrandMark: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <defs>
      <linearGradient id="prismBrandGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#247866" />
        <stop offset="0.52" stopColor="#257CA3" />
        <stop offset="1" stopColor="#5B61BA" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#prismBrandGrad)" />
    <path
      d="M10 46C18 46 21 38 24.5 28C27 21 29.5 16 32 16C34.5 16 37 21 39.5 28C43 38 46 46 54 46"
      stroke="#FFFFFF"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <line x1="10" y1="46" x2="54" y2="46" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    <circle cx="32" cy="16" r="3.6" fill="#FFFFFF" />
  </svg>
);
