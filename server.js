const fs = require('fs');
const path = require('path');
const express = require('express');

const PORT = process.env.PORT || 3002;
const NODE_ENV = process.env.NODE_ENV || 'development';
const DATA_FILE = path.join(__dirname, 'data', 'db.json');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Metrics & Monitoring State ---
const metrics = {
  requestsTotal: 0,
  errorsTotal: 0,
  startedAt: Date.now(),
};

function log(level, message, meta = {}) {
  console.log(JSON.stringify({ timestamp: new Date().toISOString(), level, message, ...meta }));
}

function readDb() {
  if (!fs.existsSync(DATA_FILE)) {
    return { items: [{ id: 1, name: 'Initial Production Record', createdAt: new Date().toISOString() }] };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeDb(data) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Request logging & metrics middleware
app.use((req, res, next) => {
  metrics.requestsTotal += 1;
  const start = Date.now();
  res.on('finish', () => {
    log('info', 'http_request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - start,
    });
  });
  next();
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    env: NODE_ENV,
    uptimeSeconds: Math.floor((Date.now() - metrics.startedAt) / 1000),
  });
});

app.get('/metrics', (_req, res) => {
  res.json({
    requestsTotal: metrics.requestsTotal,
    errorsTotal: metrics.errorsTotal,
    uptimeSeconds: Math.floor((Date.now() - metrics.startedAt) / 1000),
    memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
  });
});

app.get('/api/items', (_req, res) => {
  const db = readDb();
  res.json(db);
});

app.post('/api/items', (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      return res.status(400).json({ error: 'Item name is required' });
    }
    const db = readDb();
    const item = { id: Date.now(), name, createdAt: new Date().toISOString() };
    db.items.push(item);
    writeDb(db);
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

// Centralized Error Logging Middleware
app.use((err, req, res, _next) => {
  metrics.errorsTotal += 1;
  log('error', 'unhandled_error', { path: req.path, error: err.message });
  res.status(500).json({ error: 'Internal Server Error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    log('info', 'server_started', { port: PORT, env: NODE_ENV });
  });
}

module.exports = app;
