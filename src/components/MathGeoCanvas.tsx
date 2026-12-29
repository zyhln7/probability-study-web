import React, { useEffect, useRef } from 'react';
import { ThemeMode } from './ThemeToggle';

export type GeoArtMode = 'gaussian' | 'galton' | 'montecarlo' | 'lissajous' | 'spiral';

interface MathGeoCanvasProps {
  mode: GeoArtMode;
  theme: ThemeMode;
  onReadout?: (text: string) => void;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  life: number;
}

interface Ball {
  row: number;
  col: number;
  prog: number;
  targetDir: number;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  done: boolean;
  colorIdx: number;
}

interface Dart {
  nx: number;
  ny: number;
  inside: boolean;
  age: number;
}

const GALTON_ROWS = 8;

/**
 * 5-Mode Luminous Probability & Geometry Art Stage (zero orange!).
 * Every single visual encodes genuine Probability & Statistics mathematics:
 *  - gaussian: Bivariate density ridge contours f(x; μ, σ)
 *  - galton: Real falling Binomial B(8, 0.5) Galton Board converging to bell histogram
 *  - montecarlo: Random Uniform darts estimating π = 4k / N
 *  - lissajous: Harmonic phase curves x=sin(2t+φ), y=sin(3t)
 *  - spiral: Logarithmic Fibonacci spiral & phyllotaxis nodes
 */
