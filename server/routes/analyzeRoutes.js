const express = require('express');
const { body } = require('express-validator');
const {
  analyzeText,
  analyzeHeadline,
  analyzeUrl,
} = require('../controllers/analyzeController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { analyzeLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// Analyze full text article
router.post(
  '/text',
  protect,
  analyzeLimiter,
  [
    body('text')
      .trim()
      .notEmpty()
      .withMessage('Article text is required')
      .isLength({ min: 10 })
      .withMessage('Text must be at least 10 characters long'),
  ],
  validate,
  analyzeText
);

// Analyze headline
router.post(
  '/headline',
  protect,
  analyzeLimiter,
  [
    body('headline')
      .trim()
      .notEmpty()
      .withMessage('Headline is required')
      .isLength({ min: 5 })
      .withMessage('Headline must be at least 5 characters long'),
  ],
  validate,
  analyzeHeadline
);

// Analyze URL
router.post(
  '/url',
  protect,
  analyzeLimiter,
  [
    body('url')
      .trim()
      .notEmpty()
      .withMessage('URL is required')
      .isURL()
      .withMessage('Please provide a valid web URL (e.g. https://example.com/article)'),
  ],
  validate,
  analyzeUrl
);

module.exports = router;
