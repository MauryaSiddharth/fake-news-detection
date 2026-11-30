import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Users, Shield, User, ChevronLeft, Search, RefreshCw, AlertTriangle } from "lucide-react";
import { adminService } from "../services/adminService";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { Modal } from "../components/Modal";

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleModal, setRoleModal] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminService.getUsers();
      setUsers(data.users || data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleToggle = (user) => { setRoleModal({ user }); setUpdateError(""); };

  const confirmRoleChange = async () => {
    if (!roleModal) return;
    const { user } = roleModal;
    const newRole = user.role === "admin" ? "user" : "admin";
    setUpdating(true);
    setUpdateError("");
    try {
      await adminService.updateUserRole(user._id, newRole);
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, role: newRole } : u)));
      setRoleModal(null);
    } catch (err) {
      setUpdateError(err.response?.data?.message || "Failed to update role.");
    } finally {
      setUpdating(false);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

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
            <div className="p-2 bg-brand-500/10 rounded-lg border border-brand-500/20">
              <Users className="w-6 h-6 text-brand-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">User Management</h1>
              <p className="text-sm text-gray-400">{users.length} registered users</p>
            </div>
          </div>
          <button onClick={fetchUsers} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-zinc-800/80 hover:bg-gray-700 border border-zinc-700/80 rounded-lg text-sm transition-colors disabled:opacity-50">
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/70 border border-zinc-700/80 rounded-lg text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-brand-500 transition-colors" />
        </div>
        {error && (
          <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 mb-6 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />{error}
          </div>
        )}
        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500">{search ? "No users match your search." : "No users found."}</div>
        ) : (
          <div className="bg-zinc-900/70 border border-zinc-800/80 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-zinc-900/70/80">
                  <th className="text-left px-6 py-4 text-gray-400 font-medium">Name</th>
                  <th className="text-left px-6 py-4 text-gray-400 font-medium hidden md:table-cell">Email</th>
                  <th className="text-left px-6 py-4 text-gray-400 font-medium">Role</th>
                  <th className="text-left px-6 py-4 text-gray-400 font-medium hidden sm:table-cell">Joined</th>
                  <th className="text-right px-6 py-4 text-gray-400 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user, idx) => (
                  <tr key={user._id} className={`border-b border-zinc-800/80/50 hover:bg-zinc-800/80/30 transition-colors ${idx === filtered.length - 1 ? "border-b-0" : ""}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-emerald-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {user.name?.[0]?.toUpperCase() || "?"}
                        </div>
                        <span className="font-medium text-gray-100">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-400 hidden md:table-cell">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${user.role === "admin" ? "bg-purple-500/15 text-purple-400 border border-purple-500/30" : "bg-gray-700/50 text-gray-300 border border-zinc-700/80"}`}>
                        {user.role === "admin" ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs hidden sm:table-cell">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleRoleToggle(user)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${user.role === "admin" ? "bg-gray-700 hover:bg-gray-600 text-gray-300" : "bg-purple-500/15 hover:bg-purple-500/25 text-purple-400 border border-purple-500/30"}`}>
                        {user.role === "admin" ? "Revoke Admin" : "Make Admin"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {roleModal && (
        <Modal isOpen={!!roleModal} onClose={() => !updating && setRoleModal(null)} title="Confirm Role Change">
          <div className="space-y-4">
            <p className="text-gray-300 text-sm">
              Are you sure you want to change <span className="font-semibold text-white">{roleModal.user.name}</span> role from{" "}
              <span className={roleModal.user.role === "admin" ? "text-purple-400" : "text-gray-300"}>{roleModal.user.role}</span> to{" "}
              <span className={roleModal.user.role === "admin" ? "text-gray-300" : "text-purple-400"}>{roleModal.user.role === "admin" ? "user" : "admin"}</span>?
            </p>
            {roleModal.user.role !== "admin" && (
              <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                This user will gain full admin access including user management and model retraining.
              </div>
            )}
            {updateError && <p className="text-red-400 text-xs">{updateError}</p>}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setRoleModal(null)} disabled={updating} className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors disabled:opacity-50">Cancel</button>
              <button onClick={confirmRoleChange} disabled={updating} className="flex-1 px-4 py-2 bg-brand-600 hover:bg-brand-500 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                {updating ? <LoadingSpinner size="sm" /> : null}Confirm
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}


