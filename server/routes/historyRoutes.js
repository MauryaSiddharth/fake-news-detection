const express = require('express');
const {
  getHistory,
  getHistoryById,
  deleteHistoryById,
  getUserStats,
} = require('../controllers/historyController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getHistory);
router.get('/stats', protect, getUserStats);
router.get('/:id', protect, getHistoryById);
router.delete('/:id', protect, deleteHistoryById);

module.exports = router;
