import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Function as FunctionIcon,
  Sliders,
  ChartBar,
  Table,
  Exam,
  SidebarSimple,
  House,
  CalendarBlank,
  BookmarkSimple,
  List,
  X,
  Check,
} from '@phosphor-icons/react';
import { WorkspaceViewId } from './LandingPage';
import { ThemeToggle, ThemeMode } from './ThemeToggle';
import { BrandMark } from './BrandMark';
import { gsap, useGSAP, EASE_SMOOTH } from '../lib/gsap';

interface WorkspaceShellProps {
  activeView: WorkspaceViewId;
  onSelectView: (view: WorkspaceViewId, openMistakes?: boolean) => void;
  onBackToLanding: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  daysRemaining: number;
  examDate: string;
  onUpdateExamDate: (date: string) => void;
  mistakeCount: number;
  totalMasteryPercent: number;
  children: React.ReactNode;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const VIEW_META: Record<
  WorkspaceViewId,
  { label: string; short: string; subtitle: string; icon: React.ReactNode; accent: string }
> = {
  dashboard: {
    label: '复习概览',
    short: '概览',
    subtitle: '查看倒计时、三环掌握度与各章节完成进度',
    icon: <Compass size={19} />,
    accent: 'var(--accent-jade)',
  },
  formulas: {
    label: '公式速查',
    short: '公式',
    subtitle: '30 个高频公式，支持检索、标记掌握与复制 LaTeX',
    icon: <FunctionIcon size={19} />,
    accent: 'var(--accent-iris)',
  },
  explorer: {
    label: '分布演示',
    short: '分布',
    subtitle: '调整参数实时查看密度曲线、CDF 与区间概率',
    icon: <Sliders size={19} />,
    accent: 'var(--accent-sky)',
  },
  clt: {
    label: '中心极限定理',
    short: '极限',
    subtitle: '反复抽样模拟，观察样本均值分布收敛成正态',
    icon: <ChartBar size={19} />,
    accent: 'var(--accent-jade)',
  },
  matrix: {
    label: '分布对比表',
    short: '对比',
    subtitle: '8 个常见分布的记号、缩略曲线、期望与方差',
    icon: <Table size={19} />,
    accent: 'var(--accent-sky)',
  },
  quiz: {
    label: '自测与错题',
    short: '自测',
    subtitle: '15 道典型选择题、分步解析与错题收藏本',
    icon: <Exam size={19} />,
    accent: 'var(--accent-rose)',
  },
};

const VIEW_ORDER: WorkspaceViewId[] = [
  'dashboard',
  'formulas',
  'explorer',
  'clt',
  'matrix',
  'quiz',
];

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  activeView,
  onSelectView,
  onBackToLanding,
  theme,
  onToggleTheme,
  daysRemaining,
  examDate,
  onUpdateExamDate,
  mistakeCount,
  totalMasteryPercent,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [draftDate, setDraftDate] = useState(examDate);
  const [dateError, setDateError] = useState('');
  const popRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftDate(examDate);
  }, [examDate]);

  useEffect(() => {
    if (!dateOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setDateOpen(false);
        setDateError('');
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [dateOpen]);

  // Smooth GSAP view-transition entrance on module switch (never stalls child layoutId!)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.ws-stage-panel',
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.42, ease: EASE_SMOOTH, clearProps: 'transform' },
        );
      });
    },
    { dependencies: [activeView], scope: stageRef },
  );

  const handleSaveDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDate || !/^\d{4}-\d{2}-\d{2}$/.test(draftDate)) {
      setDateError('请选择有效日期。');
      return;
    }
    const chosen = new Date(`${draftDate}T00:00:00`);
    if (Number.isNaN(chosen.getTime())) {
      setDateError('日期格式无效。');
      return;
    }
    onUpdateExamDate(draftDate);
    setDateError('');
    setDateOpen(false);
  };

  const currentMeta = VIEW_META[activeView];
  const countdownText =
    daysRemaining > 0
      ? `距期末 ${daysRemaining} 天`
      : daysRemaining === 0
        ? '今日考试'
        : `已过 ${Math.abs(daysRemaining)} 天`;

  return (
    <div className="relative z-10 min-h-screen flex">
      {/* Desktop Collapsible Frosted Sidebar (>= lg) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 84 : 268 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="hidden lg:flex flex-col sticky top-0 h-screen p-3 shrink-0 z-30"
        aria-label="模块侧边栏"
      >
        <div className="glass-sidebar rounded-glass-sm h-full flex flex-col justify-between p-3 overflow-hidden">
          <div className="space-y-4">
            <div className={`flex items-center ${collapsed ? 'flex-col gap-2' : 'justify-between gap-2'} px-1 pt-1`}>
              <button
                type="button"
                onClick={onBackToLanding}
                title="返回首页"
                className="flex items-center gap-3 rounded-glass-xs p-1 hover:opacity-85 transition-opacity min-w-0 cursor-pointer"
              >
                <BrandMark size={32} />
                {!collapsed && (
                  <div className="text-left min-w-0">
                    <span className="title-4 font-semibold text-ink-primary block truncate">
                      概率论复习台
                    </span>
                    <span className="caption-4 font-mono text-ink-tertiary block truncate">
                      总进度 {totalMasteryPercent}%
                    </span>
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? '展开侧边栏' : '收起侧边栏'}
                title={collapsed ? '展开侧边栏' : '收起侧边栏'}
                className="w-10 h-10 rounded-glass-xs inline-flex items-center justify-center text-ink-secondary hover:text-ink-primary transition-colors shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-chip)' }}
              >
                <SidebarSimple
                  size={18}
                  style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 340ms cubic-bezier(0.22,1,0.36,1)' }}
                />
              </button>
            </div>

            <div className="divider-h" />

            <nav aria-label="工作台模块导航" className="space-y-2">
              {VIEW_ORDER.map((id) => {
                const meta = VIEW_META[id];
                const isActive = activeView === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectView(id)}
                    title={collapsed ? meta.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative w-full flex items-center ${
                      collapsed ? 'justify-center px-0' : 'justify-between px-3'
                    } py-3 rounded-glass-xs button-sm transition-colors cursor-pointer`}
                    style={{
                      color: isActive ? 'var(--active-nav-ink)' : 'var(--text-secondary)',
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-glass-xs"
                        style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-3 min-w-0">
                      <span className="shrink-0">{meta.icon}</span>
                      {!collapsed && <span className="truncate">{meta.label}</span>}
                    </span>
                    {!collapsed && id === 'quiz' && mistakeCount > 0 && (
                      <span
                        className="relative z-10 font-mono caption-3 rounded-full px-2 py-0.5 tabular-nums"
                        style={{
                          backgroundColor: isActive ? 'rgba(255,255,255,0.28)' : 'var(--accent-rose-soft)',
                          color: isActive ? 'var(--active-nav-ink)' : 'var(--accent-rose)',
                        }}
                      >
                        {mistakeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3">
            <div className="divider-h" />

            {!collapsed && (
              <button
                type="button"
                onClick={() => onSelectView('quiz', true)}
                className="w-full rounded-glass-xs px-3 py-2 flex items-center justify-between button-xsm border transition-all active:scale-95 cursor-pointer min-h-[40px]"
                style={{
                  backgroundColor: 'var(--accent-rose-soft)',
                  borderColor: 'var(--accent-rose-border)',
                  color: 'var(--accent-rose)',
                }}
              >
                <span className="inline-flex items-center gap-2">
                  <BookmarkSimple size={15} weight="fill" />
                  <span>错题与收藏本</span>
                </span>
                <span className="font-mono tabular-nums">{mistakeCount}</span>
              </button>
            )}

            <div className={`flex ${collapsed ? 'flex-col items-center gap-2' : 'items-center justify-between gap-2'}`}>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} compact={collapsed} />
              <button
                type="button"
                onClick={onBackToLanding}
                title="返回首页引导页"
                className={`btn-glass ${collapsed ? 'w-10 h-10 p-0 rounded-full' : 'flex-1 py-2 px-3 rounded-glass-xs button-xsm min-h-[40px]'}`}
              >
                <House size={15} />
                {!collapsed && <span>首页</span>}
              </button>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Stage */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 px-3 sm:px-6 lg:px-8 pt-3 sm:pt-4">
          <div className="glass-surface rounded-glass-sm px-3 sm:px-6 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="打开模块菜单"
                className="lg:hidden w-10 h-10 rounded-glass-xs inline-flex items-center justify-center text-ink-primary shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--bg-chip)' }}
              >
                <List size={20} />
              </button>

              <span className="w-2 h-8 rounded-full shrink-0 hidden sm:block" style={{ backgroundColor: currentMeta.accent }} aria-hidden="true" />
              <div className="min-w-0">
                <h1 className="title-3 sm:title-2 font-semibold text-ink-primary truncate">
                  {currentMeta.label}
                </h1>
                <p className="caption-4 text-ink-tertiary hidden sm:block truncate">
                  {currentMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative" ref={popRef}>
                <button
                  type="button"
                  onClick={() => {
                    setDateOpen((p) => !p);
                    setDateError('');
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-3 py-2 caption-3 border transition-all active:scale-95 whitespace-nowrap cursor-pointer min-h-[40px]"
                  style={{
                    backgroundColor: 'var(--accent-jade-soft)',
                    borderColor: 'var(--accent-jade-border)',
                    color: 'var(--accent-jade)',
                  }}
                >
                  <CalendarBlank size={15} />
                  <span className="tabular-nums">{countdownText}</span>
                </button>

                <AnimatePresence>
                  {dateOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.95 }}
                      transition={{ duration: 0.24, ease: EASE }}
                      className="glass-surface-strong absolute right-0 top-12 w-72 rounded-glass-sm p-4 z-50"
                      role="dialog"
                      aria-label="设定期末考试日期"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="title-4 font-semibold text-ink-primary">设定期末日期</span>
                        <button
                          type="button"
                          onClick={() => setDateOpen(false)}
                          className="rounded-lg p-1 text-ink-tertiary hover:text-ink-primary cursor-pointer"
                          aria-label="关闭"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <form onSubmit={handleSaveDate} className="space-y-3" noValidate>
                        <input
                          type="date"
                          value={draftDate}
                          onChange={(e) => {
                            setDraftDate(e.target.value);
                            if (dateError) setDateError('');
                          }}
                          className="glass-input w-full rounded-glass-xs px-3 py-2 body-6 tabular-nums"
                        />
                        {dateError && <p className="caption-4" style={{ color: 'var(--accent-rose)' }}>{dateError}</p>}
                        <button type="submit" className="btn-prism w-full py-2 rounded-glass-xs">
                          <Check size={16} weight="bold" />
                          <span>保存倒计时</span>
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="lg:hidden">
                <ThemeToggle theme={theme} onToggle={onToggleTheme} compact />
              </div>
              <div className="hidden lg:block">
                <ThemeToggle theme={theme} onToggle={onToggleTheme} />
              </div>
            </div>
          </div>
        </header>

        <main ref={stageRef} id="main-content" className="flex-1 px-3 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-12">
          <div key={activeView} className="ws-stage-panel mx-auto max-w-[1200px]">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Slide-Over Frosted Drawer (< lg) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.36, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="glass-sidebar h-full w-[280px] p-6 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BrandMark size={34} />
                    <div>
                      <span className="title-4 font-semibold text-ink-primary block">概率论复习台</span>
                      <span className="caption-4 font-mono text-ink-tertiary block">进度 {totalMasteryPercent}%</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="关闭菜单"
                    className="w-10 h-10 rounded-glass-xs inline-flex items-center justify-center text-ink-secondary cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-chip)' }}
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="divider-h" />

                <nav className="space-y-2" aria-label="移动端抽屉导航">
                  {VIEW_ORDER.map((id) => {
                    const meta = VIEW_META[id];
                    const isActive = activeView === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          onSelectView(id);
                          setDrawerOpen(false);
                        }}
                        className="w-full flex items-center justify-between rounded-glass-xs px-4 py-3 button-sm cursor-pointer"
                        style={{
                          background: isActive ? 'var(--active-nav-bg)' : 'transparent',
                          color: isActive ? 'var(--active-nav-ink)' : 'var(--text-primary)',
                          boxShadow: isActive ? 'var(--active-nav-shadow)' : 'none',
                        }}
                      >
                        <span className="flex items-center gap-3">
                          {meta.icon}
                          <span>{meta.label}</span>
                        </span>
                        {id === 'quiz' && mistakeCount > 0 && (
                          <span className="font-mono caption-4">{mistakeCount}</span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-3">
                <div className="divider-h" />
                <div className="flex items-center justify-between gap-2">
                  <ThemeToggle theme={theme} onToggle={onToggleTheme} />
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onBackToLanding();
                    }}
                    className="btn-glass flex-1 py-2 button-xsm rounded-glass-xs min-h-[40px]"
                  >
                    <House size={15} />
                    <span>返回首页</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom 6-Tab Dock (< lg) */}
      <nav
        aria-label="移动端底部模块切换"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-2 safe-pb pointer-events-none"
      >
        <div className="glass-sidebar pointer-events-auto mx-auto max-w-[460px] rounded-glass-sm p-1 grid grid-cols-6 gap-0.5">
          {VIEW_ORDER.map((id) => {
            const meta = VIEW_META[id];
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectView(id)}
                className="relative flex flex-col items-center justify-center gap-0.5 rounded-glass-xs py-2 transition-colors active:scale-95 cursor-pointer"
                style={{ color: isActive ? 'var(--active-nav-ink)' : 'var(--text-secondary)' }}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-bottom-active"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-glass-xs"
                    style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }}
                  />
                )}
                <span className="relative z-10">{meta.icon}</span>
                <span className="relative z-10 caption-3">{meta.short}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
