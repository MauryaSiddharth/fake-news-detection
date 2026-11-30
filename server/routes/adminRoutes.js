const express = require('express');
const { body } = require('express-validator');
const {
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
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/role');
const { validate } = require('../middleware/validate');

const router = express.Router();

// Apply admin protection to all routes in this router
router.use(protect, requireAdmin);

// Dashboard statistics
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);

// Trusted sources CRUD
router.get('/sources', getTrustedSources);
router.post(
  '/sources',
  [
    body('domain').trim().notEmpty().withMessage('Domain is required'),
    body('name').trim().notEmpty().withMessage('Publisher name is required'),
    body('credibilityScore')
      .isFloat({ min: 0, max: 100 })
      .withMessage('Score must be between 0 and 100'),
  ],
  validate,
  addTrustedSource
);
router.put('/sources/:id', updateTrustedSource);
router.delete('/sources/:id', deleteTrustedSource);

// Python worker diagnostics & handshake
router.get('/worker/status', getWorkerStatus);

// Retraining requests
router.get('/retraining-requests', getRetrainingRequests);
router.patch('/retraining-requests/:id', updateRetrainingRequestStatus);

module.exports = router;
