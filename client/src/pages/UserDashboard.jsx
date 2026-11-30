import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Search,
  ArrowRight,
  TrendingUp,
  RefreshCw,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { analysisService } from '../services/analysisService';
import { MetricCard } from '../components/MetricCard';
import { VerdictBadge } from '../components/VerdictBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Modal } from '../components/Modal';
import { useAuth } from '../context/AuthContext';

export const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Retraining Request Modal state
  const [retrainingModalOpen, setRetrainingModalOpen] = useState(false);
  const [retrainingNote, setRetrainingNote] = useState('');
  const [retrainingSubmitting, setRetrainingSubmitting] = useState(false);
  const [retrainingSuccess, setRetrainingSuccess] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await analysisService.getUserStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleRetrainingSubmit = async (e) => {
    e.preventDefault();
    if (!retrainingNote.trim()) return;

    setRetrainingSubmitting(true);
    try {
      await analysisService.submitRetrainingRequest(retrainingNote);
      setRetrainingSuccess('Retraining request registered in MongoDB successfully for administrator review.');
      setRetrainingNote('');
      setTimeout(() => {
        setRetrainingModalOpen(false);
        setRetrainingSuccess('');
      }, 2000);
    } catch (err) {
      alert(`Failed to submit retraining request: ${err.message}`);
    } finally {
      setRetrainingSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner label="Loading dashboard metrics..." />
      </div>
    );
  }

  // Chart data preparation
  const chartData = [
    { name: 'Real News', value: stats?.real || 0, color: '#10b981' },
    { name: 'Fake News', value: stats?.fake || 0, color: '#f43f5e' },
    { name: 'Uncertain', value: stats?.uncertain || 0, color: '#f59e0b' },
  ].filter((item) => item.value > 0);

  const hasData = (stats?.total || 0) > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Verification Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Welcome back, <span className="text-brand-400 font-semibold">{user?.name}</span>. Here is your content verification intelligence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setRetrainingModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-300 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <RefreshCw size={14} />
            Request Retraining
          </button>

          <Link
            to="/analyze"
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white shadow-md shadow-brand-600/20 transition-all flex items-center gap-1.5"
          >
            <Search size={14} />
            Quick Analyze
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
          {error}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <MetricCard
          title="Total Analyzed"
          value={stats?.total || 0}
          icon={FileText}
          color="neutral"
          subtitle="Processed submissions"
        />
        <MetricCard
          title="Real News"
          value={stats?.real || 0}
          icon={CheckCircle2}
          color="emerald"
          subtitle="Verified authentic"
        />
        <MetricCard
          title="Fake News"
          value={stats?.fake || 0}
          icon={AlertTriangle}
          color="rose"
          subtitle="Fabricated or clickbait"
        />
        <MetricCard
          title="Uncertain"
          value={stats?.uncertain || 0}
          icon={HelpCircle}
          color="amber"
          subtitle="Ambiguous signals"
        />
      </div>

      {/* Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Pie Breakdown */}
        <div className="lg:col-span-1 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <TrendingUp size={18} className="text-brand-400" />
              Verdict Breakdown
            </h3>
            <p className="text-xs text-slate-400 mt-1">Distribution across your verification history</p>
          </div>

          <div className="h-64 my-4 flex items-center justify-center">
            {hasData && chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-slate-500 text-xs">
                <p>No analysis data yet.</p>
                <Link to="/analyze" className="text-brand-400 hover:underline mt-1 inline-block">
                  Analyze your first article
                </Link>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="pt-3 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1" />
              <span className="text-slate-300 font-medium">{stats?.real || 0} Real</span>
            </div>
            <div>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-500 mr-1" />
              <span className="text-slate-300 font-medium">{stats?.fake || 0} Fake</span>
            </div>
            <div>
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 mr-1" />
              <span className="text-slate-300 font-medium">{stats?.uncertain || 0} Unc.</span>
            </div>
          </div>
        </div>

        {/* Quick Action & Recent Analyses */}
        <div className="lg:col-span-2 bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Recent Analyses</h3>
              <p className="text-xs text-slate-400 mt-0.5">Your 5 latest content verification runs</p>
            </div>
            <Link
              to="/history"
              className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1"
            >
              View Full History <ArrowRight size={14} />
            </Link>
          </div>

          {stats?.recent && stats.recent.length > 0 ? (
            <div className="divide-y divide-slate-800/60 overflow-hidden">
              {stats.recent.map((pred) => (
                <div
                  key={pred._id}
                  onClick={() => navigate(`/history/${pred._id}`)}
                  className="py-3.5 px-2 hover:bg-slate-800/40 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-4 group"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-200 group-hover:text-brand-300 transition-colors truncate">
                      {pred.article?.title || pred.article?.submittedText?.slice(0, 70) || 'Analyzed Item'}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                      <span>{new Date(pred.createdAt).toLocaleDateString()}</span>
                      {pred.article?.sourceUrl && (
                        <span className="truncate max-w-[200px] text-slate-500">
                          {pred.article.sourceUrl}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <VerdictBadge verdict={pred.verdict} size="sm" />
                    <span className="text-xs font-mono text-slate-400">
                      {((pred.confidenceScore || 0) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-800/60 rounded-full flex items-center justify-center mx-auto text-slate-500">
                <FileText size={24} />
              </div>
              <p className="text-sm text-slate-300 font-medium">No analyses performed yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Paste an article text or web URL into the analysis engine to start populating your verification ledger.
              </p>
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-brand-600/20"
              >
                <Search size={14} /> Analyze News Now
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Retraining Request Modal */}
      <Modal
        isOpen={retrainingModalOpen}
        onClose={() => setRetrainingModalOpen(false)}
        title="Submit Model Retraining Request"
      >
        <form onSubmit={handleRetrainingSubmit} className="space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            If you identified misclassified articles or novel linguistic misinformation patterns, describe them below. Your request will be queued in MongoDB for administrative review.
          </p>

          {retrainingSuccess && (
            <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs">
              {retrainingSuccess}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Reason / Feedback Note
            </label>
            <textarea
              required
              rows={4}
              value={retrainingNote}
              onChange={(e) => setRetrainingNote(e.target.value)}
              placeholder="e.g. Several political headlines with sarcastic tone were marked as real news. Please consider adding dataset examples of satire..."
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setRetrainingModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={retrainingSubmitting || !retrainingNote.trim()}
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 text-xs font-semibold text-white shadow-md shadow-brand-600/20 transition-all"
            >
              {retrainingSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
