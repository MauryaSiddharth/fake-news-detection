import React from 'react';
import { Shield, Cpu, Database, CheckCircle, ExternalLink } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-900 mt-auto text-slate-400 text-xs py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Synopsis */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <Shield className="text-brand-500" size={20} />
              <span className="text-white font-bold text-sm tracking-tight">
                Veritas AI — Fake News Verification
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              A comprehensive deep learning and source-intelligence system developed for the B.Tech Computer Science Final Year Project. Combines Keras BiLSTM + Attention sequence modeling, domain credibility registry, and ClaimReview verification.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-md text-[11px] text-slate-300">
                <Cpu size={12} className="text-brand-400" /> BiLSTM + Attention
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-md text-[11px] text-slate-300">
                <Database size={12} className="text-emerald-400" /> MongoDB Atlas
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-md text-[11px] text-slate-300">
                <CheckCircle size={12} className="text-amber-400" /> Multi-Signal Verdicts
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-1.5">
              <li><a href="/" className="hover:text-white transition-colors">Home Page</a></li>
              <li><a href="/analyze" className="hover:text-white transition-colors">Analyze Content</a></li>
              <li><a href="/dashboard" className="hover:text-white transition-colors">User Dashboard</a></li>
              <li><a href="/history" className="hover:text-white transition-colors">Verification History</a></li>
            </ul>
          </div>

          {/* Technical Specs */}
          <div className="space-y-2">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Architecture</h4>
            <ul className="space-y-1.5">
              <li>Persistent Worker IPC (JSON Lines)</li>
              <li>Deterministic Heuristic Mock Mode</li>
              <li>PDFKit Report Generation</li>
              <li>Google Colab T4 GPU Pipeline</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© {new Date().getFullYear()} Fake News Detection Using Deep Learning. B.Tech Engineering Project.</p>
          <p className="text-slate-400">
            For academic and research evaluation. Outputs represent probabilistic guidance.
          </p>
        </div>
      </div>
    </footer>
  );
};
