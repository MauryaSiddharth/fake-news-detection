import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Brain, ChevronLeft, RefreshCw, AlertTriangle, Clock, CheckCircle, XCircle, Loader } from "lucide-react";
import { adminService } from "../services/adminService";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { Modal } from "../components/Modal";

const STATUS_CONFIG = {
  pending: { label: "Pending", icon: Clock, color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30" },
  reviewing: { label: "Reviewing", icon: Loader, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
  approved: { label: "Approved", icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10 border-green-500/30" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
};

const ALL_STATUSES = Object.keys(STATUS_CONFIG);

export default function RetrainingRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updateModal, setUpdateModal] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminService.getRetrainingRequests();
      setRequests(data.requests || data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load retraining requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const openUpdateModal = (request) => { setUpdateModal({ request }); setNewStatus(request.status); setUpdateError(""); };

  const handleUpdate = async () => {
    if (!updateModal || !newStatus) return;
    setUpdating(true);
    setUpdateError("");
    try {
      await adminService.updateRetrainingStatus(updateModal.request._id, newStatus);
      setRequests((prev) => prev.map((r) => r._id === updateModal.request._id ? { ...r, status: newStatus } : r));
      setUpdateModal(null);
    } catch (err) {
      setUpdateError(err.response?.data?.message || "Failed to update status.");
    } finally {
      setUpdating(false);
    }
  };

  const filtered = statusFilter === "all" ? requests : requests.filter((r) => r.status === statusFilter);
  const counts = ALL_STATUSES.reduce((acc, s) => { acc[s] = requests.filter((r) => r.status === s).length; return acc; }, {});

  return (
    <div className="min-h-screen bg-[#09090b] text-gray-100 pt-20 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link to="/admin" className="flex items-center gap-1 text-sm text-brand-400 hover:text-brand-300 transition-colors">
            <ChevronLeft className="w-4 h-4" /> Admin Dashboard
          </Link>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
              <Brain className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Retraining Requests</h1>
              <p className="text-sm text-gray-400">{requests.length} total requests</p>
            </div>
          </div>
          <button onClick={fetchRequests} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-zinc-800/80 hover:bg-gray-700 border border-zinc-700/80 rounded-lg text-sm transition-colors disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {ALL_STATUSES.map((s) => {
            const cfg = STATUS_CONFIG[s];
            const Icon = cfg.icon;
            return (
              <button key={s} onClick={() => setStatusFilter(statusFilter === s ? "all" : s)} className={`p-4 rounded-xl border transition-all text-left ${statusFilter === s ? cfg.bg : "bg-zinc-900/70 border-zinc-800/80 hover:border-zinc-700/80"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`w-4 h-4 ${cfg.color}`} />
                  <span className="text-xs text-gray-400 capitalize">{cfg.label}</span>
                </div>
                <div className={`text-2xl font-bold ${cfg.color}`}>{counts[s]}</div>
              </button>
            );
          })}
        </div>
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 mb-6 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />{error}
          </div>
        )}
        <div className="flex flex-wrap gap-2 mb-5">
          {["all", ...ALL_STATUSES].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${statusFilter === s ? "bg-brand-600 text-white" : "bg-zinc-800/80 text-gray-400 hover:bg-gray-700"}`}>
              {s === "all" ? `All (${requests.length})` : `${STATUS_CONFIG[s].label} (${counts[s]})`}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">No {statusFilter !== "all" ? statusFilter : ""} requests found.</div>
        ) : (
          <div className="space-y-4">
            {filtered.map((req) => {
              const cfg = STATUS_CONFIG[req.status] || STATUS_CONFIG.pending;
              const Icon = cfg.icon;
              return (
                <div key={req._id} className="bg-zinc-900/70 border border-zinc-800/80 rounded-xl p-5 hover:border-zinc-700/80 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.color}`}>
                          <Icon className="w-3 h-3" />{cfg.label}
                        </span>
                        <span className="text-xs text-gray-500">{req.createdAt ? new Date(req.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}</span>
                      </div>
                      <p className="text-sm text-gray-200 font-medium mb-1">
                        {req.userId?.name || req.userName || "Unknown user"}
                        <span className="text-gray-500 font-normal ml-2 text-xs">{req.userId?.email || req.userEmail || ""}</span>
                      </p>
                      <p className="text-sm text-gray-400 leading-relaxed">{req.reason || req.description || "No reason provided."}</p>
                      {req.articleId && <p className="text-xs text-brand-400/70 mt-2">Article ID: {req.articleId}</p>}
                      {req.adminNote && (
                        <div className="mt-3 p-3 bg-zinc-800/80 rounded-lg text-xs text-gray-300">
                          <span className="text-gray-500 mr-1">Admin note:</span>{req.adminNote}
                        </div>
                      )}
                    </div>
                    <button onClick={() => openUpdateModal(req)} className="shrink-0 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors">Update Status</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {updateModal && (
        <Modal isOpen={!!updateModal} onClose={() => !updating && setUpdateModal(null)} title="Update Request Status">
          <div className="space-y-4">
            <p className="text-sm text-gray-400">Submitted by <span className="text-white font-medium">{updateModal.request.userId?.name || updateModal.request.userName || "Unknown"}</span></p>
            <p className="text-sm text-gray-300 bg-zinc-800/80 rounded-lg p-3 leading-relaxed">{updateModal.request.reason || updateModal.request.description || "No reason provided."}</p>
            <div>
              <label className="text-xs text-gray-400 mb-2 block">New Status</label>
              <div className="grid grid-cols-2 gap-2">
                {ALL_STATUSES.map((s) => {
                  const cfg = STATUS_CONFIG[s];
                  const Icon = cfg.icon;
                  return (
                    <button key={s} onClick={() => setNewStatus(s)} className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm transition-all ${newStatus === s ? cfg.bg + " " + cfg.color : "bg-zinc-800/80 border-zinc-700/80 text-gray-400 hover:border-gray-600"}`}>
                      <Icon className="w-4 h-4" />{cfg.label}
                    </button>
                  );
                })}
              </div>
            </div>
            {updateError && <p className="text-red-400 text-xs">{updateError}</p>}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setUpdateModal(null)} disabled={updating} className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors disabled:opacity-50">Cancel</button>
              <button onClick={handleUpdate} disabled={updating || newStatus === updateModal.request.status} className="flex-1 px-4 py-2 bg-brand-600 hover:bg-brand-500 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {updating ? <LoadingSpinner size="sm" /> : null}Save
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}


