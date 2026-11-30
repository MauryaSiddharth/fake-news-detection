/**
 * Content Analysis Controller
 * Handles /api/analyze/text, /api/analyze/headline, and /api/analyze/url
 */

const Article = require('../models/Article');
const Prediction = require('../models/Prediction');
const VerificationLog = require('../models/VerificationLog');
const pythonWorkerManager = require('../services/pythonWorkerManager');
const verificationService = require('../services/verificationService');
const verdictEngine = require('../services/verdictEngine');
const { extractArticleFromUrl } = require('../services/urlExtractor');
const { cleanHtmlAndWhitespace } = require('../utils/textCleaner');

/**
 * Shared pipeline executing inference, verification, verdict synthesis and DB persistence
 */
const executeAnalysisPipeline = async ({ user, rawText, title, sourceUrl, domain }) => {
  // 1. Clean HTML and whitespace
  const cleanedText = cleanHtmlAndWhitespace(rawText);
  const cleanedTitle = cleanHtmlAndWhitespace(title || '');

  if (!cleanedText || cleanedText.length < 10) {
    throw new Error('Input text is too short to analyze (minimum 10 characters required).');
  }

  // 2. Save submitted article
  const article = await Article.create({
    user: user.id || user._id,
    submittedText: cleanedText,
    title: cleanedTitle,
    sourceUrl: sourceUrl || null,
  });

  // 3. Call persistent Python inference worker
  let mlResult;
  try {
    mlResult = await pythonWorkerManager.predict(cleanedText);
  } catch (workerErr) {
    console.warn(`[AnalyzeController] Inference worker error: ${workerErr.message}. Utilizing fallback.`);
    // Fallback if worker timed out or is restarting
    mlResult = {
      fakeProbability: 0.50,
      label: 'UNCERTAIN',
      confidenceScore: 0.50,
      attentionHighlights: [],
      mockMode: true,
      error: workerErr.message,
    };
  }

  // 4. Run verification service (domain credibility & fact-checking)
  const verification = await verificationService.verify({
    domain,
    text: cleanedText,
    title: cleanedTitle,
  });

  // 5. Synthesize final verdict
  const verdictResult = verdictEngine.synthesize({
    mlResult,
    domainResult: verification.domainResult,
    factCheckResult: verification.factCheckResult,
  });

  // 6. Save Prediction in database
  const prediction = await Prediction.create({
    article: article._id,
    label: verdictResult.predictedLabel || mlResult.label || 'UNCERTAIN',
    confidenceScore: verdictResult.confidenceScore,
    fakeProbability: mlResult.fakeProbability,
    attentionHighlights: mlResult.attentionHighlights || [],
    verdict: verdictResult.verdict,
    mockMode: !!mlResult.mockMode,
  });

  // 7. Save VerificationLog in database
  const verificationLog = await VerificationLog.create({
    article: article._id,
    factCheckResult: verification.factCheckResult,
    sourceReferences: verification.sourceReferences,
    status: verification.status,
    domainChecked: domain || null,
  });

  // 8. Return structured JSON response matching exact specification
  return {
    verdict: prediction.verdict,
    predictedLabel: prediction.label,
    confidenceScore: prediction.confidenceScore,
    fakeProbability: prediction.fakeProbability,
    mockMode: prediction.mockMode,
    attentionHighlights: prediction.attentionHighlights,
    factCheckResult: verification.factCheckResult,
    sourceReferences: verification.sourceReferences,
    articleId: article._id,
    predictionId: prediction._id,
    verificationId: verificationLog._id,
    rationale: verdictResult.rationale,
    title: article.title,
    submittedTextSnippet: article.submittedText.slice(0, 300),
    sourceUrl: article.sourceUrl,
    createdAt: prediction.createdAt,
  };
};

// @desc    Analyze full text article
// @route   POST /api/analyze/text
// @access  Private
const analyzeText = async (req, res, next) => {
  try {
    const { text, title, domain } = req.body;

    const result = await executeAnalysisPipeline({
      user: req.user,
      rawText: text,
      title: title || '',
      sourceUrl: null,
      domain: domain || null,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Analyze headline
// @route   POST /api/analyze/headline
// @access  Private
const analyzeHeadline = async (req, res, next) => {
  try {
    const { headline } = req.body;

    const result = await executeAnalysisPipeline({
      user: req.user,
      rawText: headline,
      title: headline,
      sourceUrl: null,
      domain: null,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Analyze article from URL
// @route   POST /api/analyze/url
// @access  Private
const analyzeUrl = async (req, res, next) => {
  try {
    const { url } = req.body;

    // Extract article text and metadata from URL
    const extracted = await extractArticleFromUrl(url);

    const result = await executeAnalysisPipeline({
      user: req.user,
      rawText: extracted.text,
      title: extracted.title,
      sourceUrl: extracted.sourceUrl,
      domain: extracted.domain,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  analyzeText,
  analyzeHeadline,
  analyzeUrl,
};
