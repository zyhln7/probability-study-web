import React from 'react';
import { ChapterId } from '../data/chapters';

/* Real probability & statistics mini SVG artworks with subtle card-hover micro-motion! */

export const ChapterMotif: React.FC<{ chapterId: ChapterId; color: string; className?: string }> = ({
  chapterId,
  color,
  className = '',
}) => {
  switch (chapterId) {
    case 'events':
      return (
        <svg viewBox="0 0 88 44" fill="none" className={`math-motif ${className}`} aria-hidden="true">
          <circle className="motif-a" cx="34" cy="22" r="15" stroke={color} strokeWidth="1.6" fill={color} fillOpacity="0.10" />
          <circle className="motif-b" cx="54" cy="22" r="15" stroke="var(--accent-iris)" strokeWidth="1.6" fill="var(--accent-iris)" fillOpacity="0.10" />
          <path className="motif-pulse" d="M44 10.8a15 15 0 0 1 0 22.4a15 15 0 0 1 0-22.4Z" fill={color} fillOpacity="0.34" />
          <text x="26" y="25" fontSize="9" fill={color} className="font-mono">A</text>
          <text x="57" y="25" fontSize="9" fill="var(--accent-iris)" className="font-mono">B</text>
        </svg>
      );
    case 'rv1d':
      return (
        <svg viewBox="0 0 88 44" fill="none" className={`math-motif ${className}`} aria-hidden="true">
          <path d="M8 36 C20 36, 26 24, 34 14 C39 8, 49 8, 54 14 C62 24, 68 36, 80 36" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path className="motif-bar" d="M32 36 L32 16 C37 9, 47 8, 52 13 L52 36 Z" fill={color} fillOpacity="0.26" />
          <circle className="motif-pulse" cx="44" cy="10" r="2.8" fill={color} />
          <line x1="6" y1="36" x2="82" y2="36" stroke="var(--border-strong)" strokeWidth="1.2" />
        </svg>
      );
    case 'rv2d':
      return (
        <svg viewBox="0 0 88 44" fill="none" className={`math-motif ${className}`} aria-hidden="true">
          <g className="motif-spin" transform="rotate(-18 44 22)">
            <ellipse cx="44" cy="22" rx="30" ry="14" stroke={color} strokeOpacity="0.38" strokeWidth="1.2" />
            <ellipse cx="44" cy="22" rx="20" ry="9" stroke={color} strokeOpacity="0.62" strokeWidth="1.4" />
            <ellipse className="motif-pulse" cx="44" cy="22" rx="10" ry="4.5" fill={color} fillOpacity="0.30" stroke={color} strokeWidth="1.5" />
          </g>
          <line x1="12" y1="22" x2="76" y2="22" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 3" />
        </svg>
      );
    case 'moments':
      return (
        <svg viewBox="0 0 88 44" fill="none" className={`math-motif ${className}`} aria-hidden="true">
          <g className="motif-spin">
            <line x1="14" y1="28" x2="74" y2="28" stroke={color} strokeWidth="2" strokeLinecap="round" />
            <circle cx="24" cy="22" r="4" fill="var(--accent-sky)" fillOpacity="0.85" />
            <circle cx="38" cy="18" r="5.5" fill={color} fillOpacity="0.9" />
            <circle cx="56" cy="20" r="4.5" fill="var(--accent-iris)" fillOpacity="0.85" />
            <circle cx="68" cy="24" r="3" fill="var(--accent-rose)" fillOpacity="0.78" />
          </g>
          <polygon points="44,28 38,38 50,38" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.4" />
        </svg>
      );
    case 'limit':
      return (
        <svg viewBox="0 0 88 44" fill="none" className={`math-motif ${className}`} aria-hidden="true">
          {[14, 24, 34, 44, 54, 64].map((x, i) => {
            const h = [7, 15, 25, 25, 15, 7][i];
            return (
              <rect
                key={x}
                className="motif-bar"
                x={x}
                y={36 - h}
                width="7"
                height={h}
                rx="2"
                fill={color}
                fillOpacity={0.3 + (h / 25) * 0.55}
              />
            );
          })}
          <path d="M8 36 C20 35, 28 24, 36 12 C40 6, 48 6, 52 12 C60 24, 68 35, 80 36" stroke="var(--accent-iris)" strokeWidth="1.7" strokeDasharray="3 2" />
        </svg>
      );
    case 'inference':
      return (
        <svg viewBox="0 0 88 44" fill="none" className={`math-motif ${className}`} aria-hidden="true">
          <line x1="12" y1="22" x2="76" y2="22" stroke="var(--border-strong)" strokeWidth="1.2" />
          <rect className="motif-pulse" x="26" y="16" width="36" height="12" rx="6" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1.4" />
          <line className="motif-a" x1="26" y1="11" x2="26" y2="33" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <line className="motif-b" x1="62" y1="11" x2="62" y2="33" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <circle className="motif-pulse" cx="44" cy="22" r="4.5" fill={color} />
        </svg>
      );
  }
};

