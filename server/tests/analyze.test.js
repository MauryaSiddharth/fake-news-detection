/**
 * Content Analysis & Worker Integration Tests
 */

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../server');
const Article = require('../models/Article');
const Prediction = require('../models/Prediction');
const VerificationLog = require('../models/VerificationLog');
const pythonWorkerManager = require('../services/pythonWorkerManager');

describe('Analysis Endpoints & Worker Fallback', () => {
  const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_fake_news_detection_2024';
  const testToken = jwt.sign(
    { id: '60d0fe4f5311236168a109ca', email: 'test@example.com', role: 'user' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return 200 with worker status', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.worker).toBeDefined();
    });
  });

  describe('Validation on analysis endpoints', () => {
    it('should reject text shorter than 10 characters', async () => {
      const res = await request(app)
        .post('/api/analyze/text')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ text: 'too short' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.some((e) => e.field === 'text')).toBe(true);
    });

    it('should reject invalid URL format', async () => {
      const res = await request(app)
        .post('/api/analyze/url')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ url: 'not-a-valid-url' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.errors.some((e) => e.field === 'url')).toBe(true);
    });
  });

  describe('Analysis pipeline with mock inference', () => {
    it('should process text and return verdict, confidence, and attention highlights', async () => {
      const mockArticle = {
        _id: '60d0fe4f5311236168a109cb',
        submittedText: 'According to Reuters, official statements verified the new policy today.',
        title: '',
        sourceUrl: null,
      };

      const mockPrediction = {
        _id: '60d0fe4f5311236168a109cc',
        verdict: 'REAL',
        label: 'REAL',
        confidenceScore: 0.95,
        fakeProbability: 0.05,
        attentionHighlights: [{ token: 'reuters', weight: 0.85 }],
        mockMode: true,
        createdAt: new Date(),
      };

      const mockVerificationLog = {
        _id: '60d0fe4f5311236168a109cd',
        status: 'UNAVAILABLE',
        sourceReferences: [{ domain: 'direct_input', credibilityScore: 50 }],
      };

      jest.spyOn(Article, 'create').mockResolvedValue(mockArticle);
      jest.spyOn(Prediction, 'create').mockResolvedValue(mockPrediction);
      jest.spyOn(VerificationLog, 'create').mockResolvedValue(mockVerificationLog);

      // Simulate python worker predict output
      jest.spyOn(pythonWorkerManager, 'predict').mockResolvedValue({
        fakeProbability: 0.05,
        label: 'REAL',
        confidenceScore: 0.95,
        attentionHighlights: [{ token: 'reuters', weight: 0.85 }],
        mockMode: true,
      });

      const res = await request(app)
        .post('/api/analyze/text')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ text: 'According to Reuters, official statements verified the new policy today.' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.verdict).toBe('REAL');
      expect(res.body.data.mockMode).toBe(true);
      expect(res.body.data.confidenceScore).toBeDefined();
      expect(Array.isArray(res.body.data.attentionHighlights)).toBe(true);
      expect(res.body.data.factCheckResult).toBeDefined();
    });

    it('should gracefully handle worker timeout and return fallback UNCERTAIN prediction', async () => {
      const mockArticle = {
        _id: '60d0fe4f5311236168a109cb',
        submittedText: 'Some unverified claim text submitted by user for testing fallback.',
      };

      const mockPrediction = {
        _id: '60d0fe4f5311236168a109cc',
        verdict: 'UNCERTAIN',
        label: 'UNCERTAIN',
        confidenceScore: 0.50,
        fakeProbability: 0.50,
        attentionHighlights: [],
        mockMode: true,
      };

      jest.spyOn(Article, 'create').mockResolvedValue(mockArticle);
      jest.spyOn(Prediction, 'create').mockResolvedValue(mockPrediction);
      jest.spyOn(VerificationLog, 'create').mockResolvedValue({ _id: '60d0fe4f5311236168a109cd' });

      // Worker throws an error
      jest.spyOn(pythonWorkerManager, 'predict').mockRejectedValue(new Error('Worker timed out'));

      const res = await request(app)
        .post('/api/analyze/text')
        .set('Authorization', `Bearer ${testToken}`)
        .send({ text: 'Some unverified claim text submitted by user for testing fallback.' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.mockMode).toBe(true);
    });
  });
});
