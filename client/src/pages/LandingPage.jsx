import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Cpu,
  Layers,
  Database,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  FileText,
  Globe,
  Sparkles,
} from 'lucide-react';
import { VerdictBadge } from '../components/VerdictBadge';

export const LandingPage = () => {
  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-brand-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
          {/* <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-xs font-semibold tracking-wide uppercase">
            <Sparkles size={14} className="text-brand-400" />
            B.Tech Final Year Project — Deep Learning & Verification System
          </div> */}

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
            Fake News Detection Using{' '}
            <span className="bg-gradient-to-r from-brand-300 via-emerald-200 to-zinc-100 bg-clip-text text-transparent">
              Deep Learning
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
            Analyze online news articles, headlines, and web links with an advanced Bidirectional LSTM + Attention neural network, backed by domain reputation registries and ClaimReview fact-checking.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/analyze"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-brand-600/25 hover:shadow-brand-600/40 transition-all text-sm group"
            >
              <Search size={18} />
              Start News Analysis
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-200 font-semibold flex items-center justify-center gap-2 text-sm transition-colors"
            >
              Open Dashboard
            </Link>
          </div>

          {/* Quick Stats Badges */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto text-left">
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400 font-medium">Model Architecture</p>
              <p className="text-sm font-bold text-white mt-1">BiLSTM + Attention</p>
            </div>
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400 font-medium">Decision Engine</p>
              <p className="text-sm font-bold text-white mt-1">3-Tier Verdict</p>
            </div>
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400 font-medium">Domain Intelligence</p>
              <p className="text-sm font-bold text-white mt-1">16+ Verified Sources</p>
            </div>
            <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-400 font-medium">Verification Export</p>
              <p className="text-sm font-bold text-white mt-1">PDFKit Audit Reports</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Tier Verdict Framework Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Comprehensive Verdict Framework
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Unlike simplistic binary classifiers, Veritas AI synthesizes deep learning predictions with domain trust scores to provide responsible, evidence-based verdicts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Real */}
          <div className="p-6 bg-slate-900/80 border border-emerald-500/30 rounded-2xl space-y-4 hover:border-emerald-500/50 transition-colors">
            <VerdictBadge verdict="REAL" size="md" />
            <h3 className="text-lg font-bold text-white">Genuine & Verified Reportage</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Assigned when linguistic features exhibit standard journalistic attribution, neutral sentiment, factual syntax, and lack sensationalist clickbait cues. Corroborated by verified domains.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800">
              <li className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-400 shrink-0" /> Formal sourcing and dates</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-400 shrink-0" /> Low sensationalism probability</li>
            </ul>
          </div>

          {/* Fake */}
          <div className="p-6 bg-slate-900/80 border border-rose-500/30 rounded-2xl space-y-4 hover:border-rose-500/50 transition-colors">
            <VerdictBadge verdict="FAKE" size="md" />
            <h3 className="text-lg font-bold text-white">Fabricated or Deceptive Claim</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Assigned when neural sequence modeling flags heavy sensationalism, clickbait markers, emotional triggers, or when external fact-checking records confirm the claim is debunked.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800">
              <li className="flex items-center gap-1.5"><AlertTriangle size={14} className="text-rose-400 shrink-0" /> High-frequency sensational cues</li>
              <li className="flex items-center gap-1.5"><AlertTriangle size={14} className="text-rose-400 shrink-0" /> Debunked claims or dubious domain</li>
            </ul>
          </div>

          {/* Uncertain */}
          <div className="p-6 bg-slate-900/80 border border-amber-500/30 rounded-2xl space-y-4 hover:border-amber-500/50 transition-colors">
            <VerdictBadge verdict="UNCERTAIN" size="md" />
            <h3 className="text-lg font-bold text-white">Ambiguous or Conflicting Signals</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Crucial safeguard: assigned when model confidence falls in the ambiguous middle range (0.38 - 0.62) or when signals conflict (e.g. dramatic headline on a verified high-trust wire).
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-2 border-t border-slate-800">
              <li className="flex items-center gap-1.5"><HelpCircle size={14} className="text-amber-400 shrink-0" /> Prevents hasty false positives</li>
              <li className="flex items-center gap-1.5"><HelpCircle size={14} className="text-amber-400 shrink-0" /> Recommends human expert check</li>
            </ul>
          </div>
        </div>
      </section>

      {/* How It Works (Pipeline) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            How The Verification Pipeline Operates
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            From raw input to synthesized verdict report in under 500 milliseconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3 relative">
            <div className="w-8 h-8 rounded-lg bg-brand-600/20 text-brand-400 flex items-center justify-center font-bold text-sm">1</div>
            <h4 className="font-semibold text-white text-sm">Multi-Modal Input</h4>
            <p className="text-xs text-slate-400">
              Submit full article text, breaking news headlines, or paste an article URL for automatic web scraping.
            </p>
          </div>

          <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3 relative">
            <div className="w-8 h-8 rounded-lg bg-brand-600/20 text-brand-400 flex items-center justify-center font-bold text-sm">2</div>
            <h4 className="font-semibold text-white text-sm">NLP Preprocessing</h4>
            <p className="text-xs text-slate-400">
              Sanitizes HTML, extracts domain metadata, tokenizes text, and pads sequences to 300 words.
            </p>
          </div>

          <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3 relative">
            <div className="w-8 h-8 rounded-lg bg-brand-600/20 text-brand-400 flex items-center justify-center font-bold text-sm">3</div>
            <h4 className="font-semibold text-white text-sm">BiLSTM + Attention</h4>
            <p className="text-xs text-slate-400">
              Persistent Python inference worker evaluates sequence semantics and extracts per-token attention weights.
            </p>
          </div>

          <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3 relative">
            <div className="w-8 h-8 rounded-lg bg-brand-600/20 text-brand-400 flex items-center justify-center font-bold text-sm">4</div>
            <h4 className="font-semibold text-white text-sm">Verdict Synthesis</h4>
            <p className="text-xs text-slate-400">
              Blends deep learning score, domain credibility registry, and fact checks into a downloadable PDF report.
            </p>
          </div>
        </div>
      </section>

      {/* Technology Stack Grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">System Technology Stack</h2>
          <p className="text-slate-400 text-xs">Standardized MERN and Python Deep Learning engineering stack</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center">
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-2">
            <Cpu size={24} className="mx-auto text-brand-400" />
            <p className="text-xs font-bold text-white">TensorFlow/Keras</p>
            <p className="text-[10px] text-slate-500">BiLSTM Inference</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-2">
            <Layers size={24} className="mx-auto text-emerald-400" />
            <p className="text-xs font-bold text-white">Node & Express</p>
            <p className="text-[10px] text-slate-500">Backend API</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-2">
            <Database size={24} className="mx-auto text-green-400" />
            <p className="text-xs font-bold text-white">MongoDB Atlas</p>
            <p className="text-[10px] text-slate-500">Cloud Storage</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-2">
            <Globe size={24} className="mx-auto text-brand-400" />
            <p className="text-xs font-bold text-white">React & Vite</p>
            <p className="text-[10px] text-slate-500">Modern Frontend</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-2">
            <ShieldCheck size={24} className="mx-auto text-indigo-400" />
            <p className="text-xs font-bold text-white">JWT & Bcrypt</p>
            <p className="text-[10px] text-slate-500">Security & Auth</p>
          </div>
          <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-2">
            <FileText size={24} className="mx-auto text-rose-400" />
            <p className="text-xs font-bold text-white">PDFKit</p>
            <p className="text-[10px] text-slate-500">Report Generator</p>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-10 bg-gradient-to-r from-brand-900/40 via-slate-900 to-slate-900 border border-brand-500/30 rounded-3xl text-center space-y-5 shadow-2xl">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
            Ready to Verify Your First Article?
          </h3>
          <p className="text-sm text-slate-300 max-w-lg mx-auto">
            Test headlines, inspect full texts, or verify web links with transparent AI confidence scores and attention heatmaps.
          </p>
          <div className="pt-2 flex justify-center">
            <Link
              to="/analyze"
              className="px-8 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/30 text-sm flex items-center gap-2"
            >
              <Search size={18} />
              Open Analysis Interface
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
