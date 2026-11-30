import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Calendar,
  Globe,
  FileText,
  AlertTriangle,
  User,
  ExternalLink,
} from 'lucide-react';
import { analysisService } from '../services/analysisService';
import { VerdictBadge } from '../components/VerdictBadge';
import { AttentionHeatmap } from '../components/AttentionHeatmap';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const HistoryDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const fetchRecord = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await analysisService.getHistoryById(id);
        setRecord(data);
      } catch (err) {
        setError(err.message || 'Failed to load record details.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecord();
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!id) return;
    setDownloading(true);
    try {
      await analysisService.downloadPdfReport(id);
    } catch (err) {
      alert(`PDF download failed: ${err.message}`);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner label="Fetching verification report from database..." />
      </div>
    );
  }

  if (error || !record?.prediction) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-4">
        <AlertTriangle size={32} className="text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Record Not Found</h2>
        <p className="text-xs text-slate-400">{error || 'Unable to retrieve this record.'}</p>
        <button
          onClick={() => navigate('/history')}
          className="px-4 py-2 bg-brand-600 text-white text-xs font-semibold rounded-xl"
        >
          Return to History
        </button>
      </div>
    );
  }

  const { prediction, verification } = record;
  const article = prediction.article || {};
  const isMock = !!prediction.mockMode;
  const confidencePct = ((prediction.confidenceScore || 0) * 100).toFixed(1);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/history')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <span className="text-xs font-mono text-brand-400 uppercase tracking-widest">
              Archived Record #{prediction._id ? prediction._id.slice(-8) : 'N/A'}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {article.title || 'Analysis Dossier'}
            </h1>
          </div>
        </div>

        <button
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 text-xs font-semibold text-white shadow-lg shadow-brand-600/25 flex items-center gap-1.5 transition-all"
        >
          <Download size={14} />
          {downloading ? 'Preparing PDF...' : 'Download PDF Report'}
        </button>
      </div>

      {/* Mock Mode Alert if applicable */}
      {isMock && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 text-xs text-amber-300">
          <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <p>
            <span className="font-semibold text-amber-400">Mock Mode Archive: </span>
            This historical prediction was generated using deterministic heuristics before model artifacts were loaded into the inference service.
          </p>
        </div>
      )}

      {/* Primary Verdict Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Evaluation Verdict</p>
            <div className="mt-2">
              <VerdictBadge verdict={prediction.verdict} size="lg" />
            </div>
          </div>

          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-right space-y-1">
            <p className="text-xs text-slate-400">Confidence Rating</p>
            <p className="text-2xl font-bold font-mono text-white">{confidencePct}%</p>
            <p className="text-[11px] text-slate-500">Label: {prediction.label}</p>
          </div>
        </div>

        {/* Submitted Text Body */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
            <FileText size={16} className="text-brand-400" />
            Submitted Content
          </h3>
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800/80 text-slate-200 text-xs sm:text-sm leading-relaxed max-h-60 overflow-y-auto">
            {article.submittedText}
          </div>
        </div>

        {/* Attention Highlights */}
        <div className="space-y-3 pt-2">
          <h3 className="text-sm font-semibold text-slate-300">Token Attention Highlights</h3>
          <AttentionHeatmap
            text={article.submittedText}
            highlights={prediction.attentionHighlights || []}
          />
        </div>

        {/* Source References & Verification */}
        {verification && (
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Globe size={16} className="text-emerald-400" />
              Verification & Source Log
            </h3>
            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Fact-Check Status:</span>
                <span className="font-semibold text-slate-200">{verification.status}</span>
              </div>
              {verification.domainChecked && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Domain Checked:</span>
                  <span className="font-mono text-slate-200">{verification.domainChecked}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Metadata Footer */}
        <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Calendar size={14} />
            Recorded: {new Date(prediction.createdAt).toLocaleString()}
          </span>

          {article.user && (
            <span className="flex items-center gap-1.5">
              <User size={14} />
              Owner: {article.user.name || article.user.email}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
