import React, { useEffect, useRef, useState } from 'react';
import RBSpotlightCard from './bits/SpotlightCard';

export type GlassTone = 'jade' | 'iris' | 'sky' | 'rose';

interface GlassCardProps {
  children: React.ReactNode;
  tone?: GlassTone;
  className?: string;
  onClick?: () => void;
  ambient?: boolean;
  tilt?: boolean;
  maxTilt?: number;
  sheen?: boolean;
  sheenDelay?: number;
  proximity?: number;
  style?: React.CSSProperties;
}

const SPOT_COLOR: Record<GlassTone, string> = {
  jade: 'var(--accent-jade)',
  iris: 'var(--accent-iris)',
  sky: 'var(--accent-sky)',
  rose: 'var(--accent-rose)',
};

const SPOT_SOFT: Record<GlassTone, string> = {
  jade: 'var(--accent-jade-soft)',
  iris: 'var(--accent-iris-soft)',
  sky: 'var(--accent-sky-soft)',
  rose: 'var(--accent-rose-soft)',
};

/**
 * Playful Opposite-Corner-Hinged 3D Frosted Glass Card!
 *
 * Physics:
 * - Approach any corner (even within `proximity` px outside the border!) ->
 *   the opposite corner becomes the pinned pivot (`transform-origin` smoothly lerped
 *   to the opposite side), and the approached corner gracefully swings BACK (-Z)
 *   around the diagonal axis with elastic spring overshoot on release.
 * - Hovering near the center gently presses the slab backward (`translateZ(-10px)`).
 * - Mobile / Touch: tapping any corner/edge dips that exact corner back around its
 *   opposite anchor, ripples softly under your finger, and springs back playfully.
 */
