import React from 'react';
import { motion } from 'framer-motion';

/* Zero-orange botanical prism confetti fountain with confidence-interval rings */
const PRISM_PALETTE = [
  'var(--accent-jade)',
  'var(--accent-sky)',
  'var(--accent-iris)',
  'var(--accent-rose)',
  '#7BDCC4',
  '#B6BAFF',
];

const SPARKS = Array.from({ length: 24 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 24 + (i % 2 === 0 ? -0.06 : 0.06);
  const dist = 42 + (i % 4) * 18;
  const shape = i % 3 === 0 ? 'diamond' : i % 3 === 1 ? 'ribbon' : 'dot';
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - (i % 2 === 0 ? 12 : 0),
    rot: (i * 47) % 360,
    color: PRISM_PALETTE[i % PRISM_PALETTE.length],
    size: shape === 'ribbon' ? 10 : shape === 'diamond' ? 7 : 6,
    shape,
  };
});

export const ConfettiBurst: React.FC<{ burstKey: number }> = ({ burstKey }) => {
  if (burstKey === 0) return null;
  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible flex items-center justify-center z-30"
    >
      {/* 1σ, 2σ expanding confidence rings */}
      <motion.span
        initial={{ scale: 0.25, opacity: 0.9 }}
        animate={{ scale: 2.3, opacity: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-12 h-12 rounded-full border-2"
        style={{ borderColor: 'var(--accent-jade)' }}
      />
      <motion.span
        initial={{ scale: 0.2, opacity: 0.75 }}
        animate={{ scale: 3.1, opacity: 0 }}
        transition={{ duration: 0.85, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-12 h-12 rounded-full border border-dashed"
        style={{ borderColor: 'var(--accent-iris)' }}
      />
      {SPARKS.map((sp) => (
        <motion.span
          key={sp.id}
          initial={{ x: 0, y: 0, scale: 1.15, opacity: 1, rotate: 0 }}
          animate={{ x: sp.x, y: sp.y, scale: 0.15, opacity: 0, rotate: sp.rot }}
          transition={{ duration: 0.82 + (sp.id % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="absolute"
          style={{
            width: sp.shape === 'ribbon' ? sp.size : sp.size,
            height: sp.shape === 'ribbon' ? 4 : sp.size,
            borderRadius: sp.shape === 'dot' ? '9999px' : '2px',
            backgroundColor: sp.color,
            boxShadow: `0 0 10px ${sp.color}`,
          }}
        />
      ))}
    </div>
  );
};
