import React, { useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookmarkSimple,
  CheckCircle,
  XCircle,
  CaretDown,
  ArrowCounterClockwise,
  Notebook,
  Exam,
  Eye,
  EyeSlash,
  Trash,
  NotePencil,
} from '@phosphor-icons/react';
import { CHAPTERS, CHAPTER_MAP, ChapterId } from '../data/chapters';
import { QUIZ_QUESTIONS, QuizQuestion } from '../data/questions';
import { RichMathText } from './MathFormula';
import { GlassCard } from './GlassCard';
import CountUp from './bits/CountUp';
import { ConfettiBurst } from './ConfettiBurst';
import { gsap, useGSAP, ScrollTrigger, EASE_SMOOTH, refreshScrollTriggersSoon } from '../lib/gsap';

export type QuizTabMode = 'practice' | 'mistakes';

interface QuizSectionProps {
  activeTab: QuizTabMode;
  onChangeTab: (tab: QuizTabMode) => void;
  quizAnswers: Record<string, string>;
  bookmarkedQuestions: string[];
  mistakeNotes: Record<string, string>;
  autoCollectMistakes: boolean;
  onAnswer: (questionId: string, optionKey: string, isCorrect: boolean) => void;
  onToggleBookmark: (questionId: string) => void;
  onUpdateNote: (questionId: string, note: string) => void;
  onToggleAutoCollect: (value: boolean) => void;
  onResetAnswers: () => void;
  onClearSingleAnswer: (questionId: string) => void;
}

type StatusFilter = 'all' | 'unanswered' | 'wrong';
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DIFF_MAP: Record<QuizQuestion['difficulty'], { color: string; soft: string; border: string }> = {
  基础: { color: 'var(--accent-jade)', soft: 'var(--accent-jade-soft)', border: 'var(--accent-jade-border)' },
  进阶: { color: 'var(--accent-sky)', soft: 'var(--accent-sky-soft)', border: 'var(--accent-sky-border)' },
  综合: { color: 'var(--accent-iris)', soft: 'var(--accent-iris-soft)', border: 'var(--accent-iris-border)' },
};

