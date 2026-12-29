import React, { useRef } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookmarkSimple,
  CalendarBlank,
  Intersect,
  ChartLine,
  Compass,
  Sigma,
  TrendUp,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import { CHAPTERS, ChapterId, ChapterMeta } from '../data/chapters';
import { GlassCard, GlassTone } from './GlassCard';
import { ChapterMotif } from './MathMotifs';
import CountUp from './bits/CountUp';
import GlareHover from './bits/GlareHover';
import { WorkspaceViewId } from './LandingPage';
import { gsap, useGSAP, EASE_SMOOTH, EASE_OUT_EXPO } from '../lib/gsap';

interface DashboardViewProps {
  totalMasteryPercent: number;
  masteredFormulaCount: number;
  totalFormulaCount: number;
  correctQuizCount: number;
  answeredQuizCount: number;
  totalQuizCount: number;
  mistakeCount: number;
  daysRemaining: number;
  examDate: string;
  formulaStatsByChapter: Record<ChapterId, { mastered: number; total: number }>;
  quizStatsByChapter: Record<ChapterId, { correct: number; total: number }>;
  onSelectChapter: (chapterId: ChapterId) => void;
  onNavigateView: (view: WorkspaceViewId, openMistakes?: boolean) => void;
}

const CHAPTER_ICONS: Record<ChapterId, React.ReactNode> = {
  events: <Intersect size={20} />,
  rv1d: <ChartLine size={20} />,
  rv2d: <Compass size={20} />,
  moments: <Sigma size={20} />,
  limit: <TrendUp size={20} />,
  inference: <SlidersHorizontal size={20} />,
};

