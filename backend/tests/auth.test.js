import request from 'supertest';
import app from '../src/app.js';
import { connectTestDB, closeTestDB, clearTestDB } from './setup.js';
import { User } from '../src/models/User.model.js';
import { RefreshToken } from '../src/models/RefreshToken.model.js';

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

describe('Authentication & Security Integration Tests', () => {
  const sampleUser = {
    name: 'Test Engineer',
    email: 'engineer@example.com',
    password: 'Password123!',
  };

  test('1. Successful registration', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(sampleUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(sampleUser.email);
    expect(res.body.data.user.password).toBeUndefined();
  });

  test('2. Duplicate email registration fails with 409 Conflict', async () => {
    await request(app).post('/api/v1/auth/register').send(sampleUser);
    const res = await request(app).post('/api/v1/auth/register').send(sampleUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('3. Successful login sets HTTP-only cookies', async () => {
    await request(app).post('/api/v1/auth/register').send(sampleUser);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: sampleUser.email, password: sampleUser.password });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.headers['set-cookie']).toBeDefined();
    
    // Validate cookies present
    const cookieHeader = res.headers['set-cookie'].join(';');
    expect(cookieHeader).toContain('accessToken');
    expect(cookieHeader).toContain('refreshToken');
    expect(cookieHeader).toContain('HttpOnly');
  });

  test('4. Incorrect password returns 401 Unauthorized', async () => {
    await request(app).post('/api/v1/auth/register').send(sampleUser);

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: sampleUser.email, password: 'WrongPassword123!' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('5. Protected routes reject requests without token with 401', async () => {
    const res = await request(app).get('/api/v1/users/me');
    expect(res.status).toBe(401);
  });

  test('6. Refresh token rotation & reuse detection (breach containment)', async () => {
    await request(app).post('/api/v1/auth/register').send(sampleUser);
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: sampleUser.email, password: sampleUser.password });

    const cookies = loginRes.headers['set-cookie'];
    const refreshCookie = cookies.find((c) => c.startsWith('refreshToken='));

    // Step 1: Legitimate refresh
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [refreshCookie]);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.success).toBe(true);

    // Step 2: Malicious or replay attempt using the OLD rotated refresh token
    const reuseAttemptRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [refreshCookie]);

    // Should detect reuse and return 403 Forbidden
    expect(reuseAttemptRes.status).toBe(403);
    expect(reuseAttemptRes.body.message).toContain('Refresh token reuse detected');
  });
});
