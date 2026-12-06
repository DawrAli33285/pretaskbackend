const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../index');


const TEST_DB_URI = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/sudu_erp_test';

let token;
const auth = () => ({ Authorization: `Bearer ${token}` });

const validOrder = { productName: 'Steel Bracket', quantity: 250, dueDate: '2027-01-15' };

beforeAll(async () => {
    await mongoose.connect(TEST_DB_URI);
    await mongoose.connection.dropDatabase();


  const res = await request(app)
    .post('/api/auth/register')
    .send({ email: 'manager@sudu.ai', password: 'secret123' });
  token = res.body.token;
});

afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
  });


describe('Auth protection', () => {
  it('rejects requests without a token', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(401);
  });

  it('rejects an invalid token', async () => {
    const res = await request(app).get('/api/orders').set('Authorization', 'Bearer nope');
    expect(res.status).toBe(401);
  });

  it('logs in with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'manager@sudu.ai', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.passwordHash).toBeUndefined();
  });
});

describe('POST /api/orders', () => {
  it('creates an order with default status and a priority score', async () => {
    const res = await request(app).post('/api/orders').set(auth()).send(validOrder);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ productName: 'Steel Bracket', quantity: 250, status: 'Pending' });
    expect(typeof res.body.id).toBe('string');
    expect(typeof res.body.priorityScore).toBe('number');
  });

  it('rejects a non-positive quantity', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set(auth())
      .send({ ...validOrder, quantity: -5 });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('quantity');
  });

  it('rejects an invalid due date', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set(auth())
      .send({ ...validOrder, dueDate: '2027-02-31' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('dueDate');
  });

  it('rejects a missing product name', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set(auth())
      .send({ ...validOrder, productName: '  ' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/orders', () => {
  it('returns a paginated list', async () => {
    const res = await request(app).get('/api/orders?page=1&limit=10').set(auth());
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.meta).toMatchObject({ page: 1, limit: 10 });
    expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/orders?status=Completed').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });
});

describe('PATCH /api/orders/:id', () => {
  it('updates the status', async () => {
    const created = await request(app).post('/api/orders').set(auth()).send(validOrder);
    const res = await request(app)
      .patch(`/api/orders/${created.body.id}`)
      .set(auth())
      .send({ status: 'In Progress' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('In Progress');
  });

  it('rejects an invalid status', async () => {
    const res = await request(app)
      .patch('/api/orders/64b7f0f0f0f0f0f0f0f0f0f0')
      .set(auth())
      .send({ status: 'Shipped' });
    expect(res.status).toBe(400);
  });

  it('returns 404 for an unknown order', async () => {
    const res = await request(app)
      .patch('/api/orders/64b7f0f0f0f0f0f0f0f0f0f0')
      .set(auth())
      .send({ status: 'Completed' });
    expect(res.status).toBe(404);
  });
});