/* Remap chapter semantic tones strictly to zero-orange botanical prism tokens */
const TONE_MAP: Record<ChapterMeta['tone'], { tone: GlassTone; color: string; soft: string; border: string }> = {
  sage: { tone: 'jade', color: 'var(--accent-jade)', soft: 'var(--accent-jade-soft)', border: 'var(--accent-jade-border)' },
  amber: { tone: 'iris', color: 'var(--accent-iris)', soft: 'var(--accent-iris-soft)', border: 'var(--accent-iris-border)' },
  slate: { tone: 'sky', color: 'var(--accent-sky)', soft: 'var(--accent-sky-soft)', border: 'var(--accent-sky-border)' },
  coral: { tone: 'rose', color: 'var(--accent-rose)', soft: 'var(--accent-rose-soft)', border: 'var(--accent-rose-border)' },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  totalMasteryPercent,
  masteredFormulaCount,
  totalFormulaCount,
  correctQuizCount,
  answeredQuizCount,
  totalQuizCount,
  mistakeCount,
  daysRemaining,
  examDate,
  formulaStatsByChapter,
  quizStatsByChapter,
  onSelectChapter,
  onNavigateView,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);

  // Triple concentric confidence-contour progress rings (Total, Formulas, Quiz)
  const r1 = 70;
  const r2 = 56;
  const r3 = 42;
  const c1 = 2 * Math.PI * r1;
  const c2 = 2 * Math.PI * r2;
  const c3 = 2 * Math.PI * r3;

  const totalPct = Math.max(0, Math.min(100, totalMasteryPercent));
  const formulaPct = totalFormulaCount > 0 ? Math.round((masteredFormulaCount / totalFormulaCount) * 100) : 0;
  const quizPct = totalQuizCount > 0 ? Math.round((correctQuizCount / totalQuizCount) * 100) : 0;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.dash-hero', { y: 18, autoAlpha: 0, duration: 0.55, stagger: 0.08, ease: EASE_SMOOTH });
        gsap.fromTo(
          '.dial-ring-1',
          { strokeDashoffset: c1 },
          { strokeDashoffset: c1 * (1 - totalPct / 100), duration: 1.0, ease: EASE_OUT_EXPO },
        );
        gsap.fromTo(
          '.dial-ring-2',
          { strokeDashoffset: c2 },
          { strokeDashoffset: c2 * (1 - formulaPct / 100), duration: 1.1, delay: 0.08, ease: EASE_OUT_EXPO },
        );
        gsap.fromTo(
          '.dial-ring-3',
          { strokeDashoffset: c3 },
          { strokeDashoffset: c3 * (1 - quizPct / 100), duration: 1.2, delay: 0.16, ease: EASE_OUT_EXPO },
        );
        gsap.from('.dash-chapter-card', {
          y: 30,
          rotationX: 13,
          rotationY: -6,
          scale: 0.94,
          autoAlpha: 0,
          duration: 0.68,
          stagger: 0.07,
          ease: 'back.out(1.6)',
          transformPerspective: 680,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.dash-chapter-grid',
            start: 'top 92%',
            once: true,
          },
        });
        gsap.fromTo(
          '.dash-bar-fill',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.85, stagger: 0.05, ease: EASE_OUT_EXPO, transformOrigin: 'left center' },
        );
      });
    },
    { dependencies: [totalPct, formulaPct, quizPct], scope: rootRef },
  );

  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <div ref={rootRef} className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="dash-hero xl:col-span-7">
          <GlassCard tone="jade" ambient tilt maxTilt={5.5} sheenDelay={0.3} className="rounded-glass h-full">
          <div className="p-6 sm:p-8 h-full flex flex-col justify-between gap-6">
            <div>
              <span
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 caption-4 font-mono border mb-4"
                style={{
                  backgroundColor: 'var(--accent-jade-soft)',
                  borderColor: 'var(--accent-jade-border)',
                  color: 'var(--accent-jade)',
                }}
              >
                <span className="w-2 h-2 rounded-full animate-beacon" style={{ backgroundColor: 'var(--accent-jade)' }} />
                目标考试 · {examDate}
              </span>
              <h2 className="heading-3 text-prism-gradient">期末复习进度</h2>
              <p className="mt-3 body-3 text-ink-secondary max-w-[520px]">
                左侧切换公式速查、分布演示、中心极限定理模拟、分布对比表或自测题。右侧三环分别映射总进度、公式掌握率与自测正确率。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <GlareHover borderRadius="16px" glareColor="#ffffff" glareOpacity={0.32} className="border-0">
                <button type="button" onClick={() => onNavigateView('quiz')} className="btn-prism min-h-[48px]">
                  <span>开始自测</span>
                  <ArrowRight size={17} weight="bold" />
                </button>
              </GlareHover>
              <button type="button" onClick={() => onNavigateView('explorer')} className="btn-glass min-h-[48px]">
                <span>打开分布演示</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('quiz', true)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 button-xsm border transition-all active:scale-95 min-h-[44px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-rose-soft)',
                  borderColor: 'var(--accent-rose-border)',
                  color: 'var(--accent-rose)',
                }}
              >
                <BookmarkSimple size={15} weight="fill" />
                <span>错题本 {mistakeCount}</span>
              </button>
            </div>
          </div>
          </GlassCard>
        </div>

        {/* Triple Concentric Confidence-Contour Mastery Dial */}
        <div className="dash-hero xl:col-span-5">
          <GlassCard tone="iris" ambient tilt maxTilt={7} sheenDelay={1.2} className="rounded-glass h-full">
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6 h-full">
            <div className="flex items-center justify-between">
              <h3 className="title-3 font-semibold text-ink-primary">三环掌握度</h3>
              <span
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 caption-3 font-mono border"
                style={{
                  backgroundColor: 'var(--accent-iris-soft)',
                  borderColor: 'var(--accent-iris-border)',
                  color: 'var(--accent-iris)',
                }}
              >
                <CalendarBlank size={14} />
                <span>{Math.max(0, daysRemaining)} 天</span>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative flex items-center justify-center w-[184px] h-[184px] shrink-0">
                <svg viewBox="0 0 184 184" className="absolute inset-0 w-full h-full animate-spin-reverse" aria-hidden="true">
                  {ticks.map((deg) => (
                    <line
                      key={deg}
                      x1="92" y1="6" x2="92" y2={deg % 30 === 0 ? '13' : '10'}
                      stroke="var(--text-tertiary)"
                      strokeOpacity={deg % 30 === 0 ? '0.42' : '0.18'}
                      strokeWidth={deg % 30 === 0 ? '1.5' : '1'}
                      transform={`rotate(${deg} 92 92)`}
                    />
                  ))}
                </svg>
                <svg width="168" height="168" viewBox="0 0 168 168" aria-hidden="true">
                  <circle cx="84" cy="84" r={r1} fill="none" stroke="var(--border-hairline)" strokeWidth="8" />
                  <circle cx="84" cy="84" r={r2} fill="none" stroke="var(--border-hairline)" strokeWidth="7" />
                  <circle cx="84" cy="84" r={r3} fill="none" stroke="var(--border-hairline)" strokeWidth="6" />
                  <circle
                    className="dial-ring-1"
                    cx="84" cy="84" r={r1} fill="none"
                    stroke="var(--accent-jade)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={c1}
                    strokeDashoffset={c1 * (1 - totalPct / 100)}
                    transform="rotate(-90 84 84)"
                  />
                  <circle
                    className="dial-ring-2"
                    cx="84" cy="84" r={r2} fill="none"
                    stroke="var(--accent-sky)" strokeWidth="7" strokeLinecap="round"
                    strokeDasharray={c2}
                    strokeDashoffset={c2 * (1 - formulaPct / 100)}
                    transform="rotate(-90 84 84)"
                  />
                  <circle
                    className="dial-ring-3"
                    cx="84" cy="84" r={r3} fill="none"
                    stroke="var(--accent-iris)" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={c3}
                    strokeDashoffset={c3 * (1 - quizPct / 100)}
                    transform="rotate(-90 84 84)"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="heading-5 font-mono text-ink-primary tabular-nums">
                    <CountUp to={totalPct} duration={1.0} suffix="%" />
                  </span>
                  <span className="caption-5 text-ink-tertiary">总进度</span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-3">
                <div className="glass-inset rounded-glass-sm p-3 flex items-center justify-between">
                  <span className="caption-4 text-ink-secondary inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-sky)' }} />
                    公式掌握
                  </span>
                  <span className="body-4 font-mono tabular-nums" style={{ color: 'var(--accent-sky)' }}>
                    <CountUp to={masteredFormulaCount} duration={0.8} /> / {totalFormulaCount}
                  </span>
                </div>
                <div className="glass-inset rounded-glass-sm p-3 flex items-center justify-between">
                  <span className="caption-4 text-ink-secondary inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-iris)' }} />
                    自测答对
                  </span>
                  <span className="body-4 font-mono tabular-nums" style={{ color: 'var(--accent-iris)' }}>
                    <CountUp to={correctQuizCount} duration={0.8} /> / {totalQuizCount}
                  </span>
                </div>
                <div className="glass-inset rounded-glass-sm p-3 flex items-center justify-between">
                  <span className="caption-4 text-ink-secondary inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent-jade)' }} />
                    已作答
                  </span>
                  <span className="body-4 font-mono text-ink-primary tabular-nums">
                    <CountUp to={answeredQuizCount} duration={0.8} /> 题
                  </span>
                </div>
              </div>
            </div>
          </div>
          </GlassCard>
        </div>
      </div>

      {/* 6 Chapter Cards with Real Mathematical SVG Motifs */}
      <div>
        <div className="flex items-end justify-between gap-4 mb-4">
          <h3 className="heading-6 text-ink-primary">各章节进度</h3>
          <span className="caption-4 text-ink-tertiary">点击进入对应章节公式速查</span>
        </div>

        <div className="dash-chapter-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {CHAPTERS.map((ch, idx) => {
            const fStat = formulaStatsByChapter[ch.id] || { mastered: 0, total: 1 };
            const qStat = quizStatsByChapter[ch.id] || { correct: 0, total: 1 };
            const pct = Math.round(((fStat.mastered + qStat.correct) / (fStat.total + qStat.total)) * 100);
            const tone = TONE_MAP[ch.tone];

            return (
              <div key={ch.id} className="dash-chapter-card h-full">
                <GlassCard tone={tone.tone} tilt maxTilt={11.5} ambient sheenDelay={idx * 0.9} className="rounded-glass h-full">
                  <button
                    type="button"
                    onClick={() => onSelectChapter(ch.id)}
                    className="group w-full h-full p-6 text-left flex flex-col justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3 w-full">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-12 h-12 rounded-glass-sm inline-flex items-center justify-center shrink-0 transition-transform duration-300 ease-glass group-hover:scale-110"
                          style={{ backgroundColor: tone.soft, color: tone.color }}
                        >
                          {CHAPTER_ICONS[ch.id]}
                        </span>
                        <div>
                          <span className="caption-4 font-mono text-ink-tertiary block">CH {ch.number}</span>
                          <h4 className="title-4 font-semibold text-ink-primary">{ch.title}</h4>
                        </div>
                      </div>
                      <span
                        className="rounded-full border px-2 py-0.5 caption-3 whitespace-nowrap"
                        style={{ backgroundColor: tone.soft, borderColor: tone.border, color: tone.color }}
                      >
                        {ch.weightTag}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <p className="caption-2 text-ink-secondary flex-1">{ch.summary}</p>
                      <ChapterMotif chapterId={ch.id} color={tone.color} className="w-20 h-10 shrink-0" />
                    </div>

                    <div className="w-full space-y-3">
                      <div>
                        <div className="flex items-center justify-between caption-4 mb-2 font-mono">
                          <span className="text-ink-tertiary">
                            公式 {fStat.mastered}/{fStat.total} · 自测 {qStat.correct}/{qStat.total}
                          </span>
                          <span className="font-semibold text-ink-primary tabular-nums">{pct}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border-hairline)' }}>
                          <div
                            className="dash-bar-fill h-full rounded-full"
                            style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${tone.color}, var(--accent-sky))` }}
                          />
                        </div>
                      </div>
                      <div className="divider-h" />
                      <div className="flex items-center justify-between caption-4 text-ink-tertiary">
                        <span className="truncate">{ch.examFocus}</span>
                        <ArrowUpRight size={16} className="shrink-0 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </div>
                    </div>
                  </button>
                </GlassCard>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
