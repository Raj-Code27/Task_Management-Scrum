import request from 'supertest';
import app from '../src/app.js';
import { connectTestDB, closeTestDB, clearTestDB } from './setup.js';

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

describe('Task CRUD, Filtering, Ownership & Aggregation Tests', () => {
  let user1Cookies, user2Cookies;

  beforeEach(async () => {
    // Register & Login User 1
    await request(app).post('/api/v1/auth/register').send({
      name: 'Alice User',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    const login1 = await request(app).post('/api/v1/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123!',
    });
    user1Cookies = login1.headers['set-cookie'];

    // Register & Login User 2
    await request(app).post('/api/v1/auth/register').send({
      name: 'Bob User',
      email: 'bob@example.com',
      password: 'Password123!',
    });
    const login2 = await request(app).post('/api/v1/auth/login').send({
      email: 'bob@example.com',
      password: 'Password123!',
    });
    user2Cookies = login2.headers['set-cookie'];
  });

  test('1. Create and retrieve user tasks', async () => {
    const createRes = await request(app)
      .post('/api/v1/tasks')
      .set('Cookie', user1Cookies)
      .send({
        title: 'Backend architecture document',
        description: 'Complete Phase 1-8 backend specifications',
        priority: 'High',
        status: 'In Progress',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.task.title).toBe('Backend architecture document');

    const getRes = await request(app)
      .get('/api/v1/tasks')
      .set('Cookie', user1Cookies);

    expect(getRes.status).toBe(200);
    expect(getRes.body.data.length).toBe(1);
    expect(getRes.body.meta.total).toBe(1);
  });

  test('2. Strict isolation: Bob cannot view or update Alice’s tasks', async () => {
    // Alice creates a task
    const createRes = await request(app)
      .post('/api/v1/tasks')
      .set('Cookie', user1Cookies)
      .send({
        title: 'Alice secret roadmap',
        priority: 'Medium',
      });

    const aliceTaskId = createRes.body.data.task._id;

    // Bob tries to fetch Alice's task
    const bobGetRes = await request(app)
      .get(`/api/v1/tasks/${aliceTaskId}`)
      .set('Cookie', user2Cookies);

    // Must return 404 Not Found (to prevent id enumeration & unauthorized access)
    expect(bobGetRes.status).toBe(404);

    // Bob tries to modify Alice's task
    const bobUpdateRes = await request(app)
      .patch(`/api/v1/tasks/${aliceTaskId}`)
      .set('Cookie', user2Cookies)
      .send({ title: 'Hacked task title' });

    expect(bobUpdateRes.status).toBe(404);
  });

  test('3. Complete & Reopen task', async () => {
    const createRes = await request(app)
      .post('/api/v1/tasks')
      .set('Cookie', user1Cookies)
      .send({ title: 'Deploy on Render' });

    const taskId = createRes.body.data.task._id;

    // Complete
    const completeRes = await request(app)
      .patch(`/api/v1/tasks/${taskId}/complete`)
      .set('Cookie', user1Cookies);

    expect(completeRes.status).toBe(200);
    expect(completeRes.body.data.task.status).toBe('Completed');

    // Reopen
    const reopenRes = await request(app)
      .patch(`/api/v1/tasks/${taskId}/reopen`)
      .set('Cookie', user1Cookies);

    expect(reopenRes.status).toBe(200);
    expect(reopenRes.body.data.task.status).toBe('Pending');
  });

  test('4. Dashboard statistics aggregation pipeline', async () => {
    // Create 3 tasks with various statuses
    await request(app).post('/api/v1/tasks').set('Cookie', user1Cookies).send({
      title: 'Task 1',
      status: 'Completed',
    });
    await request(app).post('/api/v1/tasks').set('Cookie', user1Cookies).send({
      title: 'Task 2',
      status: 'Pending',
    });
    await request(app).post('/api/v1/tasks').set('Cookie', user1Cookies).send({
      title: 'Task 3',
      status: 'In Progress',
    });

    const statsRes = await request(app)
      .get('/api/v1/tasks/stats')
      .set('Cookie', user1Cookies);

    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.stats.totalTasks).toBe(3);
    expect(statsRes.body.data.stats.completedTasks).toBe(1);
    expect(statsRes.body.data.stats.pendingTasks).toBe(2);
    expect(statsRes.body.data.stats.completionPercentage).toBe(33);
  });

  test('5. Invalid ObjectId format returns 400 Bad Request', async () => {
    const res = await request(app)
      .get('/api/v1/tasks/invalid-object-id')
      .set('Cookie', user1Cookies);

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Validation failed');
  });
});
