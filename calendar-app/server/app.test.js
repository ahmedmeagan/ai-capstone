/**
 * @jest-environment node
 */
import request from 'supertest';
import { createApp } from './app.js';
import { createMemoryStore } from './store.js';

function setup(initial = []) {
  return createApp(createMemoryStore(initial));
}

const sample = { title: 'Soccer game', date: '2026-06-20', category: 'sports' };

describe('GET /api/events', () => {
  test('returns an empty array when there are no events', async () => {
    const res = await request(setup()).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns existing events', async () => {
    const app = setup();
    await request(app).post('/api/events').send(sample);
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject(sample);
  });
});

describe('POST /api/events', () => {
  test('creates an event and assigns an id', async () => {
    const res = await request(setup()).post('/api/events').send(sample);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(sample);
    expect(typeof res.body.id).toBe('string');
    expect(res.body.id.length).toBeGreaterThan(0);
  });

  test('rejects an invalid event with 400 and error list', async () => {
    const res = await request(setup())
      .post('/api/events')
      .send({ title: '', date: 'nope', category: 'concert' });
    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBe(3);
  });
});

describe('GET /api/events/:id', () => {
  test('returns a single event', async () => {
    const app = setup();
    const created = (await request(app).post('/api/events').send(sample)).body;
    const res = await request(app).get(`/api/events/${created.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual(created);
  });

  test('404s for an unknown id', async () => {
    const res = await request(setup()).get('/api/events/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('PUT /api/events/:id', () => {
  test('updates an existing event', async () => {
    const app = setup();
    const created = (await request(app).post('/api/events').send(sample)).body;
    const res = await request(app)
      .put(`/api/events/${created.id}`)
      .send({ ...sample, title: 'Soccer FINAL', category: 'sports' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Soccer FINAL');
    expect(res.body.id).toBe(created.id);
  });

  test('404s when updating an unknown id', async () => {
    const res = await request(setup()).put('/api/events/nope').send(sample);
    expect(res.status).toBe(404);
  });

  test('400s when the update payload is invalid', async () => {
    const app = setup();
    const created = (await request(app).post('/api/events').send(sample)).body;
    const res = await request(app)
      .put(`/api/events/${created.id}`)
      .send({ title: '', date: 'bad', category: 'x' });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/events/:id', () => {
  test('deletes an existing event', async () => {
    const app = setup();
    const created = (await request(app).post('/api/events').send(sample)).body;
    const res = await request(app).delete(`/api/events/${created.id}`);
    expect(res.status).toBe(204);
    const after = await request(app).get('/api/events');
    expect(after.body).toEqual([]);
  });

  test('404s when deleting an unknown id', async () => {
    const res = await request(setup()).delete('/api/events/nope');
    expect(res.status).toBe(404);
  });
});
