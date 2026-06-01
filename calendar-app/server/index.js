// Server entry point: file-backed store + listen.
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createApp } from './app.js';
import { createFileStore } from './store.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;
const DATA_FILE = process.env.DATA_FILE || join(__dirname, 'events.data.json');

const store = createFileStore(DATA_FILE);
const app = createApp(store);

app.listen(PORT, () => {
  console.log(`Calendar API listening on http://localhost:${PORT}`);
});
