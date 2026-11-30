import React from 'react';
import { CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import { cn } from '../utils/cn';

export const VerdictBadge = ({ verdict = 'UNCERTAIN', size = 'md', className = '' }) => {
  const normVerdict = (verdict || 'UNCERTAIN').toUpperCase();

  const configs = {
    REAL: {
      label: 'REAL NEWS',
      bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
      glow: 'shadow-emerald-500/20',
      icon: CheckCircle2,
    },
    FAKE: {
      label: 'FAKE NEWS',
      bg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
      glow: 'shadow-rose-500/20',
      icon: AlertTriangle,
    },
    UNCERTAIN: {
      label: 'UNCERTAIN / UNVERIFIED',
      bg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
      glow: 'shadow-amber-500/20',
      icon: HelpCircle,
    },
  };

  const config = configs[normVerdict] || configs.UNCERTAIN;
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2.5 py-0.5 gap-1.5',
    md: 'text-sm px-3.5 py-1.5 gap-2',
    lg: 'text-lg px-5 py-2.5 gap-2.5 font-bold',
  };

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 24,
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-semibold shadow-sm tracking-wide',
        config.bg,
        config.glow,
        sizeClasses[size] || sizeClasses.md,
        className
      )}
    >
      <Icon size={iconSizes[size] || 18} />
      <span>{config.label}</span>
    </span>
  );
};
