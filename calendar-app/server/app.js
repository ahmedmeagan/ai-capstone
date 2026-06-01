// Express app factory. Takes a store so tests can inject an in-memory one.
import express from 'express';
import { validateEvent, normalizeEvent } from './events.js';

export function createApp(store) {
  const app = express();
  app.use(express.json());

  app.get('/api/events', (req, res) => {
    res.json(store.all());
  });

  app.get('/api/events/:id', (req, res) => {
    const event = store.get(req.params.id);
    if (!event) return res.status(404).json({ error: 'event not found' });
    res.json(event);
  });

  app.post('/api/events', (req, res) => {
    const { errors } = validateEvent(req.body);
    if (errors.length) return res.status(400).json({ errors });
    const created = store.create(normalizeEvent(req.body));
    res.status(201).json(created);
  });

  app.put('/api/events/:id', (req, res) => {
    const { errors } = validateEvent(req.body);
    if (errors.length) return res.status(400).json({ errors });
    const updated = store.update(req.params.id, normalizeEvent(req.body));
    if (!updated) return res.status(404).json({ error: 'event not found' });
    res.json(updated);
  });

  app.delete('/api/events/:id', (req, res) => {
    const removed = store.remove(req.params.id);
    if (!removed) return res.status(404).json({ error: 'event not found' });
    res.status(204).end();
  });

  return app;
}
