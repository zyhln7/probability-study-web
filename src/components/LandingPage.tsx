import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Function as FunctionIcon,
  Sliders,
  ChartBar,
  Table,
  Exam,
} from '@phosphor-icons/react';
import { MathGeoCanvas, GeoArtMode } from './MathGeoCanvas';
import { ThemeToggle, ThemeMode } from './ThemeToggle';
import { BrandMark } from './BrandMark';
import { GlassCard, GlassTone } from './GlassCard';
import { PortalSpark } from './MathMotifs';
import BlurText from './bits/BlurText';
import CountUp from './bits/CountUp';
import GlareHover from './bits/GlareHover';
import { ChapterId } from '../data/chapters';
import { gsap, useGSAP, EASE_SMOOTH, EASE_OUT_EXPO } from '../lib/gsap';

export type WorkspaceViewId =
  | 'dashboard'
  | 'formulas'
  | 'explorer'
  | 'clt'
  | 'matrix'
  | 'quiz';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onEnterWorkspace: (view: WorkspaceViewId, openMistakes?: boolean, chapterId?: ChapterId) => void;
  daysRemaining: number;
  totalMasteryPercent: number;
  mistakeCount: number;
}

const GEO_MODES: Array<{ id: GeoArtMode; label: string; equation: string; hint: string }> = [
  { id: 'gaussian', label: '高斯等高族', equation: 'f(x; μ, σ)', hint: '移动光标改变 μ 与 σ' },
  { id: 'galton', label: '高尔顿板', equation: 'B(8, 0.5) → N(μ, σ²)', hint: '点击画布投入更多小球' },
  { id: 'montecarlo', label: '蒙特卡洛 π', equation: 'π̂ = 4 · k / N', hint: '点击画布再撒 90 个点' },
  { id: 'lissajous', label: '利萨如谐波', equation: 'x=sin(2t+φ), y=sin(3t)', hint: '移动光标调节相位与频率' },
  { id: 'spiral', label: '黄金螺旋', equation: 'r = a · e^(bθ)', hint: '移动光标旋转叶序点阵' },
];

const MODULES: Array<{
  view: WorkspaceViewId;
  code: string;
  title: string;
  desc: string;
  tone: GlassTone;
  colorVar: string;
  softVar: string;
  icon: React.ReactNode;
}> = [
  {
    view: 'dashboard',
    code: '01',
    title: '复习概览',
    desc: '查看倒计时、三环掌握度与各章节完成进度。',
    tone: 'jade',
    colorVar: 'var(--accent-jade)',
    softVar: 'var(--accent-jade-soft)',
    icon: <Compass size={20} />,
  },
  {
    view: 'formulas',
    code: '02',
    title: '公式速查',
    desc: '30 个高频公式，支持检索、标记掌握与复制 LaTeX。',
    tone: 'iris',
    colorVar: 'var(--accent-iris)',
    softVar: 'var(--accent-iris-soft)',
    icon: <FunctionIcon size={20} />,
  },
  {
    view: 'explorer',
    code: '03',
    title: '分布演示',
    desc: '调节参数实时观察密度曲线、CDF 与区间概率面积。',
    tone: 'sky',
    colorVar: 'var(--accent-sky)',
    softVar: 'var(--accent-sky-soft)',
    icon: <Sliders size={20} />,
  },
  {
    view: 'clt',
    code: '04',
    title: '中心极限定理',
    desc: '反复抽样直方图，直观看到偏态分布收敛成正态钟形。',
    tone: 'jade',
    colorVar: 'var(--accent-jade)',
    softVar: 'var(--accent-jade-soft)',
    icon: <ChartBar size={20} />,
  },
  {
    view: 'matrix',
    code: '05',
    title: '分布对比表',
    desc: '8 个常见分布的记号、函数曲线缩略图、期望与方差。',
    tone: 'sky',
    colorVar: 'var(--accent-sky)',
    softVar: 'var(--accent-sky-soft)',
    icon: <Table size={20} />,
  },
  {
    view: 'quiz',
    code: '06',
    title: '自测与错题',
    desc: '15 道典型期末选择题，即时判题、彩纸反馈与错题本。',
    tone: 'rose',
    colorVar: 'var(--accent-rose)',
    softVar: 'var(--accent-rose-soft)',
    icon: <Exam size={20} />,
  },
];

