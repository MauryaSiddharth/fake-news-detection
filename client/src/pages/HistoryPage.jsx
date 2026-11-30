import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Trash2,
  Eye,
  Calendar,
  AlertCircle,
  FileText,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react';
import { analysisService } from '../services/analysisService';
import { VerdictBadge } from '../components/VerdictBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Modal } from '../components/Modal';

export const HistoryPage = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering & Pagination
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const navigate = useNavigate();

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (verdictFilter) params.verdict = verdictFilter;

      const data = await analysisService.getHistory(params);
      setPredictions(data.data || []);
      setTotalPages(data.pages || 1);
      setTotalRecords(data.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to fetch verification history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, verdictFilter]);

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await analysisService.deleteHistory(itemToDelete._id);
      setPredictions(predictions.filter((p) => p._id !== itemToDelete._id));
      setDeleteModalOpen(false);
      setItemToDelete(null);
    } catch (err) {
      alert(`Deletion failed: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // Client-side search filtering on current page items
  const filteredPredictions = predictions.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const title = p.article?.title?.toLowerCase() || '';
    const text = p.article?.submittedText?.toLowerCase() || '';
    return title.includes(q) || text.includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Verification History Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse and inspect all historical content verification runs.
          </p>
        </div>

        <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          Total Records: <strong className="text-white">{totalRecords}</strong>
        </span>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search within page..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter size={14} className="text-slate-500 hidden sm:block" />
          <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-1 w-full sm:w-auto">
            {['', 'REAL', 'FAKE', 'UNCERTAIN'].map((status) => (
              <button
                key={status}
                onClick={() => {
                  setVerdictFilter(status);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  verdictFilter === status
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {status || 'All'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-400 text-sm">
          {error}
        </div>
      )}

      {/* Table Content */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm">
        {loading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading verification records..." />
          </div>
        ) : filteredPredictions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800 text-[10px]">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Content Snippet / Title</th>
                  <th className="py-3.5 px-4">Verdict</th>
                  <th className="py-3.5 px-4">Confidence</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {filteredPredictions.map((pred) => (
                  <tr
                    key={pred._id}
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => navigate(`/history/${pred._id}`)}
                  >
                    <td className="py-4 px-4 sm:px-6 max-w-xs sm:max-w-md">
                      <p className="font-semibold text-white group-hover:text-brand-300 transition-colors truncate">
                        {pred.article?.title || pred.article?.submittedText?.slice(0, 75) || 'Article Item'}
                      </p>
                      {pred.article?.sourceUrl && (
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {pred.article.sourceUrl}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <VerdictBadge verdict={pred.verdict} size="sm" />
                    </td>

                    <td className="py-4 px-4 font-mono font-medium text-slate-300">
                      {((pred.confidenceScore || 0) * 100).toFixed(1)}%
                    </td>

                    <td className="py-4 px-4 text-slate-400 whitespace-nowrap">
                      {new Date(pred.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-4 px-4 sm:px-6 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/history/${pred._id}`);
                        }}
                        title="View Full Report"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setItemToDelete(pred);
                          setDeleteModalOpen(true);
                        }}
                        title="Delete Record"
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
          <div className="py-16 text-center space-y-3">
            <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-500">
              <FileText size={22} />
            </div>
            <p className="text-sm font-semibold text-slate-300">No verification records found</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {search || verdictFilter
                ? 'Try adjusting your search query or verdict filters.'
                : 'No articles have been verified yet.'}
            </p>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-950/40 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>
              Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong>
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="p-1.5 rounded-lg border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="p-1.5 rounded-lg border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Record Deletion"
      >
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-300">
            Are you sure you want to permanently delete this analysis record and its associated verification logs?
          </p>
          <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-400 truncate">
            {itemToDelete?.article?.title || itemToDelete?.article?.submittedText?.slice(0, 80)}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDeleteConfirm}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-rose-800 text-xs font-semibold text-white shadow-md shadow-rose-600/20"
            >
              {isDeleting ? 'Deleting...' : 'Delete Permanently'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
