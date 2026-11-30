/**
 * Admin Controller
 * Provides protected administration endpoints for dashboard analytics,
 * user management, trusted sources CRUD, Python worker status, and retraining requests.
 */

const User = require('../models/User');
const Article = require('../models/Article');
const Prediction = require('../models/Prediction');
const TrustedSource = require('../models/TrustedSource');
const RetrainingRequest = require('../models/RetrainingRequest');
const pythonWorkerManager = require('../services/pythonWorkerManager');

// @desc    Get system-wide dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalArticles = await Article.countDocuments();
    const totalPredictions = await Prediction.countDocuments();

    // Predictions grouped by verdict
    const realCount = await Prediction.countDocuments({ verdict: 'REAL' });
    const fakeCount = await Prediction.countDocuments({ verdict: 'FAKE' });
    const uncertainCount = await Prediction.countDocuments({ verdict: 'UNCERTAIN' });

    // Mock vs real predictions
    const mockCount = await Prediction.countDocuments({ mockMode: true });
    const dlCount = await Prediction.countDocuments({ mockMode: false });

    // Pending retraining requests
    const pendingRetrainingCount = await RetrainingRequest.countDocuments({
      status: 'pending',
    });

    const trustedSourcesCount = await TrustedSource.countDocuments();

    // Worker status snapshot
    const workerStatus = pythonWorkerManager.getStatus();

    return res.status(200).json({
      success: true,
      data: {
        totals: {
          users: totalUsers,
          articles: totalArticles,
          predictions: totalPredictions,
          trustedSources: trustedSourcesCount,
          pendingRetrainingRequests: pendingRetrainingCount,
        },
        verdicts: {
          real: realCount,
          fake: fakeCount,
          uncertain: uncertainCount,
        },
        inferenceModes: {
          mockModePredictions: mockCount,
          deepLearningPredictions: dlCount,
        },
        workerStatus,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    List all registered users
// @route   GET /api/admin/users
// @access  Admin
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user role
// @route   PATCH /api/admin/users/:id/role
// @access  Admin
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: "Role must be either 'user' or 'admin'",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all trusted sources
// @route   GET /api/admin/sources
// @access  Admin (or public read)
const getTrustedSources = async (req, res, next) => {
  try {
    const sources = await TrustedSource.find().sort({ credibilityScore: -1 });
    return res.status(200).json({
      success: true,
      count: sources.length,
      data: sources,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add a trusted source domain
// @route   POST /api/admin/sources
// @access  Admin
const addTrustedSource = async (req, res, next) => {
  try {
    const { domain, name, credibilityScore, category, description } = req.body;

    const source = await TrustedSource.create({
      domain: domain.toLowerCase().trim(),
      name: name.trim(),
      credibilityScore: Number(credibilityScore),
      category: category || 'General News',
      description: description || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Trusted source added successfully',
      data: source,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update trusted source
// @route   PUT /api/admin/sources/:id
// @access  Admin
const updateTrustedSource = async (req, res, next) => {
  try {
    const source = await TrustedSource.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!source) {
      return res.status(404).json({ success: false, error: 'Source not found' });
    }

    return res.status(200).json({
      success: true,
      data: source,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete trusted source
// @route   DELETE /api/admin/sources/:id
// @access  Admin
const deleteTrustedSource = async (req, res, next) => {
  try {
    const source = await TrustedSource.findByIdAndDelete(req.params.id);
    if (!source) {
      return res.status(404).json({ success: false, error: 'Source not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Trusted source removed',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Check Python worker status & handshake
// @route   GET /api/admin/worker/status
// @access  Admin
const getWorkerStatus = async (req, res, next) => {
  try {
    const status = await pythonWorkerManager.checkStatus();
    return res.status(200).json({
      success: true,
      data: {
        ...status,
        managerInfo: pythonWorkerManager.getStatus(),
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    List all retraining requests
// @route   GET /api/admin/retraining-requests
// @access  Admin
const getRetrainingRequests = async (req, res, next) => {
  try {
    const requests = await RetrainingRequest.find()
      .populate('requestedBy', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update retraining request status
// @route   PATCH /api/admin/retraining-requests/:id
// @access  Admin
const updateRetrainingRequestStatus = async (req, res, next) => {
  try {
    const { status, adminFeedback } = req.body;

    if (!['pending', 'reviewed', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status value',
      });
    }

    const updateFields = { status };
    if (adminFeedback !== undefined) {
      updateFields.adminFeedback = adminFeedback;
    }

    const request = await RetrainingRequest.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    ).populate('requestedBy', 'name email');

    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Retraining request not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: request,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create a retraining request (User or Admin)
// @route   POST /api/retraining-requests
// @access  Private
const createRetrainingRequest = async (req, res, next) => {
  try {
    const { note } = req.body;
    if (!note || note.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Note must be at least 5 characters long explaining why retraining is requested.',
      });
    }

    const request = await RetrainingRequest.create({
      requestedBy: req.user.id || req.user._id,
      note: note.trim(),
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Retraining request registered in MongoDB successfully.',
      data: request,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserRole,
  getTrustedSources,
  addTrustedSource,
  updateTrustedSource,
  deleteTrustedSource,
  getWorkerStatus,
  getRetrainingRequests,
  updateRetrainingRequestStatus,
  createRetrainingRequest,
};