export const DistThumb: React.FC<{ id: string }> = ({ id }) => {
  const key = id.toLowerCase();
  if (key.includes('bernoulli') || key.includes('01')) {
    return (
      <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
        <line x1="4" y1="22" x2="44" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        <rect x="13" y="12" width="6" height="10" rx="2" fill="var(--accent-iris)" fillOpacity="0.65" />
        <rect x="29" y="5" width="6" height="17" rx="2" fill="var(--accent-jade)" />
      </svg>
    );
  }
  if (key.includes('binomial') || key.includes('bin')) {
    return (
      <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
        <line x1="3" y1="22" x2="45" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        {[3, 8, 14, 18, 14, 8, 3].map((h, i) => (
          <rect key={i} x={6 + i * 5.3} y={22 - h} width="3.8" height={h} rx="1" fill="var(--accent-iris)" fillOpacity={0.38 + (h / 18) * 0.62} />
        ))}
      </svg>
    );
  }
  if (key.includes('poisson') || key.includes('poi')) {
    return (
      <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
        <line x1="3" y1="22" x2="45" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        {[6, 14, 18, 15, 10, 5, 2].map((h, i) => (
          <rect key={i} x={6 + i * 5.3} y={22 - h} width="3.8" height={h} rx="1" fill="var(--accent-sky)" fillOpacity={0.38 + (h / 18) * 0.62} />
        ))}
      </svg>
    );
  }
  if (key.includes('geo')) {
    return (
      <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
        <line x1="3" y1="22" x2="45" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        {[18, 13, 9, 6, 4, 2.5].map((h, i) => (
          <rect key={i} x={7 + i * 6} y={22 - h} width="4" height={h} rx="1" fill="var(--accent-rose)" fillOpacity={0.9 - i * 0.12} />
        ))}
      </svg>
    );
  }
  if (key.includes('uniform') || key.includes('uni')) {
    return (
      <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
        <line x1="3" y1="22" x2="45" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        <rect x="11" y="7" width="26" height="15" rx="2" fill="var(--accent-sky)" fillOpacity="0.24" stroke="var(--accent-sky)" strokeWidth="1.6" />
      </svg>
    );
  }
  if (key.includes('exp')) {
    return (
      <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
        <line x1="3" y1="22" x2="45" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        <path d="M6 5 C12 13, 20 19, 43 21.5" fill="none" stroke="var(--accent-rose)" strokeWidth="2" strokeLinecap="round" />
        <path d="M6 5 C12 13, 20 19, 43 21.5 L43 22 L6 22 Z" fill="var(--accent-rose)" fillOpacity="0.18" />
      </svg>
    );
  }
  if (key.includes('chi') || key.includes('gamma')) {
    return (
      <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
        <line x1="3" y1="22" x2="45" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
        <path d="M5 22 C9 6, 15 6, 22 14 C29 20, 36 21, 44 22" fill="var(--accent-iris)" fillOpacity="0.20" stroke="var(--accent-iris)" strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 26" className="w-12 h-6 shrink-0" aria-hidden="true">
      <line x1="3" y1="22" x2="45" y2="22" stroke="var(--border-strong)" strokeWidth="1" />
      <path d="M4 22 C12 22, 16 14, 21 6 C23 3, 25 3, 27 6 C32 14, 36 22, 44 22" fill="var(--accent-jade)" fillOpacity="0.22" stroke="var(--accent-jade)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};

export const PortalSpark: React.FC<{ view: string; color: string }> = ({ view, color }) => {
  if (view === 'dashboard') return <ChapterMotif chapterId="inference" color={color} className="w-16 h-8" />;
  if (view === 'formulas') return <ChapterMotif chapterId="rv1d" color={color} className="w-16 h-8" />;
  if (view === 'explorer') return <ChapterMotif chapterId="rv2d" color={color} className="w-16 h-8" />;
  if (view === 'clt') return <ChapterMotif chapterId="limit" color={color} className="w-16 h-8" />;
  if (view === 'matrix') return <ChapterMotif chapterId="moments" color={color} className="w-16 h-8" />;
  return <ChapterMotif chapterId="events" color={color} className="w-16 h-8" />;
};
