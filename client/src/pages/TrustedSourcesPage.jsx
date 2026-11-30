import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Globe,
  Plus,
  Edit2,
  Trash2,
  ArrowLeft,
  Search,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { adminService } from '../services/adminService';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Modal } from '../components/Modal';

export const TrustedSourcesPage = () => {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSource, setEditingSource] = useState(null); // null = Add mode
  const [formData, setFormData] = useState({
    domain: '',
    name: '',
    credibilityScore: 85,
    category: 'General News',
    description: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [sourceToDelete, setSourceToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchSources = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getTrustedSources();
      setSources(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch trusted source registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const openAddModal = () => {
    setEditingSource(null);
    setFormData({
      domain: '',
      name: '',
      credibilityScore: 85,
      category: 'General News',
      description: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (src) => {
    setEditingSource(src);
    setFormData({
      domain: src.domain,
      name: src.name,
      credibilityScore: src.credibilityScore,
      category: src.category || 'General News',
      description: src.description || '',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingSource) {
        const updated = await adminService.updateTrustedSource(editingSource._id, formData);
        setSources(sources.map((s) => (s._id === editingSource._id ? updated : s)));
      } else {
        const created = await adminService.addTrustedSource(formData);
        setSources([created, ...sources]);
      }
      setModalOpen(false);
    } catch (err) {
      alert(`Operation failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!sourceToDelete) return;
    setIsDeleting(true);
    try {
      await adminService.deleteTrustedSource(sourceToDelete._id);
      setSources(sources.filter((s) => s._id !== sourceToDelete._id));
      setDeleteModalOpen(false);
      setSourceToDelete(null);
    } catch (err) {
      alert(`Deletion failed: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredSources = sources.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.domain.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <Link
            to="/admin"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Trusted Sources Registry
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Manage verified news publishers and fact-checking domains.
            </p>
          </div>
        </div>

        <button
          onClick={openAddModal}
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-brand-600/25 transition-all"
        >
          <Plus size={16} />
          Add Trusted Source
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by domain or publisher..."
          className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
        />
      </div>

      {error && (
        <div className="p-4 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
          {error}
        </div>
      )}

      {/* Sources Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm">
        {loading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading trusted sources..." />
          </div>
        ) : filteredSources.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Publisher / Domain</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Credibility Index</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filteredSources.map((src) => (
                  <tr key={src._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-4 sm:px-6">
                      <p className="font-bold text-white text-sm">{src.name}</p>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">{src.domain}</p>
                    </td>

                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 bg-slate-800 border border-slate-700/60 rounded-md text-[11px] text-slate-300">
                        {src.category || 'General News'}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-500 h-full rounded-full"
                            style={{ width: `${src.credibilityScore}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-emerald-400">
                          {src.credibilityScore}/100
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4 sm:px-6 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(src)}
                        title="Edit Source"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        onClick={() => {
                          setSourceToDelete(src);
                          setDeleteModalOpen(true);
                        }}
                        title="Delete Source"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-500 text-xs">
            No trusted sources match your filter.
          </div>
        )}
      </div>

      {/* Add / Edit Source Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSource ? 'Edit Trusted Source' : 'Add New Trusted Source'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Domain Name (e.g. bbc.com) <span className="text-brand-400">*</span>
            </label>
            <input
              type="text"
              required
              disabled={!!editingSource} // domain is unique key
              value={formData.domain}
              onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              placeholder="reuters.com"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Publisher Name <span className="text-brand-400">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Reuters News Wire"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Credibility Score (0-100) <span className="text-brand-400">*</span>
              </label>
              <input
                type="number"
                min="0"
                max="100"
                required
                value={formData.credibilityScore}
                onChange={(e) =>
                  setFormData({ ...formData, credibilityScore: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Fact-Checking / Daily"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Editorial standards, jurisdiction, verification status..."
              className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 text-xs font-semibold text-white shadow-md shadow-brand-600/20"
            >
              {isSubmitting ? 'Saving...' : editingSource ? 'Update Source' : 'Create Source'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Remove Trusted Source"
      >
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-300">
            Are you sure you want to remove <strong className="text-white">{sourceToDelete?.name}</strong> (<code className="text-xs text-brand-400">{sourceToDelete?.domain}</code>) from the trusted publisher registry?
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDeleteConfirm}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-rose-800 text-xs font-semibold text-white"
            >
              {isDeleting ? 'Removing...' : 'Remove'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
