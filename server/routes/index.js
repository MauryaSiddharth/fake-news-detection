const express = require('express');
const authRoutes = require('./authRoutes');
const analyzeRoutes = require('./analyzeRoutes');
const historyRoutes = require('./historyRoutes');
const reportRoutes = require('./reportRoutes');
const adminRoutes = require('./adminRoutes');
const { createRetrainingRequest } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/analyze', analyzeRoutes);
router.use('/history', historyRoutes);
router.use('/report', reportRoutes);
router.use('/admin', adminRoutes);

// User retraining request submission
router.post('/retraining-requests', protect, createRetrainingRequest);

module.exports = router;
