/**
 * User History & Authorization Tests
 */

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../server');
const Prediction = require('../models/Prediction');
const Article = require('../models/Article');
const VerificationLog = require('../models/VerificationLog');

describe('History Authorization & Endpoints', () => {
  const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_fake_news_detection_2024';

  const userToken = jwt.sign(
    { id: 'user_111', email: 'user@example.com', role: 'user' },
    secret,
    { expiresIn: '1h' }
  );

  const anotherUserToken = jwt.sign(
    { id: 'user_222', email: 'other@example.com', role: 'user' },
    secret,
    { expiresIn: '1h' }
  );

  const adminToken = jwt.sign(
    { id: 'admin_999', email: 'admin@example.com', role: 'admin' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/history/:id authorization', () => {
    it('should forbid regular user from viewing another user prediction', async () => {
      // Mock record belonging to user_111
      jest.spyOn(Prediction, 'findById').mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: 'pred_123',
          verdict: 'REAL',
          article: {
            _id: 'art_123',
            user: { _id: 'user_111', name: 'User 1' },
          },
        }),
      });

      // Requested by user_222
      const res = await request(app)
        .get('/api/history/pred_123')
        .set('Authorization', `Bearer ${anotherUserToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Access denied');
    });

    it('should allow admin to view any user prediction', async () => {
      jest.spyOn(Prediction, 'findById').mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: 'pred_123',
          verdict: 'REAL',
          article: {
            _id: 'art_123',
            user: { _id: 'user_111', name: 'User 1' },
          },
        }),
      });

      jest.spyOn(VerificationLog, 'findOne').mockResolvedValue(null);

      // Requested by admin_999
      const res = await request(app)
        .get('/api/history/pred_123')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.prediction._id).toBe('pred_123');
    });
  });

  describe('DELETE /api/history/:id authorization', () => {
    it('should forbid regular user from deleting another user record', async () => {
      jest.spyOn(Prediction, 'findById').mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: 'pred_123',
          article: {
            _id: 'art_123',
            user: 'user_111',
          },
        }),
      });

      const res = await request(app)
        .delete('/api/history/pred_123')
        .set('Authorization', `Bearer ${anotherUserToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    it('should allow owner to delete their own record', async () => {
      jest.spyOn(Prediction, 'findById').mockReturnValue({
        populate: jest.fn().mockResolvedValue({
          _id: 'pred_123',
          article: {
            _id: 'art_123',
            user: 'user_111',
          },
        }),
      });

      jest.spyOn(Prediction, 'findByIdAndDelete').mockResolvedValue({});
      jest.spyOn(VerificationLog, 'deleteMany').mockResolvedValue({});
      jest.spyOn(Article, 'findByIdAndDelete').mockResolvedValue({});

      const res = await request(app)
        .delete('/api/history/pred_123')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/history/stats', () => {
    it('should return aggregated stats for the logged-in user', async () => {
      jest.spyOn(Article, 'find').mockReturnValue({
        select: jest.fn().mockResolvedValue([{ _id: 'art_1' }, { _id: 'art_2' }]),
      });

      jest.spyOn(Prediction, 'countDocuments')
        .mockResolvedValueOnce(2)  // total
        .mockResolvedValueOnce(1)  // real
        .mockResolvedValueOnce(1)  // fake
        .mockResolvedValueOnce(0); // uncertain

      jest.spyOn(Prediction, 'find').mockReturnValue({
        populate: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnValue({
            limit: jest.fn().mockResolvedValue([]),
          }),
        }),
      });

      const res = await request(app)
        .get('/api/history/stats')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.total).toBe(2);
      expect(res.body.data.real).toBe(1);
      expect(res.body.data.fake).toBe(1);
      expect(res.body.data.uncertain).toBe(0);
    });
  });
});

