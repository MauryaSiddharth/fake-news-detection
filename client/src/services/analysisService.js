import api from './api';

export const analysisService = {
  // Analyze full text
  async analyzeText(text, title = '', domain = '') {
    const res = await api.post('/analyze/text', { text, title, domain });
    return res.data.data;
  },

  // Analyze headline
  async analyzeHeadline(headline) {
    const res = await api.post('/analyze/headline', { headline });
    return res.data.data;
  },

  // Analyze URL
  async analyzeUrl(url) {
    const res = await api.post('/analyze/url', { url });
    return res.data.data;
  },

  // Fetch paginated analysis history
  async getHistory(params = {}) {
    const res = await api.get('/history', { params });
    return res.data;
  },

  // Fetch single analysis history record
  async getHistoryById(id) {
    const res = await api.get(`/history/${id}`);
    return res.data.data;
  },

  // Delete analysis record
  async deleteHistory(id) {
    const res = await api.delete(`/history/${id}`);
    return res.data;
  },

  // Get user dashboard aggregated stats
  async getUserStats() {
    const res = await api.get('/history/stats');
    return res.data.data;
  },

  // Submit retraining request
  async submitRetrainingRequest(note) {
    const res = await api.post('/retraining-requests', { note });
    return res.data.data;
  },

  // Download official verification PDF report
  async downloadPdfReport(predictionId) {
    const res = await api.get(`/report/${predictionId}`, {
      responseType: 'blob',
    });

    // Create a blob link and trigger browser download
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Verification_Report_${predictionId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
  },
};
