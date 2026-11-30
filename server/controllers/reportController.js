/**
 * Report Controller
 * Handles PDF verification report streaming for GET /api/report/:predictionId
 */

const Prediction = require('../models/Prediction');
const Article = require('../models/Article');
const VerificationLog = require('../models/VerificationLog');
const pdfReportService = require('../services/pdfReportService');

// @desc    Download PDF verification report
// @route   GET /api/report/:predictionId
// @access  Private
const getReportPdf = async (req, res, next) => {
  try {
    const { predictionId } = req.params;
    const userId = (req.user.id || req.user._id).toString();
    const isAdmin = req.user.role === 'admin';

    const prediction = await Prediction.findById(predictionId).populate({
      path: 'article',
      populate: { path: 'user', select: 'name email' },
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        error: 'Prediction record not found for PDF generation.',
      });
    }

    // Authorization check
    const articleOwnerId = prediction.article && prediction.article.user
      ? (prediction.article.user._id || prediction.article.user).toString()
      : null;

    if (!isAdmin && articleOwnerId !== userId) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You do not have permission to view this report.',
      });
    }

    // Get verification log
    const verification = await VerificationLog.findOne({
      article: prediction.article._id,
    });

    // Set PDF download headers
    const filename = `Verification_Report_${prediction._id}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Stream PDF directly to client response
    pdfReportService.generateReport(
      {
        article: prediction.article,
        prediction,
        verification: verification || {},
        user: req.user,
      },
      res
    );
  } catch (err) {
    next(err);
  }
};

module.exports = { getReportPdf };