const QuestionCard: React.FC<{
  q: QuizQuestion;
  index: number;
  selectedOption?: string;
  isBookmarked: boolean;
  note: string;
  isMistakeView: boolean;
  blindRetry: boolean;
  onAnswer: (optionKey: string, isCorrect: boolean) => void;
  onToggleBookmark: () => void;
  onUpdateNote: (note: string) => void;
  onClearAnswer: () => void;
}> = ({ q, index, selectedOption, isBookmarked, note, isMistakeView, blindRetry, onAnswer, onToggleBookmark, onUpdateNote, onClearAnswer }) => {
  const [showSolution, setShowSolution] = useState(false);
  const [localReveal, setLocalReveal] = useState(false);
  const [showNote, setShowNote] = useState(note.length > 0);
  const [burstKey, setBurstKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const ch = CHAPTER_MAP[q.chapterId];
  const diff = DIFF_MAP[q.difficulty];

  const hasAnswered = Boolean(selectedOption) && (!blindRetry || localReveal);
  const isCorrect = hasAnswered && selectedOption === q.correctKey;

  const choose = (optKey: string) => {
    const ok = optKey === q.correctKey;
    onAnswer(optKey, ok);
    setLocalReveal(true);
    if (ok) setBurstKey((k) => k + 1);
    else { setShakeKey((k) => k + 1); setShowSolution(true); }
    refreshScrollTriggersSoon(380);
  };

  return (
    <div key={shakeKey > 0 ? `${q.id}-s-${shakeKey}` : q.id} className={shakeKey > 0 && hasAnswered && !isCorrect ? 'animate-quiz-shake' : ''}>
      <GlassCard tone={hasAnswered ? (isCorrect ? 'jade' : 'rose') : 'iris'} tilt maxTilt={3.5} sheen={false} className="rounded-glass !overflow-visible">
        <article className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono caption-3 rounded-full px-3 py-1 border" style={{ backgroundColor: 'var(--bg-recess)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}>
                Q{String(index + 1).padStart(2, '0')}
              </span>
              <span className="caption-4 font-mono text-ink-tertiary">{ch.number} {ch.shortTitle}</span>
              <span className="caption-3 rounded-full border px-2 py-0.5" style={{ backgroundColor: diff.soft, borderColor: diff.border, color: diff.color }}>{q.difficulty}</span>
              <span className="title-4 text-ink-primary hidden sm:inline">{q.title}</span>
            </div>

            <button
              type="button"
              onClick={onToggleBookmark}
              aria-pressed={isBookmarked}
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 caption-3 border transition-all active:scale-95 min-h-[36px] cursor-pointer"
              style={{
                backgroundColor: isBookmarked ? 'var(--accent-rose-soft)' : 'var(--bg-chip)',
                borderColor: isBookmarked ? 'var(--accent-rose-border)' : 'var(--border-hairline)',
                color: isBookmarked ? 'var(--accent-rose)' : 'var(--text-secondary)',
              }}
            >
              {isMistakeView && isBookmarked ? <><Trash size={14} /><span>移出</span></> : <><BookmarkSimple size={14} weight={isBookmarked ? 'fill' : 'regular'} /><span>{isBookmarked ? '已收藏' : '加入待复习'}</span></>}
            </button>
          </div>

          <div className="mt-4 body-3 text-ink-primary leading-7">
            <RichMathText text={q.stem} />
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt) => {
              const isPicked = hasAnswered && selectedOption === opt.key;
              const isRight = opt.key === q.correctKey;
              let bg = 'var(--bg-chip)';
              let bd = 'var(--border-hairline)';
              let fg = 'var(--text-primary)';
              if (hasAnswered) {
                if (isRight) { bg = 'var(--accent-jade-soft)'; bd = 'var(--accent-jade)'; }
                else if (isPicked && !isRight) { bg = 'var(--accent-rose-soft)'; bd = 'var(--accent-rose)'; }
                else { fg = 'var(--text-tertiary)'; }
              }
              return (
                <motion.button
                  key={opt.key}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => choose(opt.key)}
                  className="relative group rounded-glass-sm border p-4 text-left flex items-center gap-3 transition-all min-h-[56px] cursor-pointer"
                  style={{ backgroundColor: bg, borderColor: bd, color: fg }}
                >
                  {hasAnswered && isRight && isPicked && <ConfettiBurst burstKey={burstKey} />}
                  <span
                    className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full font-mono caption-3 border"
                    style={{
                      backgroundColor: hasAnswered && isRight ? 'var(--accent-jade)' : hasAnswered && isPicked && !isRight ? 'var(--accent-rose)' : 'var(--bg-recess)',
                      borderColor: hasAnswered && (isRight || isPicked) ? 'transparent' : 'var(--border-hairline)',
                      color: hasAnswered && (isRight || (isPicked && !isRight)) ? 'var(--text-inverted)' : 'var(--text-primary)',
                    }}
                  >
                    {opt.key}
                  </span>
                  <span className="flex-1 body-6"><RichMathText text={opt.text} /></span>
                  {hasAnswered && isRight && <CheckCircle size={18} weight="fill" style={{ color: 'var(--accent-jade)' }} className="shrink-0" />}
                  {hasAnswered && isPicked && !isRight && <XCircle size={18} weight="fill" style={{ color: 'var(--accent-rose)' }} className="shrink-0" />}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {hasAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 rounded-glass-sm border p-4 flex flex-wrap items-center justify-between gap-2"
                style={{
                  backgroundColor: isCorrect ? 'var(--accent-jade-soft)' : 'var(--accent-rose-soft)',
                  borderColor: isCorrect ? 'var(--accent-jade-border)' : 'var(--accent-rose-border)',
                  color: isCorrect ? 'var(--accent-jade)' : 'var(--accent-rose)',
                }}
              >
                <span className="flex items-center gap-2 body-5">
                  {isCorrect ? <CheckCircle size={18} weight="fill" /> : <XCircle size={18} weight="fill" />}
                  <span>{isCorrect ? '回答正确，思路精准。' : `回答有误，正确选项为 ${q.correctKey}。${isBookmarked ? ' 已收进错题本。' : ''}`}</span>
                </span>
                <button type="button" onClick={() => { onClearAnswer(); setLocalReveal(false); }} className="btn-glass py-1 px-3 button-xsm rounded-full">
                  <ArrowCounterClockwise size={13} /><span>重做</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="divider-h mt-4" />
          <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => { setShowSolution((p) => !p); refreshScrollTriggersSoon(380); }} className="inline-flex items-center gap-2 button-xsm text-ink-secondary hover:text-ink-primary cursor-pointer">
              <span>{showSolution ? '收起分步解析' : '展开分步解析'}</span>
              <CaretDown size={15} style={{ transform: showSolution ? 'rotate(180deg)' : 'none', transition: 'transform 320ms cubic-bezier(0.22,1,0.36,1)' }} />
            </button>
            <button type="button" onClick={() => { setShowNote((p) => !p); refreshScrollTriggersSoon(380); }} className="inline-flex items-center gap-2 caption-4 text-ink-tertiary hover:text-ink-primary cursor-pointer">
              <NotePencil size={14} /><span>{note ? '查看笔记' : '记一条笔记'}</span>
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showSolution && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.34, ease: EASE }} className="overflow-hidden">
                <div className="pt-4 space-y-3">
                  <ol className="glass-inset rounded-glass-sm p-4 space-y-3">
                    {q.steps.map((s, i) => (
                      <li key={i} className="flex items-start gap-3 body-6 text-ink-primary">
                        <span className="shrink-0 font-mono caption-3 w-6 h-6 rounded-full inline-flex items-center justify-center mt-0.5" style={{ backgroundColor: 'var(--accent-jade-soft)', color: 'var(--accent-jade)' }}>{i + 1}</span>
                        <span className="flex-1"><RichMathText text={s} /></span>
                      </li>
                    ))}
                  </ol>
                  <div className="rounded-glass-xs border px-4 py-3 caption-2" style={{ backgroundColor: 'var(--accent-iris-soft)', borderColor: 'var(--accent-iris-border)', color: 'var(--accent-iris)' }}>
                    <span className="font-semibold mr-1">考场锦囊：</span><RichMathText text={q.takeaway} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showNote && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                <div className="pt-3">
                  <textarea rows={2} value={note} onChange={(e) => onUpdateNote(e.target.value)} placeholder="记录你的卡壳点或秒杀技巧（保存在本地）…" className="glass-input w-full rounded-glass-xs px-3 py-2 body-6 resize-none" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </article>
      </GlassCard>
    </div>
  );
};

