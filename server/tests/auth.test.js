/**
 * Auth & Input Validation Tests
 */

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../server');
const User = require('../models/User');

describe('Auth Endpoints & Validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register input validation', () => {
    it('should reject registration with empty fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toBe('Validation failed');
      expect(Array.isArray(res.body.errors)).toBe(true);
    });

    it('should reject invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'invalid-email-format',
          password: 'password123',
        });

      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'email')).toBe(true);
    });

    it('should reject password shorter than 6 characters', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'user@example.com',
          password: '123',
        });

      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
    });
  });

  describe('POST /api/auth/login input validation', () => {
    it('should reject login without password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@example.com' });

      expect(res.status).toBe(400);
      expect(res.body.errors.some((e) => e.field === 'password')).toBe(true);
    });
  });

  describe('GET /api/auth/me authorization middleware', () => {
    it('should reject requests without Authorization header', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('No authorization token');
    });

    it('should reject requests with malformed token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid_malformed_token');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Invalid or expired');
    });

    it('should accept valid JWT token', async () => {
      const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_fake_news_detection_2024';
      const fakeToken = jwt.sign(
        { id: '60d0fe4f5311236168a109ca', email: 'test@example.com', role: 'user' },
        secret,
        { expiresIn: '1h' }
      );

      // Mock User.findById to return user object
      jest.spyOn(User, 'findById').mockReturnValue({
        select: jest.fn().mockResolvedValue({
          _id: '60d0fe4f5311236168a109ca',
          name: 'Test User',
          email: 'test@example.com',
          role: 'user',
        }),
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${fakeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe('test@example.com');
    });
  });
});
