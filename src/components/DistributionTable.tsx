import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from '@phosphor-icons/react';
import { DISTRIBUTIONS_TABLE } from '../data/distributions';
import { DistributionKey } from '../lib/math';
import { MathFormula } from './MathFormula';
import { DistThumb } from './MathMotifs';
import { GlassCard } from './GlassCard';

interface DistributionTableProps {
  onOpenInLab: (key: DistributionKey) => void;
}

type TypeFilter = '全部' | '离散型' | '连续型';

export const DistributionTable: React.FC<DistributionTableProps> = ({ onOpenInLab }) => {
  const [filter, setFilter] = useState<TypeFilter>('全部');
  const rows = DISTRIBUTIONS_TABLE.filter((r) => (filter === '全部' ? true : r.type === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="body-6 text-ink-secondary">
          横向对比八大高频分布的形状缩略图、记号、分布律/概率密度、期望与方差，手机端支持左右滑动查阅。
        </p>
        <div className="flex items-center gap-1 rounded-glass-sm p-1 border self-start" style={{ backgroundColor: 'var(--bg-recess)', borderColor: 'var(--border-hairline)' }}>
          {(['全部', '离散型', '连续型'] as TypeFilter[]).map((type) => {
            const active = filter === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                className="relative rounded-glass-xs px-4 py-2 button-xsm transition-colors whitespace-nowrap cursor-pointer"
                style={{ color: active ? 'var(--active-nav-ink)' : 'var(--text-secondary)' }}
              >
                {active && (
                  <motion.span
                    layoutId="matrix-type-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-glass-xs"
                    style={{ background: 'var(--active-nav-bg)', boxShadow: 'var(--active-nav-shadow)' }}
                  />
                )}
                <span className="relative z-10">{type}</span>
              </button>
            );
          })}
        </div>
      </div>

      <GlassCard tone="sky" tilt={false} sheen={false} className="rounded-glass">
        <div className="soft-scroll overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-recess)' }}>
                <th className="py-4 px-6 caption-3 text-ink-secondary whitespace-nowrap">分布名称</th>
                <th className="py-4 px-4 caption-3 text-ink-secondary whitespace-nowrap">记号</th>
                <th className="py-4 px-4 caption-3 text-ink-secondary whitespace-nowrap">分布律 / 概率密度</th>
                <th className="py-4 px-4 caption-3 text-ink-secondary whitespace-nowrap">期望 E(X)</th>
                <th className="py-4 px-4 caption-3 text-ink-secondary whitespace-nowrap">方差 D(X)</th>
                <th className="py-4 px-4 caption-3 text-ink-secondary">记忆要点</th>
                <th className="py-4 px-6 caption-3 text-ink-secondary text-right whitespace-nowrap">演示</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <React.Fragment key={row.id}>
                  <tr aria-hidden="true"><td colSpan={7} className="p-0"><div className="divider-h" /></td></tr>
                  <tr className="transition-colors duration-200 hover:bg-black/[0.02]">
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <DistThumb id={row.id} />
                        <div className="flex flex-col gap-1">
                          <span className="body-4 text-ink-primary">{row.name}</span>
                          <span
                            className="caption-3 w-fit rounded-full px-2 py-0.5 border"
                            style={{
                              backgroundColor: row.type === '离散型' ? 'var(--accent-iris-soft)' : 'var(--accent-sky-soft)',
                              borderColor: row.type === '离散型' ? 'var(--accent-iris-border)' : 'var(--accent-sky-border)',
                              color: row.type === '离散型' ? 'var(--accent-iris)' : 'var(--accent-sky)',
                            }}
                          >
                            {row.type}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap"><MathFormula tex={row.notationLatex} /></td>
                    <td className="py-4 px-4 whitespace-nowrap"><MathFormula tex={row.pmfPdfLatex} /></td>
                    <td className="py-4 px-4 whitespace-nowrap"><MathFormula tex={row.expectationLatex} /></td>
                    <td className="py-4 px-4 whitespace-nowrap"><MathFormula tex={row.varianceLatex} /></td>
                    <td className="py-4 px-4 caption-2 text-ink-secondary min-w-[220px] max-w-[280px]">{row.note}</td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      {row.labKey ? (
                        <button
                          type="button"
                          onClick={() => onOpenInLab(row.labKey!)}
                          className="inline-flex items-center gap-1 rounded-full border px-3 py-2 button-xsm transition-all active:scale-95 cursor-pointer"
                          style={{ backgroundColor: 'var(--accent-jade-soft)', borderColor: 'var(--accent-jade-border)', color: 'var(--accent-jade)' }}
                        >
                          <span>体验曲线</span>
                          <ArrowUpRight size={14} />
                        </button>
                      ) : (
                        <span className="caption-4 text-ink-tertiary">查表记忆</span>
                      )}
                    </td>
                  </tr>
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};