export const QuizSection: React.FC<QuizSectionProps> = ({
  activeTab, onChangeTab, quizAnswers, bookmarkedQuestions, mistakeNotes, autoCollectMistakes,
  onAnswer, onToggleBookmark, onUpdateNote, onToggleAutoCollect, onResetAnswers, onClearSingleAnswer,
}) => {
  const [chapterFilter, setChapterFilter] = useState<ChapterId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [blindRetry, setBlindRetry] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const bookmarkedSet = useMemo(() => new Set(bookmarkedQuestions), [bookmarkedQuestions]);
  const stats = useMemo(() => {
    let answered = 0; let correct = 0; let wrong = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      const a = quizAnswers[q.id];
      if (!a) return;
      answered++;
      if (a === q.correctKey) correct++; else wrong++;
    });
    return { answered, correct, wrong, accuracy: answered > 0 ? Math.round((correct / answered) * 100) : 0 };
  }, [quizAnswers]);

  const mistakeQuestions = useMemo(() => QUIZ_QUESTIONS.filter((q) => bookmarkedSet.has(q.id) || (quizAnswers[q.id] && quizAnswers[q.id] !== q.correctKey)), [bookmarkedSet, quizAnswers]);
  const visible = useMemo(() => {
    if (activeTab === 'mistakes') return mistakeQuestions;
    return QUIZ_QUESTIONS.filter((q) => {
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      const a = quizAnswers[q.id];
      if (statusFilter === 'unanswered' && a) return false;
      if (statusFilter === 'wrong' && (!a || a === q.correctKey)) return false;
      return true;
    });
  }, [activeTab, mistakeQuestions, chapterFilter, statusFilter, quizAnswers]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = gsap.utils.toArray<HTMLElement>('.qz-card-item', listRef.current);
        if (items.length === 0) return;
        gsap.set(items, { autoAlpha: 0, y: 18 });
        ScrollTrigger.batch(items, {
          interval: 0.08,
          batchMax: 4,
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
    { dependencies: [visible.length, activeTab, chapterFilter, statusFilter], scope: listRef, revertOnUpdate: true },
  );

  return (
    <div className="space-y-6">
      <GlassCard tone="rose" tilt={false} sheen={false} className="rounded-glass !overflow-visible">
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1 rounded-glass-sm p-1 border" style={{ backgroundColor: 'var(--bg-recess)', borderColor: 'var(--border-hairline)' }}>
              <button type="button" onClick={() => onChangeTab('practice')} className="relative inline-flex items-center gap-2 rounded-glass-xs px-4 py-2 button-xsm transition-colors whitespace-nowrap cursor-pointer" style={{ color: activeTab === 'practice' ? 'var(--active-nav-ink)' : 'var(--text-secondary)' }}>
                {activeTab === 'practice' && <motion.span layoutId="quiz-subtab-pill" transition={{ type: 'spring', stiffness: 360, damping: 28 }} className="absolute inset-0 rounded-glass-xs" style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }} />}
                <Exam size={15} className="relative z-10" /><span className="relative z-10">在线刷题 ({QUIZ_QUESTIONS.length})</span>
              </button>
              <button type="button" onClick={() => onChangeTab('mistakes')} className="relative inline-flex items-center gap-2 rounded-glass-xs px-4 py-2 button-xsm transition-colors whitespace-nowrap cursor-pointer" style={{ color: activeTab === 'mistakes' ? 'var(--active-nav-ink)' : 'var(--text-secondary)' }}>
                {activeTab === 'mistakes' && <motion.span layoutId="quiz-subtab-pill" transition={{ type: 'spring', stiffness: 360, damping: 28 }} className="absolute inset-0 rounded-glass-xs" style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }} />}
                <Notebook size={15} className="relative z-10" /><span className="relative z-10">错题本 ({mistakeQuestions.length})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div><span className="caption-5 text-ink-tertiary block">进度</span><span className="body-1 font-mono text-ink-primary tabular-nums"><CountUp to={stats.answered} duration={0.45} />/{QUIZ_QUESTIONS.length}</span></div>
              <div><span className="caption-5 text-ink-tertiary block">正确率</span><span className="body-1 font-mono tabular-nums" style={{ color: 'var(--accent-jade)' }}><CountUp to={stats.accuracy} duration={0.45} suffix="%" /></span></div>
              <div><span className="caption-5 text-ink-tertiary block">错题</span><span className="body-1 font-mono tabular-nums" style={{ color: 'var(--accent-rose)' }}><CountUp to={stats.wrong} duration={0.45} /></span></div>
            </div>
          </div>

          <div className="divider-h" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            {activeTab === 'practice' ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setChapterFilter('all')} className="rounded-full px-3 py-1 caption-3 border cursor-pointer" style={{ backgroundColor: chapterFilter === 'all' ? 'var(--text-primary)' : 'var(--bg-chip)', color: chapterFilter === 'all' ? 'var(--text-inverted)' : 'var(--text-secondary)', borderColor: 'var(--border-hairline)' }}>全部</button>
                  {CHAPTERS.map((ch) => (
                    <button key={ch.id} type="button" onClick={() => setChapterFilter(ch.id)} className="rounded-full px-3 py-1 caption-3 border cursor-pointer" style={{ backgroundColor: chapterFilter === ch.id ? 'var(--text-primary)' : 'var(--bg-chip)', color: chapterFilter === ch.id ? 'var(--text-inverted)' : 'var(--text-secondary)', borderColor: 'var(--border-hairline)' }}>{ch.shortTitle}</button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    {([{ id: 'all', label: '全部' }, { id: 'unanswered', label: '未作答' }, { id: 'wrong', label: '答错' }] as Array<{ id: StatusFilter; label: string }>).map((st) => (
                      <button key={st.id} type="button" onClick={() => setStatusFilter(st.id)} className="rounded-full px-3 py-1 caption-3 border cursor-pointer" style={{ backgroundColor: statusFilter === st.id ? 'var(--accent-jade)' : 'var(--bg-chip)', color: statusFilter === st.id ? 'var(--text-inverted)' : 'var(--text-secondary)', borderColor: statusFilter === st.id ? 'var(--accent-jade)' : 'var(--border-hairline)' }}>{st.label}</button>
                    ))}
                  </div>
                  <label className="inline-flex items-center gap-2 caption-4 text-ink-secondary cursor-pointer select-none">
                    <input type="checkbox" checked={autoCollectMistakes} onChange={(e) => onToggleAutoCollect(e.target.checked)} className="w-4 h-4 rounded accent-[#B44D73]" />
                    <span>错题自动收藏</span>
                  </label>
                  <div className="relative">
                    <button type="button" onClick={() => setConfirmReset((p) => !p)} className="btn-quiet border button-xsm rounded-glass-xs py-2" style={{ borderColor: 'var(--border-hairline)' }}><ArrowCounterClockwise size={13} /><span>重置</span></button>
                    <AnimatePresence>
                      {confirmReset && (
                        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass-surface-strong absolute right-0 top-12 w-56 rounded-glass-sm p-3 z-30 space-y-2">
                          <p className="caption-2 text-ink-primary">清空答题记录？收藏和笔记会保留。</p>
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setConfirmReset(false)} className="btn-quiet py-1 px-2 button-xsm">取消</button>
                            <button type="button" onClick={() => { onResetAnswers(); setConfirmReset(false); }} className="rounded-glass-xs px-3 py-1 button-xsm cursor-pointer" style={{ backgroundColor: 'var(--accent-rose)', color: 'var(--text-inverted)' }}>确认</button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between w-full gap-3">
                <span className="caption-2 text-ink-secondary">可遮住之前作答痕迹进行沉浸式二刷重练。</span>
                <button type="button" onClick={() => setBlindRetry((p) => !p)} className="btn-glass py-2 px-3 button-xsm rounded-glass-xs">
                  {blindRetry ? <Eye size={14} /> : <EyeSlash size={14} />}
                  <span>{blindRetry ? '退出重练' : '遮住答案重练'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </GlassCard>

      {visible.length === 0 ? (
        <GlassCard tone="jade" className="rounded-glass">
          <div className="p-12 text-center space-y-3">
            <p className="title-2 font-semibold text-ink-primary">{activeTab === 'mistakes' ? '错题与收藏本目前为空' : '当前筛选下没有题目'}</p>
            <p className="body-6 text-ink-secondary">{activeTab === 'mistakes' ? '去在线刷题区练几道题，答错或主动收藏的题会自动出现在这里。' : '请切换筛选条件查看全部 15 道期末例题。'}</p>
            <button type="button" onClick={() => activeTab === 'mistakes' ? onChangeTab('practice') : (setChapterFilter('all'), setStatusFilter('all'))} className="btn-prism mt-2">
              {activeTab === 'mistakes' ? '前往在线刷题' : '显示全部题目'}
            </button>
          </div>
        </GlassCard>
      ) : (
        <div ref={listRef} className="space-y-4">
          {visible.map((q) => (
            <div key={q.id} className="qz-card-item">
              <QuestionCard
                q={q}
                index={QUIZ_QUESTIONS.findIndex((i) => i.id === q.id)}
                selectedOption={quizAnswers[q.id]}
                isBookmarked={bookmarkedSet.has(q.id)}
                note={mistakeNotes[q.id] || ''}
                isMistakeView={activeTab === 'mistakes'}
                blindRetry={activeTab === 'mistakes' && blindRetry}
                onAnswer={(opt, ok) => onAnswer(q.id, opt, ok)}
                onToggleBookmark={() => onToggleBookmark(q.id)}
                onUpdateNote={(v) => onUpdateNote(q.id, v)}
                onClearAnswer={() => onClearSingleAnswer(q.id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
