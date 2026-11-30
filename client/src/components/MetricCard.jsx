import React from 'react';
import { cn } from '../utils/cn';

export const MetricCard = ({
  title,
  value,
  icon: Icon,
  trend,
  color = 'brand',
  subtitle,
  className = '',
}) => {
  const colorSchemes = {
    brand: {
      border: 'border-brand-500/20 hover:border-brand-500/40',
      iconBg: 'bg-brand-500/10 text-brand-400',
      glow: 'hover:shadow-brand-500/10',
    },
    neutral: {
      border: 'border-zinc-800 hover:border-zinc-700',
      iconBg: 'bg-zinc-800 text-zinc-300',
      glow: 'hover:shadow-zinc-800/20',
    },
    emerald: {
      border: 'border-emerald-500/20 hover:border-emerald-500/40',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
      glow: 'hover:shadow-emerald-500/10',
    },
    rose: {
      border: 'border-rose-500/20 hover:border-rose-500/40',
      iconBg: 'bg-rose-500/10 text-rose-400',
      glow: 'hover:shadow-rose-500/10',
    },
    amber: {
      border: 'border-amber-500/20 hover:border-amber-500/40',
      iconBg: 'bg-amber-500/10 text-amber-400',
      glow: 'hover:shadow-amber-500/10',
    },
    blue: {
      border: 'border-zinc-800 hover:border-zinc-700',
      iconBg: 'bg-zinc-800 text-zinc-300',
      glow: 'hover:shadow-zinc-800/20',
    },
  };

  const scheme = colorSchemes[color] || colorSchemes.brand;

  return (
    <div
      className={cn(
        'bg-zinc-900/60 backdrop-blur-md border border-zinc-800/80 rounded-2xl p-6 transition-all duration-300 hover:border-zinc-700 shadow-sm',
        scheme.border,
        scheme.glow,
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 tracking-wide">{title}</p>
          <h3 className="text-3xl font-bold text-white mt-2 tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={cn('p-3.5 rounded-xl border border-white/5', scheme.iconBg)}>
            <Icon size={24} />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center gap-1.5 text-xs text-slate-400">
          {trend}
        </div>
      )}
    </div>
  );
};
