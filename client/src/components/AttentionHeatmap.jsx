import React, { useState } from 'react';
import { Eye, Info } from 'lucide-react';

export const AttentionHeatmap = ({ text = '', highlights = [] }) => {
  const [activeToken, setActiveToken] = useState(null);

  if (!highlights || highlights.length === 0) {
    return (
      <div className="p-6 bg-slate-900/60 rounded-xl border border-slate-800 text-center text-slate-400">
        <p className="text-sm">No token-level attention highlights recorded for this prediction.</p>
      </div>
    );
  }

  // Create lookup map of lowercase token -> weight
  const weightMap = new Map();
  highlights.forEach((h) => {
    if (h.token) {
      weightMap.set(h.token.toLowerCase(), h.weight || 0);
    }
  });

  // Split text into words while keeping punctuation
  const words = text.split(/(\s+)/);

  return (
    <div className="space-y-4">
      {/* Top Salient Tokens Pills */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Eye size={16} className="text-brand-400" />
          <h4 className="text-sm font-semibold text-slate-300">Top Neural Attention Tokens:</h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {highlights.slice(0, 10).map((h, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-950/80 border border-brand-700/40 rounded-lg text-xs font-mono text-brand-300"
            >
              <span className="font-semibold text-white">{h.token}</span>
              <span className="text-brand-400 font-sans">
                {((h.weight || 0) * 100).toFixed(1)}%
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Heatmap visualization in context */}
      <div className="p-4 bg-slate-900/80 rounded-xl border border-slate-800/80 text-slate-200 leading-relaxed text-sm max-h-72 overflow-y-auto">
        {words.map((word, i) => {
          const cleanWord = word.trim().replace(/^[^\w]+|[^\w]+$/g, '').toLowerCase();
          const weight = weightMap.get(cleanWord);

          if (weight && weight > 0.05) {
            // Determine highlight intensity
            const isHigh = weight >= 0.20;
            const bgClass = isHigh
              ? 'bg-brand-500/35 border-b-2 border-brand-400 text-white font-medium'
              : 'bg-brand-500/20 text-brand-200';

            return (
              <span
                key={i}
                onMouseEnter={() => setActiveToken({ token: word, weight })}
                onMouseLeave={() => setActiveToken(null)}
                className={`relative inline-block px-1 rounded transition-colors cursor-help ${bgClass}`}
                title={`Attention weight: ${(weight * 100).toFixed(1)}%`}
              >
                {word}
              </span>
            );
          }

          return <span key={i}>{word}</span>;
        })}
      </div>

      {/* Explanatory Note */}
      <div className="flex items-start gap-2 text-xs text-slate-400 bg-slate-900/40 p-3 rounded-lg border border-slate-800/50">
        <Info size={14} className="text-brand-400 mt-0.5 shrink-0" />
        <p>
          <span className="font-semibold text-slate-300">Model Interpretation: </span>
          Attention weights indicate the relative focus of the BiLSTM neural network when classifying sequence patterns. Higher weights highlight influential tokens, but do not individually prove a factual claim true or false.
        </p>
      </div>
    </div>
  );
};
