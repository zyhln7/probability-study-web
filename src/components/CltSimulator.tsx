import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Play, FastForward, ArrowsCounterClockwise } from '@phosphor-icons/react';
import { CLT_SOURCES, CltSourceKey, normalPdf, formatNumber } from '../lib/math';
import { MathFormula } from './MathFormula';
import CountUp from './bits/CountUp';
import { GlassCard } from './GlassCard';

const SAMPLE_SIZES = [1, 2, 5, 10, 30];

export const CltSimulator: React.FC = () => {
  const [sourceKey, setSourceKey] = useState<CltSourceKey>('exponential');
  const [sampleSize, setSampleSize] = useState<number>(10);
  const [means, setMeans] = useState<number[]>(() => {
    const src = CLT_SOURCES.exponential;
    return Array.from({ length: 80 }, () => {
      let s = 0;
      for (let j = 0; j < 10; j++) s += src.sample();
      return s / 10;
    });
  });

  const meta = CLT_SOURCES[sourceKey];
  const runBatch = (batches: number, overrideSource?: CltSourceKey, overrideN?: number) => {
    const src = CLT_SOURCES[overrideSource ?? sourceKey];
    const n = overrideN ?? sampleSize;
    const next = Array.from({ length: batches }, () => {
      let s = 0;
      for (let j = 0; j < n; j++) s += src.sample();
      return s / n;
    });
    if (overrideSource !== undefined || overrideN !== undefined) setMeans(next);
    else setMeans((prev) => [...prev, ...next]);
  };

  const stats = useMemo(() => {
    const count = means.length;
    const theoryMean = meta.mean;
    const theoryVar = meta.variance / sampleSize;
    const theorySd = Math.sqrt(theoryVar);
    if (count === 0) return { count: 0, empMean: 0, empVar: 0, theoryMean, theoryVar, theorySd, meanErr: 0 };
    const empMean = means.reduce((a, b) => a + b, 0) / count;
    const empVar = means.reduce((a, b) => a + (b - empMean) ** 2, 0) / count;
    return { count, empMean, empVar, theoryMean, theoryVar, theorySd, meanErr: Math.abs(empMean - theoryMean) };
  }, [means, meta, sampleSize]);

  const [xMin, xMax] = meta.domain;
  const binCount = 28;
  const binWidth = (xMax - xMin) / binCount;

  const histogram = useMemo(() => {
    const counts = new Array(binCount).fill(0);
    means.forEach((v) => {
      if (v < xMin || v > xMax) return;
      counts[Math.min(binCount - 1, Math.floor((v - xMin) / binWidth))] += 1;
    });
    const densities = counts.map((c) => (means.length > 0 ? c / (means.length * binWidth) : 0));
    let maxD = Math.max(...densities, 0.2);
    const normPeak = normalPdf(stats.theoryMean, stats.theoryMean, Math.max(stats.theorySd, 0.05));
    if (sampleSize >= 2) maxD = Math.max(maxD, Math.min(normPeak, maxD * 1.6));
    return { densities, yMax: maxD * 1.16 };
  }, [means, xMin, xMax, binWidth, stats, sampleSize]);

  const W = 720; const H = 310;
  const pad = { top: 24, right: 24, bottom: 40, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (d: number) => pad.top + plotH - Math.min(1.05, d / histogram.yMax) * plotH;

  const normalLimitPath = useMemo(() => {
    const sd = Math.max(stats.theorySd, 0.04);
    return Array.from({ length: 161 }, (_, i) => {
      const x = xMin + ((xMax - xMin) * i) / 160;
      return `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(2)} ${toY(normalPdf(x, stats.theoryMean, sd)).toFixed(2)}`;
    }).join(' ');
  }, [xMin, xMax, stats, histogram.yMax]);

  return (
    <GlassCard tone="jade" tilt={false} sheen={false} className="rounded-glass">
      <div className="p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-4">
            <div className="chart-chamber rounded-glass-sm p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1 caption-4 text-ink-secondary">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-3 rounded-sm inline-block" style={{ background: 'linear-gradient(180deg, var(--chart-bar-a), var(--chart-bar-b))' }} />
                    样本均值 X̄ₙ 直方图
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="w-3 h-0.5 rounded-full inline-block" style={{ backgroundColor: 'var(--chart-bound)' }} />
                    正态极限 N(μ, σ²/n)
                  </span>
                </div>
                <span className="font-mono tabular-nums text-ink-primary">
                  累计 m = <CountUp to={stats.count} duration={0.45} /> 次
                </span>
              </div>

              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="中心极限定理样本均值直方图">
                <defs>
                  <linearGradient id="prismCltBar" x1="0" y1={pad.top} x2="0" y2={pad.top + plotH} gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="var(--chart-bar-a)" />
                    <stop offset="1" stopColor="var(--chart-bar-b)" />
                  </linearGradient>
                </defs>
                {[0, 0.25, 0.5, 0.75, 1].map((r) => {
                  const y = pad.top + plotH * (1 - r);
                  return (
                    <g key={r}>
                      <line x1={pad.left} y1={y} x2={pad.left + plotW} y2={y} stroke="var(--chart-grid)" strokeDasharray={r === 0 ? undefined : '4 5'} />
                      <text x={pad.left - 8} y={y + 4} textAnchor="end" fill="var(--chart-axis-text)" fontSize="11" className="font-mono tabular-nums">{(histogram.yMax * r).toFixed(2)}</text>
                    </g>
                  );
                })}
                {[0, 0.25, 0.5, 0.75, 1].map((r) => {
                  const val = xMin + (xMax - xMin) * r;
                  return <text key={r} x={toX(val)} y={pad.top + plotH + 22} textAnchor="middle" fill="var(--chart-axis-text)" fontSize="11" className="font-mono tabular-nums">{val.toFixed(2)}</text>;
                })}
                {histogram.densities.map((d, i) => {
                  if (d <= 0) return null;
                  const by = toY(d);
                  return (
                    <motion.rect key={i} initial={false} animate={{ y: by, height: Math.max(0, toY(0) - by) }} transition={{ type: 'spring', stiffness: 180, damping: 22 }} x={toX(xMin + i * binWidth) + 1} width={Math.max(2, plotW / binCount - 2)} rx="4" fill="url(#prismCltBar)" />
                  );
                })}
                <path d={normalLimitPath} fill="none" stroke="var(--chart-bound)" strokeWidth="2.8" strokeDasharray="6 4" strokeLinecap="round" />
              </svg>
            </div>

            <div className="glass-inset rounded-glass-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div><span className="caption-4 text-ink-tertiary block mb-1">母体分布</span><MathFormula tex={meta.formulaLatex} /></div>
              <p className="caption-2 text-ink-secondary max-w-sm">{meta.description}</p>
            </div>
          </div>

          <div className="xl:col-span-4 space-y-4">
            <div className="glass-inset rounded-glass-sm p-4 space-y-3">
              <h3 className="title-4 font-semibold text-ink-primary">选择母体分布</h3>
              <div className="flex flex-col gap-2">
                {(Object.keys(CLT_SOURCES) as CltSourceKey[]).map((key) => {
                  const active = sourceKey === key;
                  return (
                    <button key={key} type="button" onClick={() => { setSourceKey(key); runBatch(80, key, sampleSize); }} className="rounded-glass-xs px-3 py-2 text-left button-xsm border transition-all active:scale-95 cursor-pointer" style={{ background: active ? 'var(--active-nav-bg)' : 'var(--bg-chip)', color: active ? 'var(--active-nav-ink)' : 'var(--text-primary)', borderColor: active ? 'transparent' : 'var(--border-hairline)', boxShadow: active ? 'var(--active-nav-shadow)' : 'none' }}>
                      {CLT_SOURCES[key].label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="glass-inset rounded-glass-sm p-4 space-y-3">
              <h3 className="title-4 font-semibold text-ink-primary">样本容量 n</h3>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_SIZES.map((sz) => (
                  <button key={sz} type="button" onClick={() => { setSampleSize(sz); runBatch(80, sourceKey, sz); }} className="rounded-glass-xs px-3 py-2 button-xsm font-mono border transition-all active:scale-95 cursor-pointer" style={{ backgroundColor: sampleSize === sz ? 'var(--text-primary)' : 'var(--bg-chip)', color: sampleSize === sz ? 'var(--text-inverted)' : 'var(--text-secondary)', borderColor: sampleSize === sz ? 'var(--text-primary)' : 'var(--border-hairline)' }}>
                    n={sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-inset rounded-glass-sm p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => runBatch(1)} className="btn-glass py-2 button-xsm rounded-glass-xs"><Play size={14} weight="fill" /><span>抽样 1 次</span></button>
                <button type="button" onClick={() => runBatch(50)} className="btn-glass py-2 button-xsm rounded-glass-xs"><FastForward size={14} weight="fill" /><span>抽样 50 次</span></button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => runBatch(500)} className="btn-prism py-2 button-xsm rounded-glass-xs"><span>抽样 500 次</span></button>
                <button type="button" onClick={() => setMeans([])} className="btn-quiet border rounded-glass-xs button-xsm" style={{ borderColor: 'var(--border-hairline)' }}><ArrowsCounterClockwise size={14} /><span>清空</span></button>
              </div>
            </div>

            <div className="glass-inset rounded-glass-sm p-4 grid grid-cols-2 gap-3">
              <div>
                <span className="caption-5 text-ink-tertiary block">实测均值 / 理论 μ</span>
                <span className="body-4 font-mono text-ink-primary tabular-nums">{stats.count > 0 ? <CountUp to={stats.empMean} decimals={3} duration={0.4} /> : '0.000'}<span className="text-ink-tertiary"> / {formatNumber(stats.theoryMean, 3)}</span></span>
              </div>
              <div>
                <span className="caption-5 text-ink-tertiary block">实测方差 / σ²÷n</span>
                <span className="body-4 font-mono text-ink-primary tabular-nums">{stats.count > 0 ? <CountUp to={stats.empVar} decimals={4} duration={0.4} /> : '0.0000'}<span className="text-ink-tertiary"> / {formatNumber(stats.theoryVar, 4)}</span></span>
              </div>
              <div className="col-span-2 pt-2">
                <div className="divider-h mb-2" />
                <div className="flex items-center justify-between caption-4 font-mono">
                  <span className="text-ink-tertiary">均值偏差 |μ̄ − μ|</span>
                  <span style={{ color: 'var(--accent-jade)' }} className="tabular-nums font-semibold">
                    {stats.count > 0 ? formatNumber(stats.meanErr, 4) : '0.0000'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
