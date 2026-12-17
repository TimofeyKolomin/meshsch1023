const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

app.use(express.json({ limit: '25mb' }));
app.use(express.static(__dirname));

function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return null;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Ошибка чтения db.json:', err);
    return null;
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'Журнал МЭШ', version: '8.0.0', timestamp: new Date().toISOString() });
});

app.get('/api/state', (req, res) => {
  const db = readDb();
  res.json({ ok: true, state: db });
});

app.post('/api/state', (req, res) => {
  try {
    const state = req.body && req.body.state ? req.body.state : req.body;
    if (!state || typeof state !== 'object') {
      return res.status(400).json({ ok: false, error: 'Некорректное состояние базы данных' });
    }
    writeDb(state);
    res.json({ ok: true, savedAt: new Date().toISOString() });
  } catch (err) {
    console.error('Ошибка сохранения состояния:', err);
    res.status(500).json({ ok: false, error: 'Внутренняя ошибка сервера при сохранении' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Сервер Журнала МЭШ запущен: http://localhost:${PORT}`);
});
