/**
 * History Controller
 * Handles retrieval, inspection, and deletion of past analysis predictions.
 * Enforces ownership check (regular users only access their own, admins access all).
 */

const Prediction = require('../models/Prediction');
const Article = require('../models/Article');
const VerificationLog = require('../models/VerificationLog');

// @desc    Get user's past predictions with pagination
// @route   GET /api/history
// @access  Private
const getHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const isAdmin = req.user.role === 'admin';
    const userId = req.user.id || req.user._id;

    // Build filter: admins can filter by specific user if query param provided, otherwise users only see their own
    let articleFilter = {};
    if (!isAdmin) {
      articleFilter = { user: userId };
    } else if (req.query.userId) {
      articleFilter = { user: req.query.userId };
    }

    // Find article IDs matching filter
    const articles = await Article.find(articleFilter).select('_id');
    const articleIds = articles.map((a) => a._id);

    const filter = { article: { $in: articleIds } };
    if (req.query.verdict) {
      filter.verdict = req.query.verdict.toUpperCase();
    }

    const total = await Prediction.countDocuments(filter);
    const predictions = await Prediction.find(filter)
      .populate({
        path: 'article',
        select: 'title submittedText sourceUrl createdAt user',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: predictions.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: predictions,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single prediction by ID with full details
// @route   GET /api/history/:id
// @access  Private
const getHistoryById = async (req, res, next) => {
  try {
    const predictionId = req.params.id;
    const userId = (req.user.id || req.user._id).toString();
    const isAdmin = req.user.role === 'admin';

    const prediction = await Prediction.findById(predictionId).populate({
      path: 'article',
      populate: { path: 'user', select: 'name email' },
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        error: 'Prediction record not found.',
      });
    }

    // Authorization check: user must own article or be an admin
    const articleOwnerId = prediction.article && prediction.article.user
      ? (prediction.article.user._id || prediction.article.user).toString()
      : null;

    if (!isAdmin && articleOwnerId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You do not have permission to view this record.',
      });
    }

    // Fetch related verification log if exists
    const verificationLog = await VerificationLog.findOne({
      article: prediction.article._id,
    });

    return res.status(200).json({
      success: true,
      data: {
        prediction,
        verification: verificationLog || null,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a prediction record
// @route   DELETE /api/history/:id
// @access  Private
const deleteHistoryById = async (req, res, next) => {
  try {
    const predictionId = req.params.id;
    const userId = (req.user.id || req.user._id).toString();
    const isAdmin = req.user.role === 'admin';

    const prediction = await Prediction.findById(predictionId).populate('article');

    if (!prediction) {
      return res.status(404).json({
        success: false,
        error: 'Prediction record not found.',
      });
    }

    const articleOwnerId = prediction.article && prediction.article.user
      ? prediction.article.user.toString()
      : null;

    if (!isAdmin && articleOwnerId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You do not have permission to delete this record.',
      });
    }

    // Clean up related records
    const articleId = prediction.article ? prediction.article._id : null;
    await Prediction.findByIdAndDelete(predictionId);
    if (articleId) {
      await VerificationLog.deleteMany({ article: articleId });
      await Article.findByIdAndDelete(articleId);
    }

    return res.status(200).json({
      success: true,
      message: 'Record and associated analysis data deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user-specific analysis statistics
// @route   GET /api/history/stats
// @access  Private
const getUserStats = async (req, res, next) => {
  try {
    const userId = req.user.id || req.user._id;

    const articles = await Article.find({ user: userId }).select('_id');
    const articleIds = articles.map((a) => a._id);

    const total = await Prediction.countDocuments({ article: { $in: articleIds } });
    const real = await Prediction.countDocuments({ article: { $in: articleIds }, verdict: 'REAL' });
    const fake = await Prediction.countDocuments({ article: { $in: articleIds }, verdict: 'FAKE' });
    const uncertain = await Prediction.countDocuments({ article: { $in: articleIds }, verdict: 'UNCERTAIN' });

    const recent = await Prediction.find({ article: { $in: articleIds } })
      .populate('article', 'title submittedText sourceUrl createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      data: {
        total,
        real,
        fake,
        uncertain,
        recent,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHistory,
  getHistoryById,
  deleteHistoryById,
  getUserStats,
};