const THEOREM_CHIPS: Array<{ label: string; expr: string; chapterId: ChapterId; tone: string }> = [
  { label: '贝叶斯公式', expr: 'P(Bᵢ|A) = P(Bᵢ)P(A|Bᵢ) / ∑P(Bⱼ)P(A|Bⱼ)', chapterId: 'events', tone: 'var(--accent-jade)' },
  { label: '正态标准化', expr: 'Z = (X − μ) / σ ~ N(0, 1)', chapterId: 'rv1d', tone: 'var(--accent-sky)' },
  { label: '泊松分布', expr: 'P(X=k) = λᵏe⁻λ / k!', chapterId: 'rv1d', tone: 'var(--accent-iris)' },
  { label: '相关系数', expr: 'ρ = Cov(X,Y) / √(D(X)D(Y))', chapterId: 'rv2d', tone: 'var(--accent-rose)' },
  { label: '方差展开', expr: 'D(X) = E(X²) − [E(X)]²', chapterId: 'moments', tone: 'var(--accent-jade)' },
  { label: '中心极限定理', expr: '(X̄ − μ) / (σ/√n) → N(0, 1)', chapterId: 'limit', tone: 'var(--accent-sky)' },
  { label: '极大似然', expr: 'L(θ) = ∏ f(xᵢ; θ)', chapterId: 'inference', tone: 'var(--accent-iris)' },
  { label: '95% 置信区间', expr: 'X̄ ± 1.96 · σ / √n', chapterId: 'inference', tone: 'var(--accent-rose)' },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  theme,
  onToggleTheme,
  onEnterWorkspace,
  daysRemaining,
  totalMasteryPercent,
  mistakeCount,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [geoMode, setGeoMode] = useState<GeoArtMode>('galton');
  const [readout, setReadout] = useState('B(8, 0.5)   N = 65');
  const activeGeo = GEO_MODES.find((g) => g.id === geoMode) || GEO_MODES[0];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: EASE_SMOOTH } });
        tl.from('.lp-header', { y: -16, autoAlpha: 0, duration: 0.5 })
          .from('.lp-hero-fade', { y: 18, autoAlpha: 0, duration: 0.55, stagger: 0.08 }, '-=0.25')
          .from('.lp-stage', { y: 24, scale: 0.97, autoAlpha: 0, duration: 0.7, ease: EASE_OUT_EXPO }, '-=0.45')
          .from('.lp-stat', { y: 14, autoAlpha: 0, duration: 0.45, stagger: 0.06 }, '-=0.35')
          .from('.lp-ribbon', { y: 12, autoAlpha: 0, duration: 0.45 }, '-=0.25');

        gsap.from('.lp-module-card', {
          y: 34,
          rotationX: 14,
          rotationY: -7,
          scale: 0.94,
          autoAlpha: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'back.out(1.6)',
          transformPerspective: 680,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.lp-module-grid',
            start: 'top 92%',
            once: true,
          },
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="relative z-10 min-h-screen flex flex-col overflow-x-clip">
      {/* Concentric Empirical-Rule Orbital Rings (1σ / 2σ / 3σ) behind the stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:flex items-center justify-center fixed -right-32 -top-24 w-[520px] h-[520px] opacity-40 z-0"
      >
        <svg viewBox="0 0 420 420" className="w-full h-full animate-spin-slow">
          <circle cx="210" cy="210" r="196" fill="none" stroke="var(--accent-iris)" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="6 12" />
          <circle cx="210" cy="210" r="150" fill="none" stroke="var(--accent-sky)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 8" />
          <circle cx="210" cy="210" r="106" fill="none" stroke="var(--accent-jade)" strokeOpacity="0.35" strokeWidth="1" />
          <circle cx="210" cy="14" r="4.5" fill="var(--accent-iris)" />
          <circle cx="360" cy="210" r="4" fill="var(--accent-sky)" />
          <circle cx="210" cy="104" r="3.5" fill="var(--accent-jade)" />
          <text x="218" y="30" fontSize="11" fill="var(--accent-iris)" className="font-mono">3σ · 99.7%</text>
        </svg>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:flex items-center justify-center fixed -left-24 bottom-8 w-[360px] h-[360px] opacity-35 z-0"
      >
        <svg viewBox="0 0 320 320" className="w-full h-full animate-spin-reverse">
          <circle cx="160" cy="160" r="142" fill="none" stroke="var(--accent-rose)" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="4 10" />
          <circle cx="160" cy="160" r="100" fill="none" stroke="var(--accent-jade)" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 7" />
          <circle cx="160" cy="18" r="4" fill="var(--accent-rose)" />
          <circle cx="18" cy="160" r="3.5" fill="var(--accent-jade)" />
        </svg>
      </div>

      {/* Top Floating Frosted Bar */}
      <header className="lp-header relative z-20 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 pt-4">
        <div className="glass-surface rounded-glass-sm px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <motion.div whileHover={{ rotate: [0, -8, 6, 0], scale: 1.05 }} transition={{ duration: 0.4 }}>
              <BrandMark size={34} />
            </motion.div>
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="title-3 font-semibold text-ink-primary whitespace-nowrap">
                概率论复习台
              </span>
              <span className="caption-4 font-mono text-ink-tertiary hidden sm:inline whitespace-nowrap">
                PROBABILITY &amp; STATS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span
              className="hidden md:inline-flex items-center gap-2 rounded-full px-3 py-1 caption-3 border"
              style={{
                backgroundColor: 'var(--accent-jade-soft)',
                borderColor: 'var(--accent-jade-border)',
                color: 'var(--accent-jade)',
              }}
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="animate-beacon absolute inline-flex h-full w-full rounded-full" style={{ backgroundColor: 'var(--accent-jade)' }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--accent-jade)' }} />
              </span>
              <span className="tabular-nums">{daysRemaining > 0 ? `距考试 ${daysRemaining} 天` : '期末周'}</span>
            </span>

            <span className="sm:hidden">
              <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
            </span>
            <span className="hidden sm:inline-flex">
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </span>

            <button
              type="button"
              onClick={() => onEnterWorkspace('dashboard')}
              className="btn-prism py-2 px-3 sm:px-4 rounded-glass-xs whitespace-nowrap min-h-[40px]"
            >
              <span>进入工作台</span>
              <ArrowRight size={16} weight="bold" className="hidden sm:inline" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="relative z-10 flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 lg:py-12 flex flex-col gap-8 lg:gap-10">
        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Copy & Metrics */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
            <div>
              <div className="lp-hero-fade inline-flex items-center gap-2 rounded-full glass-surface px-4 py-2 mb-6">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-sky)' }} />
                <span className="caption-4 font-mono text-ink-secondary">
                  概率论与数理统计 · 期末复习
                </span>
              </div>

              <h1 className="heading-1 text-ink-primary flex flex-col gap-2">
                <BlurText
                  text="概率论与数理统计"
                  delay={60}
                  animateBy="words"
                  direction="bottom"
                  blur={8}
                  distance={20}
                  className="heading-1 text-ink-primary"
                />
                <span className="heading-1 text-prism-gradient">期末复习工作台</span>
              </h1>

              <p className="lp-hero-fade mt-6 body-2 sm:text-lg sm:leading-7 text-ink-secondary max-w-[520px]">
                查高频公式、拖参数看分布曲线、体验高尔顿板与蒙特卡洛估算 π，做典型选择题并整理错题，全部进度自动保存在本地。
              </p>

              <div className="lp-hero-fade mt-8 flex flex-wrap items-center gap-3">
                <GlareHover
                  borderRadius="16px"
                  glareColor="#ffffff"
                  glareOpacity={0.38}
                  transitionDuration={650}
                  className="border-0"
                >
                  <button
                    type="button"
                    onClick={() => onEnterWorkspace('dashboard')}
                    className="btn-prism min-h-[48px] px-6 button-md"
                  >
                    <span>进入工作台</span>
                    <ArrowRight size={18} weight="bold" />
                  </button>
                </GlareHover>

                <button
                  type="button"
                  onClick={() => onEnterWorkspace('explorer')}
                  className="btn-glass min-h-[48px] px-6"
                >
                  <span>打开分布演示</span>
                </button>
              </div>
            </div>

            {/* 4 Live CountUp Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { val: 6, suffix: '', label: '功能模块', color: 'var(--accent-jade)', tone: 'jade' as GlassTone },
                { val: 30, suffix: '', label: '高频公式', color: 'var(--accent-iris)', tone: 'iris' as GlassTone },
                { val: 15, suffix: '', label: '自测例题', color: 'var(--accent-sky)', tone: 'sky' as GlassTone },
                {
                  val: totalMasteryPercent,
                  suffix: '%',
                  label: mistakeCount > 0 ? `错题本 ${mistakeCount}` : '当前进度',
                  color: 'var(--accent-rose)',
                  tone: 'rose' as GlassTone,
                  onClick: mistakeCount > 0 ? () => onEnterWorkspace('quiz', true) : undefined,
                },
              ].map((stat) => (
                <div key={stat.label} className="lp-stat">
                  <GlassCard
                    tone={stat.tone}
                    tilt
                    maxTilt={11}
                    ambient
                    sheenDelay={stat.val % 5 * 0.6}
                    onClick={stat.onClick}
                    className={`rounded-glass-sm ${stat.onClick ? 'cursor-pointer' : ''}`}
                  >
                    <div className="p-4 text-left">
                      <span className="heading-5 font-mono block tabular-nums" style={{ color: stat.color }}>
                        <CountUp to={stat.val} duration={1.1} suffix={stat.suffix} />
                      </span>
                      <span className="caption-4 text-ink-tertiary mt-1 block">{stat.label}</span>
                    </div>
                  </GlassCard>
                </div>
              ))}
            </div>
          </div>

          {/* Right Framed 5-Mode Probability Art Stage */}
          <div className="lp-stage lg:col-span-6">
            <GlassCard tone="sky" ambient tilt={false} sheen={false} className="rounded-glass h-full flex flex-col">
              <div className="px-4 py-3 flex items-center justify-between gap-2 caption-4 font-mono" style={{ backgroundColor: 'var(--bg-surface-soft)' }}>
                <span className="text-ink-primary font-semibold truncate">{activeGeo.equation}</span>
                <span className="text-ink-secondary whitespace-nowrap tabular-nums">{readout}</span>
              </div>
              <div className="divider-h" />

              <div className="relative flex-1 min-h-[300px] sm:min-h-[380px]" style={{ backgroundColor: 'var(--bg-chart)' }}>
                <MathGeoCanvas mode={geoMode} theme={theme} onReadout={setReadout} />
                <span className="absolute top-3 left-4 caption-4 font-mono text-ink-tertiary pointer-events-none select-none">
                  FIG. 0{GEO_MODES.findIndex((g) => g.id === geoMode) + 1}
                </span>
                <span className="absolute bottom-3 right-4 caption-4 font-mono text-ink-tertiary pointer-events-none select-none hidden sm:inline">
                  {activeGeo.hint}
                </span>
              </div>

              <div className="divider-h" />
              <div className="p-2 flex flex-wrap sm:grid sm:grid-cols-5 gap-1" style={{ backgroundColor: 'var(--bg-surface-soft)' }}>
                {GEO_MODES.map((m) => {
                  const active = geoMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setGeoMode(m.id)}
                      className="relative flex-1 sm:flex-initial py-2 px-2 button-xsm rounded-glass-xs transition-colors text-center whitespace-nowrap cursor-pointer"
                      style={{ color: active ? 'var(--active-nav-ink)' : 'var(--text-secondary)' }}
                    >
                      {active && (
                        <motion.span
                          layoutId="geo-mode-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-glass-xs"
                          style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }}
                        />
                      )}
                      <span className="relative z-10">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          </div>
        </div>

        {/* Clickable Core Theorem Ribbon (real probability formulas, pauses on hover!) */}
        <div className="lp-ribbon glass-surface rounded-glass-sm p-3 overflow-hidden formula-marquee-wrap" aria-label="核心定理快捷入口">
          <div className="formula-marquee-track gap-3">
            {[...THEOREM_CHIPS, ...THEOREM_CHIPS].map((chip, idx) => (
              <button
                key={`${chip.label}-${idx}`}
                type="button"
                onClick={() => onEnterWorkspace('formulas', false, chip.chapterId)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 border transition-all hover:scale-105 cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--bg-chip)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: chip.tone }} />
                <span className="caption-3 text-ink-primary whitespace-nowrap">{chip.label}</span>
                <span className="caption-4 font-mono text-ink-tertiary whitespace-nowrap">{chip.expr}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 6 Portal Cards with Silky 3D Tilt, Specular Sheen & Real Mathematical SVG Motifs */}
        <section aria-label="功能模块入口" className="lp-module-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {MODULES.map((mod, idx) => (
            <div key={mod.view} className="lp-module-card h-full">
              <GlassCard
                tone={mod.tone}
                tilt
                maxTilt={11.5}
                ambient
                sheen
                sheenDelay={idx * 0.85}
                className="rounded-glass h-full"
              >
                <button
                  type="button"
                  onClick={() => onEnterWorkspace(mod.view)}
                  className="group w-full h-full p-6 text-left flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-start justify-between w-full gap-3">
                    <span
                      className="w-12 h-12 rounded-glass-sm inline-flex items-center justify-center shrink-0 transition-transform duration-300 ease-glass group-hover:scale-110"
                      style={{ backgroundColor: mod.softVar, color: mod.colorVar }}
                    >
                      {mod.icon}
                    </span>
                    <div className="flex items-center gap-2">
                      <PortalSpark view={mod.view} color={mod.colorVar} />
                      <span
                        className="caption-4 font-mono text-ink-tertiary rounded-full px-2 py-1 border"
                        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-chip)' }}
                      >
                        {mod.code}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="title-2 font-semibold text-ink-primary flex items-center justify-between w-full">
                      <span>{mod.title}</span>
                      <ArrowUpRight
                        size={18}
                        className="text-ink-tertiary transition-transform duration-200 ease-glass group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    </h2>
                    <p className="mt-2 body-6 text-ink-secondary">{mod.desc}</p>
                  </div>
                </button>
              </GlassCard>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};
