import React, { useMemo, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlass,
  Copy,
  Check,
  CaretDown,
  CheckCircle,
  Circle,
  WarningCircle,
  Lightbulb,
  X,
} from '@phosphor-icons/react';
import { CHAPTERS, CHAPTER_MAP, ChapterId } from '../data/chapters';
import { FORMULAS, FormulaItem, FormulaTag } from '../data/formulas';
import { MathFormula } from './MathFormula';
import { GlassCard, GlassTone } from './GlassCard';
import { gsap, useGSAP, ScrollTrigger, EASE_SMOOTH, refreshScrollTriggersSoon } from '../lib/gsap';

interface FormulaVaultViewProps {
  selectedChapter: ChapterId | 'all';
  onChangeChapter: (chapter: ChapterId | 'all') => void;
  masteredFormulas: string[];
  onToggleMastered: (id: string) => void;
}

type StatusFilter = 'all' | 'must' | 'unmastered' | 'mastered';
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TAG_MAP: Record<FormulaTag, { tone: GlassTone; color: string; soft: string; border: string }> = {
  必背: { tone: 'iris', color: 'var(--accent-iris)', soft: 'var(--accent-iris-soft)', border: 'var(--accent-iris-border)' },
  高频: { tone: 'jade', color: 'var(--accent-jade)', soft: 'var(--accent-jade-soft)', border: 'var(--accent-jade-border)' },
  理解: { tone: 'sky', color: 'var(--accent-sky)', soft: 'var(--accent-sky-soft)', border: 'var(--accent-sky-border)' },
};

async function copyLatexText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fallback */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

