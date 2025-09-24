const request = require('supertest');
const express = require('express');
const itemsRouter = require('./items');

const app = express();
app.use(express.json());
app.use('/api/items', itemsRouter);

// Happy path: GET /api/items
describe('GET /api/items', () => {
  it('returns all items', async () => {
    const res = await request(app).get('/api/items');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(typeof res.body.total).toBe('number');
  });

  it('supports search by q', async () => {
    const res = await request(app).get('/api/items?q=laptop');
    expect(res.statusCode).toBe(200);
    expect(res.body.items.some(i => i.name.toLowerCase().includes('laptop'))).toBe(true);
  });

  it('supports limit', async () => {
    const res = await request(app).get('/api/items?limit=2');
    expect(res.statusCode).toBe(200);
    expect(res.body.items.length).toBe(2);
  });
});

// Happy path and error case: GET /api/items/:id
describe('GET /api/items/:id', () => {
  it('returns 404 for missing item', async () => {
    const res = await request(app).get('/api/items/999999');
    expect(res.statusCode).toBe(404);
    // Should return error message, not empty object
    expect(res.body).toEqual({ error: 'Item not found' });
  });

  it('returns item by id', async () => {
    const res = await request(app).get('/api/items/1');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id', 1);
  });
});
