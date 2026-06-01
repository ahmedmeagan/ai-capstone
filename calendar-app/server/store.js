// Swappable event store. Both stores share the same interface:
//   all()           -> Event[]
//   get(id)         -> Event | undefined
//   create(event)   -> Event (with assigned id)
//   update(id, p)   -> Event | null
//   remove(id)      -> boolean
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

function makeBaseStore(initial, persist) {
  let events = Array.isArray(initial) ? [...initial] : [];

  return {
    all() {
      return [...events];
    },
    get(id) {
      return events.find((e) => e.id === id);
    },
    create(event) {
      const created = { id: randomUUID(), ...event };
      events.push(created);
      persist(events);
      return created;
    },
    update(id, patch) {
      const idx = events.findIndex((e) => e.id === id);
      if (idx === -1) return null;
      const updated = { ...events[idx], ...patch, id };
      events[idx] = updated;
      persist(events);
      return updated;
    },
    remove(id) {
      const idx = events.findIndex((e) => e.id === id);
      if (idx === -1) return false;
      events.splice(idx, 1);
      persist(events);
      return true;
    },
  };
}

// In-memory store — used by tests. No disk I/O.
export function createMemoryStore(initial = []) {
  return makeBaseStore(initial, () => {});
}

// File-backed store — used by the running server. Persists to a JSON file.
export function createFileStore(filePath) {
  let initial = [];
  if (existsSync(filePath)) {
    try {
      initial = JSON.parse(readFileSync(filePath, 'utf8'));
    } catch {
      initial = [];
    }
  }
  const persist = (events) =>
    writeFileSync(filePath, JSON.stringify(events, null, 2));
  return makeBaseStore(initial, persist);
}
