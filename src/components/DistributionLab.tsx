import React, { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  DistributionKey,
  normalPdf,
  normalCdf,
  binomialPmf,
  binomialCdf,
  poissonPmf,
  poissonCdf,
  exponentialPdf,
  exponentialCdf,
  formatNumber,
} from '../lib/math';
import { MathFormula } from './MathFormula';
import CountUp from './bits/CountUp';
import { GlassCard } from './GlassCard';

interface DistributionLabProps {
  activeDist: DistributionKey;
  onChangeDist: (key: DistributionKey) => void;
}

const DIST_TABS: Array<{ key: DistributionKey; label: string; notation: string }> = [
  { key: 'normal', label: '正态分布', notation: 'N(μ, σ²)' },
  { key: 'binomial', label: '二项分布', notation: 'B(n, p)' },
  { key: 'poisson', label: '泊松分布', notation: 'P(λ)' },
  { key: 'exponential', label: '指数分布', notation: 'Exp(λ)' },
];

export const DistributionLab: React.FC<DistributionLabProps> = ({
  activeDist,
  onChangeDist,
}) => {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [n, setN] = useState(20);
  const [p, setP] = useState(0.45);
  const [poissonLambda, setPoissonLambda] = useState(4);
  const [expLambda, setExpLambda] = useState(1.2);
  const [rangeA, setRangeA] = useState(-1);
  const [rangeB, setRangeB] = useState(1);
  const [showCdf, setShowCdf] = useState(true);
  const [showSigmaBands, setShowSigmaBands] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const handleSelectDist = (key: DistributionKey) => {
    onChangeDist(key);
    setHoverX(null);
    if (key === 'normal') { setRangeA(Number((mu - sigma).toFixed(2))); setRangeB(Number((mu + sigma).toFixed(2))); }
    else if (key === 'binomial') { const m = n * p; const sd = Math.sqrt(n * p * (1 - p)); setRangeA(Math.max(0, Math.floor(m - sd))); setRangeB(Math.min(n, Math.ceil(m + sd))); }
    else if (key === 'poisson') { const sd = Math.sqrt(poissonLambda); setRangeA(Math.max(0, Math.floor(poissonLambda - sd))); setRangeB(Math.ceil(poissonLambda + sd)); }
    else { setRangeA(0); setRangeB(Number((1 / expLambda).toFixed(2))); }
  };

  const computed = useMemo(() => {
    if (activeDist === 'normal') {
      const xMin = -8; const xMax = 8;
      const safeA = Math.max(xMin, Math.min(rangeA, rangeB));
      const safeB = Math.min(xMax, Math.max(rangeA, rangeB));
      const pts: Array<{ x: number; pdf: number; cdf: number }> = [];
      let maxPdf = 0;
      for (let i = 0; i <= 240; i++) {
        const x = xMin + ((xMax - xMin) * i) / 240;
        const pdf = normalPdf(x, mu, sigma);
        if (pdf > maxPdf) maxPdf = pdf;
        pts.push({ x, pdf, cdf: normalCdf(x, mu, sigma) });
      }
      const prob = Math.max(0, normalCdf(safeB, mu, sigma) - normalCdf(safeA, mu, sigma));
      return {
        isDiscrete: false, xMin, xMax, sliderStep: 0.1, a: safeA, b: safeB, yMax: Math.max(maxPdf * 1.18, 0.25),
        pts, bars: [] as Array<{ k: number; pmf: number; cdf: number }>, prob, expectation: mu, variance: sigma * sigma,
        latexFormula: `f(x) = \\frac{1}{\\sqrt{2\\pi}\\cdot ${formatNumber(sigma, 2)}} \\exp\\!\\left(-\\frac{(x ${mu >= 0 ? '-' : '+'} ${formatNumber(Math.abs(mu), 2)})^2}{2 \\cdot ${formatNumber(sigma * sigma, 2)}}\\right)`,
        probLatex: `P(${formatNumber(safeA, 2)} \\le X \\le ${formatNumber(safeB, 2)}) = ${formatNumber(prob, 4)}`,
        insight: `当前阴影面积 ${(prob * 100).toFixed(2)}%；经验法则 1σ/2σ/3σ 分别占 68.27% / 95.45% / 99.73%。`,
        pdfAt: (x: number) => normalPdf(x, mu, sigma), cdfAt: (x: number) => normalCdf(x, mu, sigma),
      };
    }
    if (activeDist === 'exponential') {
      const xMin = 0; const xMax = 6;
      const safeA = Math.max(xMin, Math.min(rangeA, rangeB));
      const safeB = Math.min(xMax, Math.max(rangeA, rangeB));
      const pts = Array.from({ length: 241 }, (_, i) => {
        const x = xMin + ((xMax - xMin) * i) / 240;
        return { x, pdf: exponentialPdf(x, expLambda), cdf: exponentialCdf(x, expLambda) };
      });
      const prob = Math.max(0, exponentialCdf(safeB, expLambda) - exponentialCdf(safeA, expLambda));
      return {
        isDiscrete: false, xMin, xMax, sliderStep: 0.1, a: safeA, b: safeB, yMax: Math.max(expLambda * 1.16, 0.5),
        pts, bars: [], prob, expectation: 1 / expLambda, variance: 1 / (expLambda * expLambda),
        latexFormula: `f(x) = ${formatNumber(expLambda, 2)}\\,e^{-${formatNumber(expLambda, 2)}x} \\quad (x > 0)`,
        probLatex: `P(${formatNumber(safeA, 2)} \\le X \\le ${formatNumber(safeB, 2)}) = ${formatNumber(prob, 4)}`,
        insight: `失效率 λ 越大衰减越陡，平均寿命 E(X) = 1/λ = ${formatNumber(1 / expLambda, 2)}，具有无记忆性。`,
        pdfAt: (x: number) => exponentialPdf(x, expLambda), cdfAt: (x: number) => exponentialCdf(x, expLambda),
      };
    }
    if (activeDist === 'binomial') {
      const safeA = Math.max(0, Math.min(n, Math.round(Math.min(rangeA, rangeB))));
      const safeB = Math.max(0, Math.min(n, Math.round(Math.max(rangeA, rangeB))));
      let maxPmf = 0;
      const bars = Array.from({ length: n + 1 }, (_, k) => {
        const pmf = binomialPmf(k, n, p);
        if (pmf > maxPmf) maxPmf = pmf;
        return { k, pmf, cdf: binomialCdf(k, n, p) };
      });
      const prob = Math.max(0, binomialCdf(safeB, n, p) - (safeA > 0 ? binomialCdf(safeA - 1, n, p) : 0));
      return {
        isDiscrete: true, xMin: -0.6, xMax: n + 0.6, sliderStep: 1, a: safeA, b: safeB, yMax: Math.max(maxPmf * 1.22, 0.15),
        pts: [], bars, prob, expectation: n * p, variance: n * p * (1 - p),
        latexFormula: `P(X = k) = \\binom{${n}}{k}\\,${formatNumber(p, 2)}^k\\,(${formatNumber(1 - p, 2)})^{${n}-k}`,
        probLatex: `P(${safeA} \\le X \\le ${safeB}) = ${formatNumber(prob, 4)}`,
        insight: `当 np = ${formatNumber(n * p, 2)} 且 n(1−p) = ${formatNumber(n * (1 - p), 2)} 均 ≥ 5 时逼近正态分布。`,
        pdfAt: (x: number) => binomialPmf(Math.round(x), n, p), cdfAt: (x: number) => binomialCdf(x, n, p),
      };
    }
    const kMax = Math.max(12, Math.ceil(poissonLambda + 4 * Math.sqrt(poissonLambda) + 2));
    const safeA = Math.max(0, Math.min(kMax, Math.round(Math.min(rangeA, rangeB))));
    const safeB = Math.max(0, Math.min(kMax, Math.round(Math.max(rangeA, rangeB))));
    let maxPmf = 0;
    const bars = Array.from({ length: kMax + 1 }, (_, k) => {
      const pmf = poissonPmf(k, poissonLambda);
      if (pmf > maxPmf) maxPmf = pmf;
      return { k, pmf, cdf: poissonCdf(k, poissonLambda) };
    });
    const prob = Math.max(0, poissonCdf(safeB, poissonLambda) - (safeA > 0 ? poissonCdf(safeA - 1, poissonLambda) : 0));
    return {
      isDiscrete: true, xMin: -0.6, xMax: kMax + 0.6, sliderStep: 1, a: safeA, b: safeB, yMax: Math.max(maxPmf * 1.22, 0.15),
      pts: [], bars, prob, expectation: poissonLambda, variance: poissonLambda,
      latexFormula: `P(X = k) = \\frac{${formatNumber(poissonLambda, 1)}^k}{k!}\\,e^{-${formatNumber(poissonLambda, 1)}} \\quad (k = 0,1,2,\\dots)`,
      probLatex: `P(${safeA} \\le X \\le ${safeB}) = ${formatNumber(prob, 4)}`,
      insight: `泊松分布标志特征：期望等于方差 E(X) = D(X) = λ = ${formatNumber(poissonLambda, 1)}。`,
      pdfAt: (x: number) => poissonPmf(Math.round(x), poissonLambda), cdfAt: (x: number) => poissonCdf(x, poissonLambda),
    };
  }, [activeDist, mu, sigma, n, p, poissonLambda, expLambda, rangeA, rangeB]);

  const W = 720; const H = 310;
  const pad = { top: 24, right: 48, bottom: 40, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const toX = (x: number) => pad.left + ((x - computed.xMin) / (computed.xMax - computed.xMin)) * plotW;
  const toY = (y: number) => pad.top + plotH - (y / computed.yMax) * plotH;
  const toCdfY = (c: number) => pad.top + plotH - c * plotH;

  const pdfPath = useMemo(() => {
    if (computed.isDiscrete || computed.pts.length === 0) return '';
    return computed.pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.x).toFixed(2)} ${toY(pt.pdf).toFixed(2)}`).join(' ');
  }, [computed]);

  const shadePath = useMemo(() => {
    if (computed.isDiscrete || computed.pts.length === 0) return '';
    const sub = computed.pts.filter((pt) => pt.x >= computed.a && pt.x <= computed.b);
    const chain = [{ x: computed.a, pdf: computed.pdfAt(computed.a) }, ...sub, { x: computed.b, pdf: computed.pdfAt(computed.b) }];
    const top = chain.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.x).toFixed(2)} ${toY(pt.pdf).toFixed(2)}`).join(' ');
    return `${top} L ${toX(computed.b).toFixed(2)} ${toY(0).toFixed(2)} L ${toX(computed.a).toFixed(2)} ${toY(0).toFixed(2)} Z`;
  }, [computed]);

  const cdfPath = useMemo(() => {
    if (!showCdf) return '';
    if (!computed.isDiscrete) return computed.pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.x).toFixed(2)} ${toCdfY(pt.cdf).toFixed(2)}`).join(' ');
    let d = `M ${toX(computed.xMin).toFixed(2)} ${toCdfY(0).toFixed(2)}`;
    let prev = 0;
    computed.bars.forEach((b) => { const bx = toX(b.k); d += ` L ${bx.toFixed(2)} ${toCdfY(prev).toFixed(2)} L ${bx.toFixed(2)} ${toCdfY(b.cdf).toFixed(2)}`; prev = b.cdf; });
    return d + ` L ${toX(computed.xMax).toFixed(2)} ${toCdfY(prev).toFixed(2)}`;
  }, [computed, showCdf]);

  const xTicks = useMemo(() => {
    if (computed.isDiscrete) {
      const step = computed.bars.length > 24 ? 5 : computed.bars.length > 14 ? 2 : 1;
      return computed.bars.filter((b) => b.k % step === 0).map((b) => b.k);
    }
    const step = computed.xMax - computed.xMin <= 6 ? 1 : 2;
    const arr: number[] = [];
    for (let x = Math.ceil(computed.xMin); x <= computed.xMax; x += step) arr.push(Number(x.toFixed(1)));
    return arr;
  }, [computed]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(pad.left, Math.min(pad.left + plotW, relX));
    const val = computed.xMin + ((clamped - pad.left) / plotW) * (computed.xMax - computed.xMin);
    setHoverX(computed.isDiscrete ? Math.max(0, Math.min(computed.bars[computed.bars.length - 1]?.k ?? 0, Math.round(val))) : val);
  };

  const hoverInfo = hoverX === null ? null : { x: hoverX, y: computed.pdfAt(hoverX), cdf: computed.cdfAt(hoverX) };
  const rangeMinLimit = computed.isDiscrete ? 0 : computed.xMin;
  const rangeMaxLimit = computed.isDiscrete ? (computed.bars[computed.bars.length - 1]?.k ?? 12) : computed.xMax;

  const applyPreset = (kind: string) => {
    if (activeDist === 'normal') {
      if (kind === '1s') { setRangeA(Number(Math.max(-8, mu - sigma).toFixed(2))); setRangeB(Number(Math.min(8, mu + sigma).toFixed(2))); }
      else if (kind === '2s') { setRangeA(Number(Math.max(-8, mu - 2 * sigma).toFixed(2))); setRangeB(Number(Math.min(8, mu + 2 * sigma).toFixed(2))); }
      else if (kind === '3s') { setRangeA(Number(Math.max(-8, mu - 3 * sigma).toFixed(2))); setRangeB(Number(Math.min(8, mu + 3 * sigma).toFixed(2))); }
      else { setRangeA(Number(Math.min(8, mu + sigma).toFixed(2))); setRangeB(8); }
    } else if (activeDist === 'exponential') {
      if (kind === 'mean') { setRangeA(0); setRangeB(Number(Math.min(6, 1 / expLambda).toFixed(2))); }
      else { setRangeA(Number(Math.min(6, 1 / expLambda).toFixed(2))); setRangeB(6); }
    } else if (activeDist === 'binomial') {
      const m = n * p; const sd = Math.sqrt(n * p * (1 - p));
      if (kind === 'center') { setRangeA(Math.max(0, Math.floor(m - sd))); setRangeB(Math.min(n, Math.ceil(m + sd))); }
      else { setRangeA(0); setRangeB(Math.floor(m)); }
    } else {
      const sd = Math.sqrt(poissonLambda);
      if (kind === 'center') { setRangeA(Math.max(0, Math.floor(poissonLambda - sd))); setRangeB(Math.ceil(poissonLambda + sd)); }
      else { setRangeA(Math.ceil(poissonLambda + sd)); setRangeB(computed.bars[computed.bars.length - 1]?.k ?? 12); }
    }
  };

  return (
    <GlassCard tone="sky" tilt={false} sheen={false} className="rounded-glass">
      <div className="p-4 sm:p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div role="tablist" aria-label="选择概率分布" className="flex flex-wrap items-center gap-1 rounded-glass-sm p-1 border" style={{ backgroundColor: 'var(--bg-recess)', borderColor: 'var(--border-hairline)' }}>
            {DIST_TABS.map((tab) => {
              const active = activeDist === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectDist(tab.key)}
                  className="relative rounded-glass-xs px-3 py-2 button-xsm transition-colors whitespace-nowrap cursor-pointer"
                  style={{ color: active ? 'var(--active-nav-ink)' : 'var(--text-secondary)' }}
                >
                  {active && (
                    <motion.span
                      layoutId="explorer-dist-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-glass-xs"
                      style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }}
                    />
                  )}
                  <span className="relative z-10 flex items-baseline gap-2">
                    <span>{tab.label}</span>
                    <span className="font-mono opacity-80 hidden sm:inline">{tab.notation}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {activeDist === 'normal' && (
              <label className="inline-flex items-center gap-2 cursor-pointer select-none caption-4 text-ink-secondary">
                <input type="checkbox" checked={showSigmaBands} onChange={(e) => setShowSigmaBands(e.target.checked)} className="w-4 h-4 rounded accent-[#217865]" />
                <span>3σ 经验法则色带</span>
              </label>
            )}
            <label className="inline-flex items-center gap-2 cursor-pointer select-none caption-4 text-ink-secondary">
              <input type="checkbox" checked={showCdf} onChange={(e) => setShowCdf(e.target.checked)} className="w-4 h-4 rounded accent-[#595FB8]" />
              <span>叠加分布函数 F(x)</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-4">
            <div className="chart-chamber rounded-glass-sm p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1 caption-4 text-ink-secondary">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-1 rounded-full inline-block" style={{ background: 'linear-gradient(90deg, var(--chart-stroke-a), var(--chart-stroke-c))' }} />
                    {computed.isDiscrete ? '分布律 P(X=k)' : '概率密度 f(x)'}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm inline-block border" style={{ backgroundColor: 'var(--chart-area-mid)', borderColor: 'var(--chart-stroke-a)' }} />
                    阴影区间
                  </span>
                  {showCdf && (
                    <span className="inline-flex items-center gap-2">
                      <span className="w-3 h-0.5 rounded-full inline-block" style={{ backgroundColor: 'var(--chart-cdf)' }} />
                      F(x)
                    </span>
                  )}
                </div>
                {hoverInfo ? (
                  <div className="rounded-full px-3 py-1 caption-4 font-mono tabular-nums text-ink-primary border" style={{ backgroundColor: 'var(--bg-surface-strong)', borderColor: 'var(--accent-jade-border)' }}>
                    x={formatNumber(hoverInfo.x, computed.isDiscrete ? 0 : 2)} · f={formatNumber(hoverInfo.y, 3)} · F={formatNumber(hoverInfo.cdf, 3)}
                  </div>
                ) : (
                  <span className="caption-5 text-ink-tertiary hidden sm:inline">滑动光标读取密度与累积概率</span>
                )}
              </div>

              <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block touch-none select-none" onPointerMove={handlePointerMove} onPointerLeave={() => setHoverX(null)} role="img" aria-label="交互式概率分布曲线">
                <defs>
                  <linearGradient id="prismCurveStroke" x1="0" y1="0" x2={W} y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="var(--chart-stroke-a)" />
                    <stop offset="0.52" stopColor="var(--chart-stroke-b)" />
                    <stop offset="1" stopColor="var(--chart-stroke-c)" />
                  </linearGradient>
                  <linearGradient id="prismAreaFill" x1="0" y1={pad.top} x2="0" y2={pad.top + plotH} gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="var(--chart-area-top)" />
                    <stop offset="0.55" stopColor="var(--chart-area-mid)" />
                    <stop offset="1" stopColor="var(--chart-area-bot)" />
                  </linearGradient>
                  <linearGradient id="prismBarActive" x1="0" y1={pad.top} x2="0" y2={pad.top + plotH} gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="var(--chart-bar-a)" />
                    <stop offset="1" stopColor="var(--chart-bar-b)" />
                  </linearGradient>
                  <filter id="prismGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Optional 3σ Empirical Rule Guide Bands */}
                {activeDist === 'normal' && showSigmaBands && (
                  <g opacity="0.55">
                    {[3, 2, 1].map((k) => {
                      const xL = Math.max(pad.left, toX(mu - k * sigma));
                      const xR = Math.min(pad.left + plotW, toX(mu + k * sigma));
                      return (
                        <rect
                          key={k}
                          x={xL}
                          y={pad.top}
                          width={Math.max(0, xR - xL)}
                          height={plotH}
                          fill={k === 1 ? 'var(--accent-jade)' : k === 2 ? 'var(--accent-sky)' : 'var(--accent-iris)'}
                          fillOpacity={k === 1 ? '0.07' : k === 2 ? '0.05' : '0.035'}
                        />
                      );
                    })}
                  </g>
                )}

                {[0, 0.25, 0.5, 0.75, 1].map((r) => {
                  const y = pad.top + plotH * (1 - r);
                  return (
                    <g key={r}>
                      <line x1={pad.left} y1={y} x2={pad.left + plotW} y2={y} stroke="var(--chart-grid)" strokeDasharray={r === 0 ? undefined : '4 5'} />
                      <text x={pad.left - 8} y={y + 4} textAnchor="end" fill="var(--chart-axis-text)" fontSize="11" className="font-mono tabular-nums">{(computed.yMax * r).toFixed(2)}</text>
                      {showCdf && <text x={pad.left + plotW + 8} y={y + 4} textAnchor="start" fill="var(--chart-cdf)" fontSize="11" className="font-mono tabular-nums">{r.toFixed(2)}</text>}
                    </g>
                  );
                })}

                {xTicks.map((tk) => (
                  <g key={tk}>
                    <line x1={toX(tk)} y1={pad.top + plotH} x2={toX(tk)} y2={pad.top + plotH + 5} stroke="var(--border-strong)" />
                    <text x={toX(tk)} y={pad.top + plotH + 22} textAnchor="middle" fill="var(--chart-axis-text)" fontSize="11" className="font-mono tabular-nums">{tk}</text>
                  </g>
                ))}

                {!computed.isDiscrete && (
                  <>
                    <path d={shadePath} fill="url(#prismAreaFill)" />
                    <path d={pdfPath} fill="none" stroke="url(#prismCurveStroke)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#prismGlow)" />
                    <line x1={toX(computed.a)} y1={toY(0)} x2={toX(computed.a)} y2={toY(computed.pdfAt(computed.a))} stroke="var(--chart-bound)" strokeWidth="1.8" strokeDasharray="4 4" />
                    <line x1={toX(computed.b)} y1={toY(0)} x2={toX(computed.b)} y2={toY(computed.pdfAt(computed.b))} stroke="var(--chart-bound)" strokeWidth="1.8" strokeDasharray="4 4" />
                    <circle cx={toX(computed.a)} cy={toY(computed.pdfAt(computed.a))} r="4.5" fill="var(--bg-chart)" stroke="var(--chart-bound)" strokeWidth="2.5" />
                    <circle cx={toX(computed.b)} cy={toY(computed.pdfAt(computed.b))} r="4.5" fill="var(--bg-chart)" stroke="var(--chart-bound)" strokeWidth="2.5" />
                  </>
                )}

                {computed.isDiscrete &&
                  computed.bars.map((b) => {
                    const inR = b.k >= computed.a && b.k <= computed.b;
                    const bw = Math.max(4, Math.min(24, (plotW / computed.bars.length) * 0.62));
                    return (
                      <rect key={b.k} x={toX(b.k) - bw / 2} y={toY(b.pmf)} width={bw} height={Math.max(0, toY(0) - toY(b.pmf))} rx={Math.min(5, bw / 2)} fill={inR ? 'url(#prismBarActive)' : 'var(--chart-bar-dim)'} className="transition-all duration-300" />
                    );
                  })}

                {showCdf && cdfPath && <path d={cdfPath} fill="none" stroke="var(--chart-cdf)" strokeWidth="2.2" strokeDasharray="6 4" strokeLinecap="round" />}

                {hoverInfo && (
                  <g pointerEvents="none">
                    <line x1={toX(hoverInfo.x)} y1={pad.top} x2={toX(hoverInfo.x)} y2={pad.top + plotH} stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
                    <circle cx={toX(hoverInfo.x)} cy={toY(hoverInfo.y)} r="5.5" fill="var(--chart-stroke-a)" stroke="#FFFFFF" strokeWidth="2" />
                    {showCdf && <circle cx={toX(hoverInfo.x)} cy={toCdfY(hoverInfo.cdf)} r="4.5" fill="var(--chart-cdf)" stroke="#FFFFFF" strokeWidth="2" />}
                  </g>
                )}
              </svg>
            </div>

            <div className="glass-inset rounded-glass-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="caption-4 text-ink-tertiary block mb-1">实时参数方程</span>
                <MathFormula tex={computed.latexFormula} />
              </div>
              <div className="shrink-0 rounded-glass-xs border px-6 py-3 text-center sm:text-right" style={{ backgroundColor: 'var(--accent-jade-soft)', borderColor: 'var(--accent-jade-border)' }}>
                <span className="caption-4 block" style={{ color: 'var(--accent-jade)' }}>区间概率</span>
                <span className="heading-5 font-mono text-ink-primary block mt-0.5 tabular-nums">
                  <CountUp to={computed.prob * 100} decimals={2} duration={0.45} suffix="%" />
                </span>
              </div>
            </div>
          </div>

          <div className="xl:col-span-4 space-y-4">
            <div className="glass-inset rounded-glass-sm p-4 space-y-4">
              <h3 className="title-4 font-semibold text-ink-primary">分布参数</h3>
              {activeDist === 'normal' && (
                <>
                  <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">均值 μ</span><span className="font-mono" style={{ color: 'var(--accent-jade)' }}>{mu.toFixed(1)}</span></div><input type="range" min={-4} max={4} step={0.1} value={mu} onChange={(e) => setMu(Number(e.target.value))} className="glass-slider" /></div>
                  <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">标准差 σ</span><span className="font-mono" style={{ color: 'var(--accent-jade)' }}>{sigma.toFixed(1)}</span></div><input type="range" min={0.5} max={3} step={0.1} value={sigma} onChange={(e) => setSigma(Number(e.target.value))} className="glass-slider" /></div>
                </>
              )}
              {activeDist === 'binomial' && (
                <>
                  <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">试验次数 n</span><span className="font-mono" style={{ color: 'var(--accent-jade)' }}>{n}</span></div><input type="range" min={4} max={40} step={1} value={n} onChange={(e) => { const next = Number(e.target.value); setN(next); setRangeB((v) => Math.min(next, v)); setRangeA((v) => Math.min(next, v)); }} className="glass-slider" /></div>
                  <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">成功概率 p</span><span className="font-mono" style={{ color: 'var(--accent-jade)' }}>{p.toFixed(2)}</span></div><input type="range" min={0.05} max={0.95} step={0.05} value={p} onChange={(e) => setP(Number(e.target.value))} className="glass-slider" /></div>
                </>
              )}
              {activeDist === 'poisson' && (
                <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">速率参数 λ</span><span className="font-mono" style={{ color: 'var(--accent-jade)' }}>{poissonLambda.toFixed(1)}</span></div><input type="range" min={0.5} max={12} step={0.5} value={poissonLambda} onChange={(e) => setPoissonLambda(Number(e.target.value))} className="glass-slider" /></div>
              )}
              {activeDist === 'exponential' && (
                <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">失效率 λ</span><span className="font-mono" style={{ color: 'var(--accent-jade)' }}>{expLambda.toFixed(1)}</span></div><input type="range" min={0.3} max={3.5} step={0.1} value={expLambda} onChange={(e) => setExpLambda(Number(e.target.value))} className="glass-slider" /></div>
              )}
              <div className="divider-h" />
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-glass-xs p-3 border" style={{ backgroundColor: 'var(--bg-chip)', borderColor: 'var(--border-hairline)' }}>
                  <span className="caption-5 text-ink-tertiary block">期望 E(X)</span>
                  <span className="title-2 font-mono font-semibold text-ink-primary tabular-nums"><CountUp to={computed.expectation} decimals={2} duration={0.4} /></span>
                </div>
                <div className="rounded-glass-xs p-3 border" style={{ backgroundColor: 'var(--bg-chip)', borderColor: 'var(--border-hairline)' }}>
                  <span className="caption-5 text-ink-tertiary block">方差 D(X)</span>
                  <span className="title-2 font-mono font-semibold text-ink-primary tabular-nums"><CountUp to={computed.variance} decimals={2} duration={0.4} /></span>
                </div>
              </div>
            </div>

            <div className="glass-inset rounded-glass-sm p-4 space-y-4">
              <h3 className="title-4 font-semibold text-ink-primary">积分区间 P(a ≤ X ≤ b)</h3>
              <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">下界 a</span><span className="font-mono" style={{ color: 'var(--accent-iris)' }}>{formatNumber(computed.a, computed.isDiscrete ? 0 : 1)}</span></div><input type="range" min={rangeMinLimit} max={rangeMaxLimit} step={computed.sliderStep} value={computed.a} onChange={(e) => setRangeA(Number(e.target.value))} className="glass-slider iris-slider" /></div>
              <div><div className="flex justify-between caption-4 mb-2"><span className="text-ink-secondary">上界 b</span><span className="font-mono" style={{ color: 'var(--accent-iris)' }}>{formatNumber(computed.b, computed.isDiscrete ? 0 : 1)}</span></div><input type="range" min={rangeMinLimit} max={rangeMaxLimit} step={computed.sliderStep} value={computed.b} onChange={(e) => setRangeB(Number(e.target.value))} className="glass-slider iris-slider" /></div>
              <div className="flex flex-wrap gap-2">
                {activeDist === 'normal' && (<><button type="button" onClick={() => applyPreset('1s')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">μ ± σ</button><button type="button" onClick={() => applyPreset('2s')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">μ ± 2σ</button><button type="button" onClick={() => applyPreset('3s')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">μ ± 3σ</button><button type="button" onClick={() => applyPreset('rtail')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">右尾</button></>)}
                {activeDist === 'exponential' && (<><button type="button" onClick={() => applyPreset('mean')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">0 到均值</button><button type="button" onClick={() => applyPreset('tail')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">大于均值</button></>)}
                {activeDist === 'binomial' && (<><button type="button" onClick={() => applyPreset('center')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">均值 ± σ</button><button type="button" onClick={() => applyPreset('left')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">左半区</button></>)}
                {activeDist === 'poisson' && (<><button type="button" onClick={() => applyPreset('center')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">λ ± √λ</button><button type="button" onClick={() => applyPreset('tail')} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">高发尾区</button></>)}
              </div>
              <div className="divider-h" />
              <MathFormula tex={computed.probLatex} />
            </div>

            <p className="caption-2 text-ink-secondary px-1">{computed.insight}</p>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