export const MathGeoCanvas: React.FC<MathGeoCanvasProps> = ({
  mode,
  theme,
  onReadout,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<GeoArtMode>(mode);
  const themeRef = useRef<ThemeMode>(theme);
  const readoutRef = useRef(onReadout);
  modeRef.current = mode;
  themeRef.current = theme;
  readoutRef.current = onReadout;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let t = 0;
    let lastReport = 0;
    const pointer = { nx: 0, ny: 0 };
    const ripples: Ripple[] = [];

    // Galton board state
    let bins = new Array(GALTON_ROWS + 1).fill(0);
    let balls: Ball[] = [];
    let totalSettled = 0;
    let spawnTimer = 0;

    // Monte Carlo π state
    let darts: Dart[] = [];
    let insideCount = 0;
    let mcTotal = 0;

    const getGaltonGeometry = () => {
      const topY = h * 0.14;
      const spacingY = Math.min(28, (h * 0.44) / GALTON_ROWS);
      const spacingX = Math.min(34, (w * 0.72) / (GALTON_ROWS + 1));
      const baseX = w / 2;
      const floorY = h * 0.88;
      const pegPos = (row: number, col: number) => ({
        x: baseX + (col - row / 2) * spacingX,
        y: topY + row * spacingY,
      });
      return { topY, spacingY, spacingX, baseX, floorY, pegPos };
    };

    const spawnBall = () => {
      if (balls.length > 42) return;
      const { pegPos } = getGaltonGeometry();
      const start = pegPos(0, 0);
      const dir = Math.random() < 0.5 ? 0 : 1;
      const next = pegPos(1, dir);
      balls.push({
        row: 0,
        col: 0,
        prog: 0,
        targetDir: dir,
        x: start.x,
        y: start.y - 14,
        fromX: start.x,
        fromY: start.y - 14,
        toX: next.x,
        toY: next.y,
        done: false,
        colorIdx: Math.floor(Math.random() * 4),
      });
    };

    const addDarts = (count: number) => {
      for (let i = 0; i < count; i++) {
        const nx = Math.random() * 2 - 1;
        const ny = Math.random() * 2 - 1;
        const inside = nx * nx + ny * ny <= 1;
        if (inside) insideCount += 1;
        mcTotal += 1;
        darts.push({ nx, ny, inside, age: 0 });
      }
      if (darts.length > 1400) {
        darts = darts.slice(darts.length - 1400);
      }
    };

    // Pre-seed Monte Carlo & Galton so first paint is lush & alive!
    addDarts(180);
    for (let i = 0; i < 65; i++) {
      let col = 0;
      for (let r = 0; r < GALTON_ROWS; r++) if (Math.random() < 0.5) col++;
      bins[col] += 1;
      totalSettled += 1;
    }

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = parent.clientWidth;
      h = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      pointer.ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        ripples.push({ x, y, r: 6, life: 1 });
        if (modeRef.current === 'galton') {
          if (totalSettled > 420) {
            bins = new Array(GALTON_ROWS + 1).fill(0);
            totalSettled = 0;
          }
          for (let i = 0; i < 8; i++) spawnBall();
        } else if (modeRef.current === 'montecarlo') {
          if (mcTotal > 3200) {
            darts = [];
            insideCount = 0;
            mcTotal = 0;
          }
          addDarts(90);
        }
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);

    const drawGrid = (isDark: boolean) => {
      ctx.lineWidth = 1;
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(37,124,163,0.065)';
      ctx.beginPath();
      const step = 36;
      for (let x = (w / 2) % step; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = (h / 2) % step; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();

      ctx.strokeStyle = isDark ? 'rgba(90,200,245,0.16)' : 'rgba(33,120,101,0.14)';
      ctx.beginPath();
      ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
      ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
      ctx.stroke();
    };

    const render = (now: number) => {
      const isDark = themeRef.current === 'dark';
      const curMode = modeRef.current;
      t += 0.016;

      // Zero-orange Botanical Prism RGB tokens
      const jade = isDark ? '79, 209, 178' : '33, 120, 101';
      const sky = isDark ? '90, 200, 245' : '34, 121, 163';
      const iris = isDark ? '156, 162, 255' : '89, 95, 184';
      const rose = isDark ? '242, 143, 179' : '180, 77, 115';
      const palette = [jade, sky, iris, rose];

      ctx.clearRect(0, 0, w, h);
      drawGrid(isDark);

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.37;

      if (curMode === 'gaussian') {
        const layers = 16;
        const sigma = 0.72 + (pointer.ny + 1) * 0.28;
        const shiftX = pointer.nx * 0.75;
        const fillBase = isDark ? 'rgba(11, 16, 25, 0.55)' : 'rgba(255, 255, 255, 0.42)';

        for (let l = 0; l < layers; l++) {
          const frac = l / (layers - 1);
          const baseY = h * (0.20 + frac * 0.58);
          const amp = h * (0.125 + 0.055 * Math.sin(t * 1.0 + l * 0.42));
          const mu = shiftX * Math.sin(frac * Math.PI) + 0.52 * Math.sin(t * 0.8 + l * 0.30);

          ctx.beginPath();
          const steps = 104;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const x = w * (0.05 + u * 0.90);
            const gx = -3.4 + u * 6.8;
            const pdf = Math.exp(-0.5 * ((gx - mu) / (sigma + frac * 0.30)) ** 2);
            const wave = 0.06 * Math.sin(gx * 2.6 - t * 1.4 + l * 0.4) * pdf;
            const y = baseY - (pdf + wave) * amp;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }

          ctx.lineTo(w * 0.95, baseY + 26);
          ctx.lineTo(w * 0.05, baseY + 26);
          ctx.closePath();

          const gFill = ctx.createLinearGradient(0, baseY - amp, 0, baseY + 10);
          gFill.addColorStop(0, `rgba(${palette[l % 4]}, ${isDark ? 0.22 : 0.16})`);
          gFill.addColorStop(1, fillBase);
          ctx.fillStyle = gFill;
          ctx.fill();

          const strokeGrad = ctx.createLinearGradient(w * 0.05, 0, w * 0.95, 0);
          strokeGrad.addColorStop(0, `rgba(${jade}, ${0.38 + frac * 0.48})`);
          strokeGrad.addColorStop(0.5, `rgba(${sky}, ${0.55 + frac * 0.42})`);
          strokeGrad.addColorStop(1, `rgba(${iris}, ${0.42 + frac * 0.48})`);
          ctx.strokeStyle = strokeGrad;
          ctx.lineWidth = l === 7 || l === 8 ? 2.4 : 1.3;
          ctx.stroke();
        }

        const bx = cx + shiftX * (w * 0.14);
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = `rgba(${rose}, 0.58)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx, h * 0.08); ctx.lineTo(bx, h * 0.92);
        ctx.stroke();
        ctx.setLineDash([]);

        if (now - lastReport > 140 && readoutRef.current) {
          lastReport = now;
          readoutRef.current(`μ = ${shiftX.toFixed(2)}   σ = ${sigma.toFixed(2)}`);
        }
      } else if (curMode === 'galton') {
        const { spacingY, spacingX, floorY, pegPos } = getGaltonGeometry();
        spawnTimer += 1;
        if (spawnTimer >= 12) {
          spawnTimer = 0;
          spawnBall();
          if (totalSettled > 420) {
            bins = new Array(GALTON_ROWS + 1).fill(0);
            totalSettled = 0;
          }
        }

        // Draw pegs lattice
        for (let r = 0; r < GALTON_ROWS; r++) {
          for (let c = 0; c <= r; c++) {
            const p = pegPos(r, c);
            ctx.fillStyle = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(31,56,68,0.18)';
            ctx.beginPath(); ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = `rgba(${palette[(r + c) % 4]}, 0.72)`;
            ctx.beginPath(); ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2); ctx.fill();
          }
        }

        // Advance and render balls
        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          b.prog += 0.14;
          if (b.prog >= 1) {
            b.row += 1;
            b.col += b.targetDir;
            b.prog = 0;
            if (b.row >= GALTON_ROWS) {
              bins[b.col] += 1;
              totalSettled += 1;
              balls.splice(i, 1);
              continue;
            }
            const cur = pegPos(b.row, b.col);
            b.targetDir = Math.random() < 0.5 ? 0 : 1;
            const nxt = pegPos(b.row + 1, b.col + b.targetDir);
            b.fromX = cur.x; b.fromY = cur.y;
            b.toX = nxt.x; b.toY = nxt.y;
          }
          const e = b.prog;
          b.x = b.fromX + (b.toX - b.fromX) * e;
          b.y = b.fromY + (b.toY - b.fromY) * e - Math.sin(e * Math.PI) * 5;
          const rgb = palette[b.colorIdx];
          ctx.fillStyle = `rgba(${rgb}, 0.28)`;
          ctx.beginPath(); ctx.arc(b.x, b.y, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(${rgb}, 1)`;
          ctx.beginPath(); ctx.arc(b.x, b.y, 3.8, 0, Math.PI * 2); ctx.fill();
        }

        // Draw accumulated histogram bars + Binomial curve overlay
        const maxBin = Math.max(...bins, 10);
        const maxBarH = h * 0.28;
        ctx.beginPath();
        for (let k = 0; k <= GALTON_ROWS; k++) {
          const px = pegPos(GALTON_ROWS, k).x;
          const barH = (bins[k] / maxBin) * maxBarH;
          const bw = spacingX * 0.68;
          const barGrad = ctx.createLinearGradient(0, floorY - barH, 0, floorY);
          barGrad.addColorStop(0, `rgba(${palette[k % 4]}, 0.85)`);
          barGrad.addColorStop(1, `rgba(${sky}, 0.28)`);
          ctx.fillStyle = barGrad;
          ctx.beginPath();
          ctx.roundRect(px - bw / 2, floorY - barH, bw, Math.max(2, barH), [5, 5, 2, 2]);
          ctx.fill();

          if (k === 0) ctx.moveTo(px, floorY - barH);
          else ctx.lineTo(px, floorY - barH);
        }

        // Theoretical Gaussian limit line
        const peakH = maxBarH * 0.94;
        ctx.strokeStyle = `rgba(${rose}, 0.82)`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const u = i / 80;
          const kVal = u * GALTON_ROWS;
          const px = pegPos(GALTON_ROWS, 0).x + kVal * spacingX;
          const g = Math.exp(-0.5 * ((kVal - GALTON_ROWS / 2) / Math.sqrt(GALTON_ROWS * 0.25)) ** 2);
          const py = floorY - g * peakH;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Baseline
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(31,56,68,0.16)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pegPos(GALTON_ROWS, 0).x - spacingX * 0.6, floorY);
        ctx.lineTo(pegPos(GALTON_ROWS, GALTON_ROWS).x + spacingX * 0.6, floorY);
        ctx.stroke();
        void spacingY;

        if (now - lastReport > 140 && readoutRef.current) {
          lastReport = now;
          readoutRef.current(`B(${GALTON_ROWS}, 0.5)   N = ${totalSettled}`);
        }
      } else if (curMode === 'montecarlo') {
        const box = Math.min(w, h) * 0.72;
        const left = cx - box / 2;
        const top = cy - box / 2;

        if (mcTotal < 3200) addDarts(5);

        // Square domain [-1, 1]²
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(31,56,68,0.16)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(left, top, box, box);

        // Unit circle
        ctx.fillStyle = `rgba(${jade}, ${isDark ? 0.08 : 0.06})`;
        ctx.beginPath();
        ctx.arc(cx, cy, box / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${jade}, 0.62)`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Darts
        for (let i = 0; i < darts.length; i++) {
          const d = darts[i];
          d.age = Math.min(1, d.age + 0.08);
          const x = cx + d.nx * (box / 2);
          const y = cy + d.ny * (box / 2);
          const r = d.age < 1 ? 3.5 : 2.3;
          ctx.fillStyle = d.inside ? `rgba(${jade}, 0.85)` : `rgba(${iris}, 0.55)`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        const estPi = mcTotal > 0 ? (4 * insideCount) / mcTotal : 0;
        if (now - lastReport > 140 && readoutRef.current) {
          lastReport = now;
          readoutRef.current(`π̂ = ${estPi.toFixed(4)}   N = ${mcTotal}`);
        }
      } else if (curMode === 'lissajous') {
        const phase = t * 0.9 + pointer.nx * Math.PI;
        const bFreq = 3 + Math.round((pointer.ny + 1) * 1.0);
        const aFreq = 2;

        const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, scale * 1.15);
        bgGrad.addColorStop(0, `rgba(${sky}, ${isDark ? 0.14 : 0.12})`);
        bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bgGrad;
        ctx.beginPath(); ctx.arc(cx, cy, scale * 1.15, 0, Math.PI * 2); ctx.fill();

        const curves = 8;
        for (let c = 0; c < curves; c++) {
          const offset = c * 0.16;
          ctx.beginPath();
          for (let i = 0; i <= 300; i++) {
            const u = (Math.PI * 2 * i) / 300;
            const x = cx + Math.sin(aFreq * u + phase + offset) * scale * (0.94 - c * 0.045);
            const y = cy + Math.sin(bFreq * u + offset * 0.42) * scale * (0.94 - c * 0.045);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(${palette[c % 4]}, ${(0.92 - c * 0.08).toFixed(2)})`;
          ctx.lineWidth = c === 0 ? 2.4 : 1.25;
          ctx.stroke();
        }

        const trU = t * 1.4;
        const tx = cx + Math.sin(aFreq * trU + phase) * scale * 0.94;
        const ty = cy + Math.sin(bFreq * trU) * scale * 0.94;
        ctx.fillStyle = `rgba(${jade}, 0.28)`;
        ctx.beginPath(); ctx.arc(tx, ty, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(${jade}, 1)`;
        ctx.beginPath(); ctx.arc(tx, ty, 4.8, 0, Math.PI * 2); ctx.fill();

        if (now - lastReport > 140 && readoutRef.current) {
          lastReport = now;
          readoutRef.current(`ω = ${aFreq}:${bFreq}   φ = ${((phase % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)).toFixed(2)} rad`);
        }
      } else {
        const rot = t * 0.36 + pointer.nx * 1.1;
        const spread = 1 + pointer.ny * 0.12;
        const count = 160;
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        ctx.beginPath();
        for (let i = 0; i < 180; i++) {
          const ang = i * 0.14 + rot;
          const rad = Math.min(scale * 1.15, 4 * Math.exp(0.115 * i * 0.36) * spread);
          const x = cx + Math.cos(ang) * rad;
          const y = cy + Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        const spGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.16);
        spGrad.addColorStop(0, `rgba(${jade}, 0.92)`);
        spGrad.addColorStop(0.5, `rgba(${sky}, 0.72)`);
        spGrad.addColorStop(1, `rgba(${iris}, 0.34)`);
        ctx.strokeStyle = spGrad;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        for (let n = 1; n <= count; n++) {
          const ang = n * goldenAngle + rot * 0.72;
          const rad = Math.sqrt(n / count) * scale * 1.06 * spread;
          const x = cx + Math.cos(ang) * rad;
          const y = cy + Math.sin(ang) * rad;
          const size = 2.0 + (n / count) * 3.6 + Math.sin(t * 2 + n * 0.25) * 0.7;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1.2, size), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${palette[n % 4]}, ${(0.42 + 0.52 * (n / count)).toFixed(2)})`;
          ctx.fill();
        }

        if (now - lastReport > 140 && readoutRef.current) {
          lastReport = now;
          readoutRef.current(`φ = 1.618   α = 137.5°   n = ${count}`);
        }
      }

      // Click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 4.2;
        rp.life -= 0.024;
        if (rp.life <= 0) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${sky}, ${(rp.life * 0.65).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      raf = window.requestAnimationFrame(render);
    };

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) render(0);
    else raf = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="w-full h-full block cursor-crosshair" />;
};
