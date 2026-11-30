const express = require('express');
const { getReportPdf } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/:predictionId', protect, getReportPdf);

module.exports = router;
