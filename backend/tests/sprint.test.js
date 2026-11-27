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

describe('Scrum & Sprint Management Integration Tests', () => {
  let authCookies;

  beforeEach(async () => {
    await request(app).post('/api/v1/auth/register').send({
      name: 'Scrum Master',
      email: 'scrum@example.com',
      password: 'Password123!',
    });

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'scrum@example.com',
      password: 'Password123!',
    });

    authCookies = loginRes.headers['set-cookie'];
  });

  test('1. Create Sprint & Add User Stories with Story Points', async () => {
    // Create Sprint
    const sprintRes = await request(app)
      .post('/api/v1/sprints')
      .set('Cookie', authCookies)
      .send({
        name: 'Sprint 1 - Core Auth',
        goal: 'Deliver dual-token JWT auth',
        startDate: '2026-12-01',
        endDate: '2026-12-14',
      });

    expect(sprintRes.status).toBe(201);
    const sprintId = sprintRes.body.data.sprint._id;

    // Create User Story with 5 story points in Sprint 1
    const taskRes = await request(app)
      .post('/api/v1/tasks')
      .set('Cookie', authCookies)
      .send({
        title: 'Implement Refresh Token Rotation',
        issueType: 'Story',
        storyPoints: 5,
        sprint: sprintId,
      });

    expect(taskRes.status).toBe(201);
    expect(taskRes.body.data.task.storyPoints).toBe(5);
    expect(taskRes.body.data.task.scrumStatus).toBe('To Do');
  });

  test('2. Start Sprint and Move Story across Scrum Board columns', async () => {
    const sprintRes = await request(app)
      .post('/api/v1/sprints')
      .set('Cookie', authCookies)
      .send({
        name: 'Sprint 2 - Payment Gateway',
        startDate: '2026-12-15',
        endDate: '2026-12-28',
      });

    const sprintId = sprintRes.body.data.sprint._id;

    // Start Sprint
    const startRes = await request(app)
      .patch(`/api/v1/sprints/${sprintId}/start`)
      .set('Cookie', authCookies);

    expect(startRes.status).toBe(200);
    expect(startRes.body.data.sprint.status).toBe('Active');

    // Create Story in Backlog
    const storyRes = await request(app)
      .post('/api/v1/tasks')
      .set('Cookie', authCookies)
      .send({
        title: 'Stripe webhook listener',
        storyPoints: 8,
      });

    const taskId = storyRes.body.data.task._id;

    // Move story from Backlog to Sprint 2
    const moveRes = await request(app)
      .patch(`/api/v1/sprints/tasks/${taskId}/move`)
      .set('Cookie', authCookies)
      .send({ sprintId });

    expect(moveRes.status).toBe(200);
    expect(moveRes.body.data.task.sprint).toBe(sprintId);

    // Update story status on Scrum Board: To Do -> In Progress -> Done
    const statusRes = await request(app)
      .patch(`/api/v1/sprints/tasks/${taskId}/status`)
      .set('Cookie', authCookies)
      .send({ scrumStatus: 'Done' });

    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.task.scrumStatus).toBe('Done');
    expect(statusRes.body.data.task.status).toBe('Completed'); // Automatically synced
  });
});
