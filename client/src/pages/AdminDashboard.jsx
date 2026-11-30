import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  FileText,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  Cpu,
  Globe,
  RefreshCw,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { adminService } from '../services/adminService';
import { MetricCard } from '../components/MetricCard';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const stats = await adminService.getDashboardStats();
      setData(stats);
    } catch (err) {
      setError(err.message || 'Failed to fetch administrator statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner label="Compiling system-wide telemetry..." />
      </div>
    );
  }

  const totals = data?.totals || {};
  const verdicts = data?.verdicts || {};
  const workerStatus = data?.workerStatus || {};
  const inferenceModes = data?.inferenceModes || {};

  const chartData = [
    { name: 'Real', value: verdicts.real || 0, color: '#10b981' },
    { name: 'Fake', value: verdicts.fake || 0, color: '#f43f5e' },
    { name: 'Uncertain', value: verdicts.uncertain || 0, color: '#f59e0b' },
  ].filter((d) => d.value > 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert size={20} className="text-amber-400" />
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Administrative Command Center
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            System health, neural worker status, trusted registries, and user administration.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/sources"
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Trusted Sources
          </Link>
          <Link
            to="/admin/users"
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Users
          </Link>
          <Link
            to="/admin/retraining-requests"
            className="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-xs font-semibold text-white shadow-md shadow-brand-600/20"
          >
            Retraining ({totals.pendingRetrainingRequests || 0})
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
          {error}
        </div>
      )}

      {/* System Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <MetricCard
          title="Total Users"
          value={totals.users || 0}
          icon={Users}
          color="blue"
          subtitle="Registered accounts"
        />
        <MetricCard
          title="Total Predictions"
          value={totals.predictions || 0}
          icon={FileText}
          color="emerald"
          subtitle="All processed submissions"
        />
        <MetricCard
          title="Trusted Sources"
          value={totals.trustedSources || 0}
          icon={Globe}
          color="amber"
          subtitle="Registered news domains"
        />
        <MetricCard
          title="Retraining Queue"
          value={totals.pendingRetrainingRequests || 0}
          icon={RefreshCw}
          color="rose"
          subtitle="Pending analyst requests"
        />
      </div>

      {/* Python Worker Status & Telemetry Card */}
      <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-brand-600/20 text-brand-400 rounded-2xl border border-brand-500/30">
              <Cpu size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Python Inference Worker Telemetry
              </h3>
              <p className="text-xs text-slate-400">
                Persistent background child process communicating via JSON Lines stdin/stdout
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              workerStatus.ready
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                workerStatus.ready ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
              }`}
            />
            {workerStatus.ready ? 'Worker Online' : 'Worker Offline'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-1">
            <p className="text-xs text-slate-500 font-medium">Inference Engine</p>
            <p className={`text-sm font-bold ${workerStatus.mockMode ? 'text-amber-400' : 'text-emerald-400'}`}>
              {workerStatus.mockMode ? 'Mock Mode (Heuristics)' : 'BiLSTM + Attention'}
            </p>
          </div>

          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-1">
            <p className="text-xs text-slate-500 font-medium">Model Artifacts</p>
            <p className="text-sm font-bold text-white">
              {workerStatus.modelLoaded ? 'Loaded (model.keras)' : 'Pending Artifacts'}
            </p>
          </div>

          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-1">
            <p className="text-xs text-slate-500 font-medium">Process Restarts</p>
            <p className="text-sm font-bold font-mono text-white">
              {workerStatus.restarts || 0}
            </p>
          </div>

          <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-1">
            <p className="text-xs text-slate-500 font-medium">Python Binary</p>
            <p className="text-xs font-mono text-slate-300 truncate" title={workerStatus.pythonPath}>
              {workerStatus.pythonPath || 'python'}
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <TrendingUp size={18} className="text-brand-400" />
            Global Verdict Share
          </h3>

          <div className="h-56 flex items-center justify-center">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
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
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-500">No predictions recorded yet.</p>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800 grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <span className="text-emerald-400 font-bold">{verdicts.real || 0}</span>
              <p className="text-[11px] text-slate-400">Real</p>
            </div>
            <div>
              <span className="text-rose-400 font-bold">{verdicts.fake || 0}</span>
              <p className="text-[11px] text-slate-400">Fake</p>
            </div>
            <div>
              <span className="text-amber-400 font-bold">{verdicts.uncertain || 0}</span>
              <p className="text-[11px] text-slate-400">Uncertain</p>
            </div>
          </div>
        </div>

        {/* Quick Management Links Card */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white tracking-tight">Administrative Consoles</h3>
          <p className="text-xs text-slate-400">Manage registries and model lifecycle feedback.</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <Link
              to="/admin/sources"
              className="p-5 bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-brand-500/40 rounded-2xl transition-all space-y-2 group"
            >
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit">
                <Globe size={20} />
              </div>
              <h4 className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">
                Trusted Sources
              </h4>
              <p className="text-xs text-slate-400">
                CRUD operations for {totals.trustedSources || 0} verified news publishers and fact-checkers.
              </p>
            </Link>

            <Link
              to="/admin/users"
              className="p-5 bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-brand-500/40 rounded-2xl transition-all space-y-2 group"
            >
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 w-fit">
                <Users size={20} />
              </div>
              <h4 className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">
                User Management
              </h4>
              <p className="text-xs text-slate-400">
                Inspect registered users and manage security roles ({totals.users || 0} accounts).
              </p>
            </Link>

            <Link
              to="/admin/retraining-requests"
              className="p-5 bg-slate-950/80 hover:bg-slate-950 border border-slate-800/80 hover:border-brand-500/40 rounded-2xl transition-all space-y-2 group"
            >
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 w-fit">
                <RefreshCw size={20} />
              </div>
              <h4 className="text-sm font-bold text-white group-hover:text-brand-400 transition-colors">
                Retraining Queue
              </h4>
              <p className="text-xs text-slate-400">
                Review analyst notes and set review status in MongoDB.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