const FormulaCard: React.FC<{
  item: FormulaItem;
  isMastered: boolean;
  onToggleMastered: (id: string) => void;
}> = ({ item, isMastered, onToggleMastered }) => {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const ch = CHAPTER_MAP[item.chapterId];
  const tag = TAG_MAP[item.tag];

  const handleCopy = useCallback(async () => {
    if (await copyLatexText(item.latex)) {
      setCopied(true);
      setPulseKey((k) => k + 1);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, [item.latex]);

  const handleToggleExpand = () => {
    setExpanded((p) => !p);
    refreshScrollTriggersSoon(380);
  };

  return (
    <GlassCard tone={isMastered ? 'jade' : tag.tone} tilt maxTilt={6.5} sheen={false} className="rounded-glass h-full">
      <article className="p-6 flex flex-col h-full">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="caption-4 font-mono text-ink-tertiary">{ch.number} {ch.shortTitle}</span>
              <span
                className="caption-3 rounded-full border px-2 py-0.5"
                style={{ backgroundColor: tag.soft, borderColor: tag.border, color: tag.color }}
              >
                {item.tag}
              </span>
            </div>
            <h3 className="title-2 font-semibold text-ink-primary">{item.title}</h3>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => onToggleMastered(item.id)}
            aria-pressed={isMastered}
            className="shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-2 caption-3 border transition-all min-h-[36px] cursor-pointer"
            style={{
              backgroundColor: isMastered ? 'var(--accent-jade)' : 'var(--bg-chip)',
              borderColor: isMastered ? 'var(--accent-jade)' : 'var(--border-hairline)',
              color: isMastered ? 'var(--text-inverted)' : 'var(--text-secondary)',
            }}
          >
            {isMastered ? <CheckCircle size={15} weight="fill" /> : <Circle size={15} />}
            <span>{isMastered ? '已掌握' : '标记'}</span>
          </motion.button>
        </div>

        <div className="mt-4 glass-inset rounded-glass-sm p-4 flex flex-col gap-3">
          <div className="min-h-[82px] flex items-center justify-center text-center">
            <MathFormula tex={item.latex} display />
          </div>
          <div className="divider-h" />
          <div className="flex items-center justify-between gap-2">
            <span className="caption-5 font-mono text-ink-tertiary truncate max-w-[62%]">
              {item.latex.replace(/\\begin\{gathered\}|\\end\{gathered\}/g, '').replace(/\\\\\[4pt\]/g, ' · ').replace(/\s+/g, ' ').trim()}
            </span>
            <motion.button
              key={pulseKey}
              type="button"
              initial={pulseKey > 0 ? { scale: 0.9 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
              onClick={handleCopy}
              className="shrink-0 inline-flex items-center gap-1 rounded-glass-xs px-3 py-2 caption-3 border transition-all cursor-pointer"
              style={{
                backgroundColor: copied ? 'var(--accent-jade-soft)' : 'var(--bg-chip)',
                borderColor: copied ? 'var(--accent-jade-border)' : 'var(--border-hairline)',
                color: copied ? 'var(--accent-jade)' : 'var(--text-primary)',
              }}
            >
              {copied ? <><Check size={14} weight="bold" /><span>已复制</span></> : <><Copy size={14} /><span>复制 LaTeX</span></>}
            </motion.button>
          </div>
        </div>

        <p className="body-6 text-ink-secondary mt-4 flex-1">{item.description}</p>

        <div className="divider-h mt-4" />
        <button
          type="button"
          onClick={handleToggleExpand}
          aria-expanded={expanded}
          className="mt-3 w-full flex items-center justify-between button-xsm text-ink-secondary hover:text-ink-primary transition-colors cursor-pointer"
        >
          <span>典型适用场景与避坑提示</span>
          <CaretDown size={16} style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 320ms cubic-bezier(0.22,1,0.36,1)' }} />
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.34, ease: EASE }}
              className="overflow-hidden"
            >
              <div className="pt-3 space-y-3">
                <div className="rounded-glass-xs p-3 flex items-start gap-2 border" style={{ backgroundColor: 'var(--accent-jade-soft)', borderColor: 'var(--accent-jade-border)' }}>
                  <Lightbulb size={16} weight="fill" className="shrink-0 mt-0.5" style={{ color: 'var(--accent-jade)' }} />
                  <div className="caption-2 text-ink-secondary">
                    <span className="caption-3 block mb-1" style={{ color: 'var(--accent-jade)' }}>典型适用场景</span>
                    {item.scenario}
                    {item.example && <span className="block mt-1 text-ink-primary">速例：{item.example}</span>}
                  </div>
                </div>
                <div className="rounded-glass-xs p-3 flex items-start gap-2 border" style={{ backgroundColor: 'var(--accent-rose-soft)', borderColor: 'var(--accent-rose-border)' }}>
                  <WarningCircle size={16} weight="fill" className="shrink-0 mt-0.5" style={{ color: 'var(--accent-rose)' }} />
                  <div className="caption-2 text-ink-secondary">
                    <span className="caption-3 block mb-1" style={{ color: 'var(--accent-rose)' }}>易错提醒</span>
                    {item.pitfall}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>
    </GlassCard>
  );
};

export const FormulaVaultView: React.FC<FormulaVaultViewProps> = ({
  selectedChapter,
  onChangeChapter,
  masteredFormulas,
  onToggleMastered,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const gridRef = useRef<HTMLDivElement>(null);
  const masteredSet = useMemo(() => new Set(masteredFormulas), [masteredFormulas]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FORMULAS.filter((item) => {
      if (selectedChapter !== 'all' && item.chapterId !== selectedChapter) return false;
      if (statusFilter === 'must' && item.tag !== '必背') return false;
      if (statusFilter === 'mastered' && !masteredSet.has(item.id)) return false;
      if (statusFilter === 'unmastered' && masteredSet.has(item.id)) return false;
      if (!q) return true;
      return [item.title, item.description, item.scenario, item.pitfall, item.latex, ...item.keywords, CHAPTER_MAP[item.chapterId].title]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [selectedChapter, statusFilter, searchQuery, masteredSet]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('.fv-card-item', gridRef.current);
        if (cards.length === 0) return;
        gsap.set(cards, { autoAlpha: 0, y: 18 });
        ScrollTrigger.batch(cards, {
          interval: 0.08,
          batchMax: 6,
          start: 'top 94%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.05,
              ease: EASE_SMOOTH,
              overwrite: true,
            }),
        });
        ScrollTrigger.refresh();
      });
    },
    { dependencies: [filtered.length, selectedChapter, statusFilter, searchQuery], scope: gridRef, revertOnUpdate: true },
  );

  return (
    <div className="space-y-6">
      <GlassCard tone="iris" tilt={false} sheen={false} className="rounded-glass">
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-xl">
              <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-tertiary pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索公式名称、考点或关键词…"
                className="glass-input w-full rounded-glass-sm pl-10 pr-10 py-3 body-6"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="清空搜索"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-tertiary hover:text-ink-primary cursor-pointer"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-glass-sm p-1 border" style={{ backgroundColor: 'var(--bg-recess)', borderColor: 'var(--border-hairline)' }}>
              {([
                { id: 'all', label: '全部' },
                { id: 'must', label: '必背' },
                { id: 'unmastered', label: '待掌握' },
                { id: 'mastered', label: '已掌握' },
              ] as Array<{ id: StatusFilter; label: string }>).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className="relative rounded-glass-xs px-3 py-2 button-xsm transition-colors cursor-pointer"
                    style={{ color: active ? 'var(--active-nav-ink)' : 'var(--text-secondary)' }}
                  >
                    {active && (
                      <motion.span
                        layoutId="vault-status-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="absolute inset-0 rounded-glass-xs"
                        style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }}
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divider-h" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeChapter('all')}
                className="rounded-full px-3 py-2 caption-3 border transition-all cursor-pointer"
                style={{
                  backgroundColor: selectedChapter === 'all' ? 'var(--text-primary)' : 'var(--bg-chip)',
                  color: selectedChapter === 'all' ? 'var(--text-inverted)' : 'var(--text-secondary)',
                  borderColor: selectedChapter === 'all' ? 'var(--text-primary)' : 'var(--border-hairline)',
                }}
              >
                全部章节
              </button>
              {CHAPTERS.map((ch) => {
                const active = selectedChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onChangeChapter(ch.id)}
                    className="rounded-full px-3 py-2 caption-3 border transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--text-primary)' : 'var(--bg-chip)',
                      color: active ? 'var(--text-inverted)' : 'var(--text-secondary)',
                      borderColor: active ? 'var(--text-primary)' : 'var(--border-hairline)',
                    }}
                  >
                    <span className="font-mono opacity-75 mr-1">{ch.number}</span>
                    {ch.shortTitle}
                  </button>
                );
              })}
            </div>

            <span className="caption-4 font-mono text-ink-tertiary whitespace-nowrap tabular-nums">
              {filtered.length} / {FORMULAS.length} 条
            </span>
          </div>
        </div>
      </GlassCard>

      {filtered.length === 0 ? (
        <GlassCard tone="rose" tilt maxTilt={3} className="rounded-glass">
          <div className="p-12 text-center">
            <p className="title-2 font-semibold text-ink-primary">未找到匹配公式</p>
            <p className="body-6 text-ink-secondary mt-2">请尝试更换关键词或清空筛选条件。</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                onChangeChapter('all');
              }}
              className="btn-glass mt-6"
            >
              清空筛选
            </button>
          </div>
        </GlassCard>
      ) : (
        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-start">
          {filtered.map((item) => (
            <div key={item.id} className="fv-card-item">
              <FormulaCard
                item={item}
                isMastered={masteredSet.has(item.id)}
                onToggleMastered={onToggleMastered}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