export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  tone = 'jade',
  className = '',
  onClick,
  ambient = false,
  tilt = true,
  maxTilt = 11.5,
  sheen = true,
  sheenDelay = 0,
  proximity = 38,
  style,
}) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const insideRef = useRef(false);
  const pressedRef = useRef(false);
  const reducedRef = useRef(false);

  // Damped spring state (supports playful elastic overshoot!)
  const springRef = useRef({
    rx: 0, ry: 0, tz: 0, ox: 50, oy: 50,
    vrx: 0, vry: 0, vtz: 0,
    trx: 0, try_: 0, ttz: 0, tox: 50, toy: 50,
  });

  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [ripple, setRipple] = useState<{ id: number; x: number; y: number } | null>(null);

  const runSpring = () => {
    const el = outerRef.current;
    if (!el) {
      rafRef.current = 0;
      return;
    }
    const s = springRef.current;

    // Lively spring constants: playful crisp recoil with subtle overshoot!
    const stiffness = insideRef.current || pressedRef.current ? 0.22 : 0.19;
    const damping = insideRef.current || pressedRef.current ? 0.68 : 0.66;

    s.vrx = (s.vrx + (s.trx - s.rx) * stiffness) * damping;
    s.vry = (s.vry + (s.try_ - s.ry) * stiffness) * damping;
    s.vtz = (s.vtz + (s.ttz - s.tz) * stiffness) * damping;

    s.rx += s.vrx;
    s.ry += s.vry;
    s.tz += s.vtz;
    // Lerp transform-origin smoothly so pivoting shifts organically with zero jump
    s.ox += (s.tox - s.ox) * 0.22;
    s.oy += (s.toy - s.oy) * 0.22;

    const rest =
      Math.abs(s.trx - s.rx) < 0.03 &&
      Math.abs(s.try_ - s.ry) < 0.03 &&
      Math.abs(s.ttz - s.tz) < 0.08 &&
      Math.abs(s.vrx) < 0.03 &&
      Math.abs(s.vry) < 0.03 &&
      Math.abs(s.vtz) < 0.08;

    if (rest && s.trx === 0 && s.try_ === 0 && s.ttz === 0) {
      s.rx = 0; s.ry = 0; s.tz = 0; s.ox = 50; s.oy = 50;
      s.vrx = 0; s.vry = 0; s.vtz = 0;
      el.style.transform = '';
      el.style.transformOrigin = '50% 50%';
      // Clear directional shadow offset
      el.style.setProperty('--tilt-sx', '0px');
      el.style.setProperty('--tilt-sy', '0px');
      rafRef.current = 0;
      return;
    }

    el.style.transformOrigin = `${s.ox.toFixed(1)}% ${s.oy.toFixed(1)}%`;
    el.style.transform = `perspective(560px) translate3d(0, 0, ${s.tz.toFixed(2)}px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
    // Dynamic shadow drifts opposite to the receding corner for real depth cue
    el.style.setProperty('--tilt-sx', `${(-s.ry * 0.9).toFixed(1)}px`);
    el.style.setProperty('--tilt-sy', `${(s.rx * 0.9).toFixed(1)}px`);

    rafRef.current = window.requestAnimationFrame(runSpring);
  };

  const wake = () => {
    if (reducedRef.current) return;
    if (!rafRef.current) {
      rafRef.current = window.requestAnimationFrame(runSpring);
    }
  };

  const applyCornerForce = (clientX: number, clientY: number, force = 1, isPress = false) => {
    const el = outerRef.current;
    if (!el || !tilt || reducedRef.current) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = Math.max(-1.15, Math.min(1.15, ((clientX - rect.left) / rect.width - 0.5) * 2));
    const py = Math.max(-1.15, Math.min(1.15, ((clientY - rect.top) / rect.height - 0.5) * 2));
    const clPx = Math.max(-1, Math.min(1, px));
    const clPy = Math.max(-1, Math.min(1, py));

    const s = springRef.current;
    // OPPOSITE corner is the pinned anchor (基点)!
    // Hovering top-right (+1, -1) -> origin anchors bottom-left (0%, 100%)
    s.tox = 50 - clPx * 50;
    s.toy = 50 - clPy * 50;

    // CSS 3D right-hand rule:
    //   rotateX(+θ) sends TOP edge BACK (-Z)
    //   rotateY(+φ) sends RIGHT edge BACK (-Z)
    // Therefore approaching ANY corner dips THAT EXACT CORNER backward along the diagonal!
    const angle = maxTilt * force * (isPress ? 1.28 : 1);
    s.trx = -clPy * angle;
    s.try_ = clPx * angle;

    // Gentle backward recession right under the cursor (more pronounced near center or press)
    const distFromCenter = Math.min(1, Math.hypot(clPx, clPy) / Math.SQRT2);
    s.ttz = (isPress ? -14 : -4 - (1 - distFromCenter) * 7) * force;
    wake();
  };

  const release = () => {
    const s = springRef.current;
    s.trx = 0;
    s.try_ = 0;
    s.ttz = 0;
    s.tox = 50;
    s.toy = 50;
    wake();
  };

  // Global mouse proximity anticipation: corner leans back playfully EVEN BEFORE cursor crosses border!
  useEffect(() => {
    reducedRef.current = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!tilt || reducedRef.current) return;

    const onGlobalPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = outerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Skip cards far offscreen quickly
      if (rect.bottom < -proximity || rect.top > window.innerHeight + proximity) return;

      const dx = Math.max(rect.left - e.clientX, 0, e.clientX - rect.right);
      const dy = Math.max(rect.top - e.clientY, 0, e.clientY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      // Hysteresis prevents edge flicker as the approached corner recedes under the cursor
      const enterHit = insideRef.current ? dist <= 8 : dist === 0;
      if (enterHit) {
        if (!insideRef.current) {
          insideRef.current = true;
          setHovered(true);
        }
        applyCornerForce(e.clientX, e.clientY, 1, pressedRef.current);
      } else if (dist < proximity) {
        // Magnetic anticipation! Softly dip the nearest corner as mouse approaches!
        const falloff = 1 - dist / proximity;
        const eased = falloff * falloff;
        if (insideRef.current) {
          insideRef.current = false;
          setHovered(false);
        }
        applyCornerForce(e.clientX, e.clientY, eased * 0.58, false);
      } else if (insideRef.current || springRef.current.trx !== 0 || springRef.current.try_ !== 0 || springRef.current.ttz !== 0) {
        insideRef.current = false;
        setHovered(false);
        release();
      }
    };

    const onWindowLeave = () => {
      insideRef.current = false;
      pressedRef.current = false;
      setHovered(false);
      setPressed(false);
      release();
    };

    window.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
    window.addEventListener('pointerleave', onWindowLeave);
    return () => {
      window.removeEventListener('pointermove', onGlobalPointerMove);
      window.removeEventListener('pointerleave', onWindowLeave);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tilt, maxTilt, proximity]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedRef.current) return;
    const el = outerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    pressedRef.current = true;
    setPressed(true);
    setRipple({ id: Date.now(), x: lx, y: ly });
    window.setTimeout(() => setRipple((prev) => (prev && Date.now() - prev.id >= 580 ? null : prev)), 640);

    // Works identically for mouse AND mobile touch finger!
    applyCornerForce(e.clientX, e.clientY, 1, true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pressedRef.current = false;
    setPressed(false);
    if (e.pointerType === 'mouse' && insideRef.current) {
      applyCornerForce(e.clientX, e.clientY, 1, false);
    } else {
      // On touch release, give a playful little flick rebound back to neutral!
      const s = springRef.current;
      s.vrx *= 0.85;
      s.vry *= 0.85;
      release();
    }
  };

  const handlePointerCancel = () => {
    pressedRef.current = false;
    insideRef.current = false;
    setPressed(false);
    setHovered(false);
    release();
  };

  const overflowVisible = className.includes('overflow-visible');

  const glassVars: React.CSSProperties = {
    ['--spotlight-card-surface' as string]: 'var(--bg-surface)',
    ['--spotlight-card-shadow' as string]: 'var(--shadow-card)',
    ['--sheen-delay' as string]: `${sheenDelay}s`,
    backdropFilter: 'blur(26px) saturate(170%)',
    WebkitBackdropFilter: 'blur(26px) saturate(170%)',
    border: '1px solid var(--border-glass)',
    ...style,
  };

  return (
    <div
      ref={outerRef}
      data-hovered={hovered ? 'true' : 'false'}
      data-pressed={pressed ? 'true' : 'false'}
      data-ambient-sheen={sheen && ambient ? 'true' : 'false'}
      data-tilt-enabled={tilt ? 'true' : 'false'}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={`glass-tilt-shell rounded-glass relative ${overflowVisible ? '' : 'overflow-hidden'} ${className.includes('h-full') ? 'h-full' : ''}`}
      style={{
        ['--sheen-delay' as string]: `${sheenDelay}s`,
        willChange: tilt ? 'transform, transform-origin' : undefined,
      }}
    >
      <RBSpotlightCard
        spotlightColor={SPOT_COLOR[tone]}
        intensity={0.32}
        spotlightSize={290}
        softness={0.76}
        borderGlow={0.95}
        proximity={100}
        smoothing={0.24}
        ambient={ambient}
        flare={false}
        onClick={onClick}
        className={`!p-0 ${className}`}
        style={glassVars}
      >
        {sheen && !overflowVisible && <span className="glass-sheen-layer" aria-hidden="true" />}
        {ripple && !overflowVisible && (
          <span
            key={ripple.id}
            className="glass-tap-ripple"
            aria-hidden="true"
            style={{
              left: ripple.x,
              top: ripple.y,
              background: `radial-gradient(circle, ${SPOT_SOFT[tone]} 0%, transparent 72%)`,
            }}
          />
        )}
        <div className="relative z-10 h-full">{children}</div>
      </RBSpotlightCard>
    </div>
  );
};
