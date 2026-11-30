import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Heading,
  Link2,
  Search,
  AlertCircle,
  Sparkles,
  Info,
  CheckCircle,
} from 'lucide-react';
import { analysisService } from '../services/analysisService';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const NewsAnalysisPage = () => {
  const [activeTab, setActiveTab] = useState('text'); // 'text' | 'headline' | 'url'

  // Form states
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [headline, setHeadline] = useState('');
  const [url, setUrl] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    let result = null;

    try {
      setLoading(true);

      if (activeTab === 'text') {
        if (!text.trim() || text.trim().length < 10) {
          setError('Article text must contain at least 10 characters.');
          setLoading(false);
          return;
        }
        result = await analysisService.analyzeText(text, title);
      } else if (activeTab === 'headline') {
        if (!headline.trim() || headline.trim().length < 5) {
          setError('Headline must contain at least 5 characters.');
          setLoading(false);
          return;
        }
        result = await analysisService.analyzeHeadline(headline);
      } else if (activeTab === 'url') {
        if (!url.trim() || !url.startsWith('http')) {
          setError('Please provide a valid web URL starting with http:// or https://');
          setLoading(false);
          return;
        }
        result = await analysisService.analyzeUrl(url);
      }

      if (result) {
        // Save latest result in localStorage for reload safety
        localStorage.setItem('latest_analysis_result', JSON.stringify(result));
        navigate('/result', { state: { result } });
      }
    } catch (err) {
      setError(err.message || 'Analysis failed. Please verify input and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSampleFill = (sampleType) => {
    setError('');
    if (sampleType === 'credible') {
      if (activeTab === 'text') {
        setText(
          'According to official reports published by Reuters today, international economic representatives confirmed updated fiscal guidelines following the global finance council summit. Department spokespersons verified that bilateral agreements were formally ratified.'
        );
        setTitle('Finance Council Confirms Updated Fiscal Policy Framework');
      } else if (activeTab === 'headline') {
        setHeadline('Central Bank Confirms 2.4% Annual Economic Growth In Official Briefing');
      } else if (activeTab === 'url') {
        setUrl('https://www.reuters.com');
      }
    } else if (sampleType === 'sensational') {
      if (activeTab === 'text') {
        setText(
          'SHOCKING BOMBSHELL: Secret cure the medical establishment has banned exposed! You will not believe what government billionaires signed in classified meetings! Hidden truth they do not want you to know leaked online!'
        );
        setTitle('BOMBSHELL: Banned Miracle Cure Hidden From Public');
      } else if (activeTab === 'headline') {
        setHeadline('UNBELIEVABLE: Shocking Secret Miracle They Banned Exposed To Public!');
      } else if (activeTab === 'url') {
        setUrl('https://example.com/shocking-hoax');
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Heading */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          News Verification Engine
        </h1>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          Submit text, headlines, or live article links to evaluate authenticity with BiLSTM neural modeling and source intelligence.
        </p>
      </div>

      {/* Main Analysis Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm space-y-6">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-950 border border-slate-800/80 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setActiveTab('text');
              setError('');
            }}
            className={`py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'text'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <FileText size={16} />
            <span>Paste Text</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('headline');
              setError('');
            }}
            className={`py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'headline'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Heading size={16} />
            <span>Headline</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('url');
              setError('');
            }}
            className={`py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'url'
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Link2 size={16} />
            <span>Article URL</span>
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 bg-rose-500/15 border border-rose-500/30 rounded-2xl text-rose-400 text-xs sm:text-sm flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Analysis Notice</p>
              <p className="text-rose-300/90">{error}</p>
            </div>
          </div>
        )}

        {/* Form Container */}
        {loading ? (
          <div className="py-12">
            <LoadingSpinner label="Running Deep Learning BiLSTM & Attention Inference..." />
          </div>
        ) : (
          <form onSubmit={handleAnalyze} className="space-y-6">
            {/* Tab 1: Full Text */}
            {activeTab === 'text' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Article Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Government Announces Environmental Policy Revision"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      Article Body Text <span className="text-brand-400">*</span>
                    </label>
                    <span className="text-[11px] font-mono text-slate-500">
                      {text.length} characters • {text.trim() ? text.trim().split(/\s+/).length : 0} words
                    </span>
                  </div>
                  <textarea
                    required
                    rows={8}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Paste article paragraphs, WhatsApp forward, speech transcript, or news report text here..."
                    className="w-full p-4 bg-slate-950 border border-slate-800 rounded-2xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors leading-relaxed font-sans"
                  />
                </div>
              </div>
            )}

            {/* Tab 2: Headline */}
            {activeTab === 'headline' && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold text-slate-300">
                      News Headline <span className="text-brand-400">*</span>
                    </label>
                    <span className="text-[11px] font-mono text-slate-500">{headline.length} characters</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="e.g. BREAKING: Historic Landmark Treaty Signed Between Neighboring Nations"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Headline analysis focuses on syntactic sensationalism, capitalization patterns, and clickbait triggers.
                </p>
              </div>
            )}

            {/* Tab 3: URL */}
            {activeTab === 'url' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Web Article URL <span className="text-brand-400">*</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://www.reuters.com/world/example-story"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div className="flex items-start gap-2.5 p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-400">
                  <Info size={16} className="text-brand-400 shrink-0 mt-0.5" />
                  <p>
                    <span className="font-semibold text-slate-300">Article Extraction: </span>
                    The backend will automatically scrape the webpage, extract the primary content, and cross-reference its domain against our 16+ trusted publisher registries. If a website is paywalled or blocks automated readers, please paste the text directly into the "Paste Text" tab.
                  </p>
                </div>
              </div>
            )}

            {/* Sample Prompts / Quick Fill */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Try Sample:</span>
              <button
                type="button"
                onClick={() => handleSampleFill('credible')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors"
              >
                ✓ Factual News Sample
              </button>
              <button
                type="button"
                onClick={() => handleSampleFill('sensational')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors"
              >
                ⚠ Clickbait / Sensational Sample
              </button>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              className="w-full py-4 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-2xl shadow-xl shadow-brand-600/30 text-base flex items-center justify-center gap-2.5 transition-all group"
            >
              <Search size={18} />
              Run Deep Learning Verification
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
