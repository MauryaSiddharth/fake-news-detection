import React from 'react';
import { ShieldAlert, Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Processing deep learning inference...', size = 'md' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-4 border-brand-500/20 border-t-brand-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <ShieldAlert size={24} className="text-brand-400 animate-pulse" />
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-slate-200">{label}</p>
        <p className="text-xs text-slate-500 mt-1">Analyzing sequence semantics, domain reputation, and fact-checks</p>
      </div>
    </div>
  );
};
