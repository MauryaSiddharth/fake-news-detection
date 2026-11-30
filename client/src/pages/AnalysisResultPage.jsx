import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Download,
  RotateCcw,
  History,
  AlertTriangle,
  Globe,
  CheckCircle,
  FileText,
  Calendar,
  Share2,
  ExternalLink,
  Info,
} from 'lucide-react';
import { VerdictBadge } from '../components/VerdictBadge';
import { AttentionHeatmap } from '../components/AttentionHeatmap';
import { analysisService } from '../services/analysisService';

export const AnalysisResultPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    // Check if result was passed in router state, otherwise load from localStorage
    if (location.state?.result) {
      setResult(location.state.result);
    } else {
      const stored = localStorage.getItem('latest_analysis_result');
      if (stored) {
        try {
          setResult(JSON.parse(stored));
        } catch {
          navigate('/analyze');
        }
      } else {
        navigate('/analyze');
      }
    }
  }, [location.state, navigate]);

  const handleDownloadPdf = async () => {
    if (!result?.predictionId) return;

    setDownloading(true);
    try {
      await analysisService.downloadPdfReport(result.predictionId);
    } catch (err) {
      alert(`PDF download failed: ${err.message}`);
    } finally {
      setDownloading(false);
    }
  };

  if (!result) return null;

  const confidencePct = ((result.confidenceScore || 0) * 100).toFixed(1);
  const fakeProb =
    result.fakeProbability !== undefined && result.fakeProbability !== null
      ? Number(result.fakeProbability)
      : 0.5;
  const fakeProbPct = (fakeProb * 100).toFixed(1);
  const realProbPct = (100 - parseFloat(fakeProbPct)).toFixed(1);

  const isMock = !!result.mockMode;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono text-brand-400 uppercase tracking-widest">
            Verification Dossier #{result.predictionId ? result.predictionId.slice(-8) : 'ACTIVE'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5">
            Analysis Report
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/analyze"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <RotateCcw size={14} />
            Analyze Another
          </Link>

          <Link
            to="/history"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <History size={14} />
            View History
          </Link>

          <button
            onClick={handleDownloadPdf}
            disabled={downloading || !result.predictionId}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 text-xs font-semibold text-white shadow-lg shadow-brand-600/25 flex items-center gap-1.5 transition-all"
          >
            <Download size={14} />
            {downloading ? 'Generating PDF...' : 'Download PDF Report'}
          </button>
        </div>
      </div>

      {/* Mock Mode Notice Banner */}
      {isMock && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 text-xs sm:text-sm text-amber-300">
          <AlertTriangle size={20} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold tracking-wide uppercase text-amber-400">
              Deterministic Mock Mode Active (Demonstration Only)
            </p>
            <p className="text-amber-300/80 leading-relaxed text-xs">
              This score was generated using deterministic lexical heuristics because deep learning model artifacts were not present on worker initialization. It does not represent an actual neural network sequence prediction. Place your Google Colab artifacts (<code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-200">model.keras</code>, <code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-200">tokenizer.pkl</code>, <code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-200">config.json</code>) in <code className="bg-amber-950/60 px-1 py-0.5 rounded text-amber-200">inference-service/artifacts/</code> to activate real AI inference.
            </p>
          </div>
        </div>
      )}

      {/* Main Verdict Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <p className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
              Synthesized Verdict
            </p>
            <div className="mt-2 flex items-center gap-3">
              <VerdictBadge verdict={result.verdict} size="lg" />
            </div>
            {result.rationale && (
              <p className="text-xs text-slate-300 mt-3 max-w-xl leading-relaxed">
                <span className="font-semibold text-brand-400">Decision Rationale: </span>
                {result.rationale}
              </p>
            )}
          </div>

          {/* Confidence Meter Box */}
          <div className="bg-slate-950/80 border border-slate-800/80 p-5 rounded-2xl min-w-[240px] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Confidence Score</span>
              <span className="text-white font-bold font-mono text-base">{confidencePct}%</span>
            </div>
            {/* Confidence Progress Bar */}
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  result.verdict === 'REAL'
                    ? 'bg-emerald-500'
                    : result.verdict === 'FAKE'
                    ? 'bg-rose-500'
                    : 'bg-amber-500'
                }`}
                style={{ width: `${confidencePct}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 pt-1">
              <span>ML Label: <strong className="text-slate-300">{result.predictedLabel}</strong></span>
              <span>Mode: <strong className={isMock ? 'text-amber-400' : 'text-emerald-400'}>{isMock ? 'Mock' : 'Real DL'}</strong></span>
            </div>
          </div>
        </div>

        {/* Probability Distribution Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Authenticity Probability: <strong className="text-emerald-400">{realProbPct}%</strong></span>
            <span>Misinformation Probability: <strong className="text-rose-400">{fakeProbPct}%</strong></span>
          </div>
          <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
            <div
              className="bg-emerald-500/80 h-full transition-all duration-500"
              style={{ width: `${realProbPct}%` }}
            />
            <div
              className="bg-rose-500/80 h-full transition-all duration-500"
              style={{ width: `${fakeProbPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grid: Attention Highlights & Source Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Attention Highlights (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <FileText size={18} className="text-brand-400" />
              Content Attention Highlights
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">
              {result.attentionHighlights ? result.attentionHighlights.length : 0} salient tokens
            </span>
          </div>

          <AttentionHeatmap
            text={result.submittedTextSnippet || result.title || ''}
            highlights={result.attentionHighlights || []}
          />
        </div>

        {/* Right Column: Source Intelligence & Fact Check (1 col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <Globe size={18} className="text-emerald-400" />
                Source Intelligence
              </h3>
            </div>

            {/* Source Domain Box */}
            {result.sourceReferences && result.sourceReferences.length > 0 ? (
              <div className="space-y-3">
                {result.sourceReferences.map((ref, idx) => (
                  <div key={idx} className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{ref.name}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          ref.matched
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {ref.matched ? 'Verified Publisher' : 'Direct Submission'}
                      </span>
                    </div>

                    <p className="text-[11px] font-mono text-slate-400">{ref.domain}</p>

                    <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-800/80">
                      <span className="text-slate-500">Credibility Index</span>
                      <span className="text-white font-bold">{ref.credibilityScore}/100</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">Direct text submission without registered web domain.</p>
            )}

            {/* Fact-Check Section */}
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                ClaimReview Fact-Check
              </h4>
              <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-xl space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Status</span>
                  <span className="font-semibold text-slate-200">
                    {result.factCheckResult?.status || 'UNAVAILABLE'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {result.factCheckResult?.message ||
                    'External ClaimReview verification is unconfigured. Domain credibility heuristics active.'}
                </p>
              </div>
            </div>
          </div>

          {/* Submission Timestamp */}
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Calendar size={13} />
              {new Date(result.createdAt || Date.now()).toLocaleDateString()}
            </span>
            <span>ID: {result.predictionId ? result.predictionId.slice(0, 8) : 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
