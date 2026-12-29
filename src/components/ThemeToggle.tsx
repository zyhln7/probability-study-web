import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from '@phosphor-icons/react';

export type ThemeMode = 'light' | 'dark';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  theme,
  onToggle,
  compact = false,
}) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? '切换到日间模式' : '切换到夜间模式'}
      title={isDark ? '日间模式' : '夜间模式'}
      className={`inline-flex items-center justify-center gap-2 rounded-glass-xs border transition-all duration-200 active:scale-95 cursor-pointer ${
        compact ? 'w-10 h-10 p-0' : 'px-3 py-2 button-xsm min-h-[40px]'
      }`}
      style={{
        backgroundColor: 'var(--bg-chip)',
        borderColor: 'var(--border-hairline)',
        color: 'var(--text-primary)',
      }}
    >
      <motion.span
        key={theme}
        initial={{ rotate: -65, scale: 0.7, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center justify-center"
        style={{ color: isDark ? 'var(--accent-sky)' : 'var(--accent-iris)' }}
      >
        {isDark ? <Sun size={16} weight="duotone" /> : <Moon size={16} weight="duotone" />}
      </motion.span>
      {!compact && <span className="whitespace-nowrap">{isDark ? '日间' : '夜间'}</span>}
    </button>
  );
};
