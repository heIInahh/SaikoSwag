require('dotenv').config();
const express = require('express');
const path = require('path');
const pool = require('./db');
const app = express();

app.use(express.json({ limit: '16kb' }));

// Read catalogue cards from PostgreSQL, not from a JS array or JSON file.
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items WHERE available = TRUE ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Read one product by id. Visitor input is always a separate parameter.
app.get('/api/items/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ error: 'Invalid id' });
  }
  try {
    const result = await pool.query('SELECT * FROM items WHERE id = $1 AND available = TRUE', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Server-side validation repeats the browser checks (the browser is not trusted).
const topics = ['Размер и посадка', 'Заказ и доставка', 'Посещение шоурума', 'Другое'];
function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

app.post('/api/requests', async (req, res) => {
  const body = req.body || {};
  const name = clean(body.name);
  const email = clean(body.email);
  const topic = clean(body.topic);
  const message = clean(body.message);
  const errors = {};
  if (name.length < 2 || name.length > 100) errors.name = 'Имя: от 2 до 100 символов.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Введи корректный email.';
  if (!topics.includes(topic)) errors.topic = 'Выбери тему обращения.';
  if (message.length < 10 || message.length > 500) errors.message = 'Сообщение: от 10 до 500 символов.';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Invalid form', errors });

  try {
    const result = await pool.query(
      'INSERT INTO requests (name, email, topic, message) VALUES ($1, $2, $3, $4) RETURNING id, created_at',
      [name, email, topic, message]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Expose only public pages and assets. Do not serve the repository root,
// SQL files, .env, server.js, or private form submissions.
const publicFiles = ['index.html', 'catalog.html', 'contacts.html', 'about.html',
  'about.css', 'cart.css', 'catalog.css', 'common.css', 'contacts.css', 'design.css',
  'home.css', 'interactions.css', 'style.css', 'accessories.png', 'hero-cover.png', 'jacket.png', 'tshirt.png'];
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
publicFiles.forEach(file => {
  app.get('/' + file, (req, res) => res.sendFile(path.join(__dirname, file)));
});
app.use('/js', express.static(path.join(__dirname, 'js'), { dotfiles: 'deny' }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

async function start() {
  try {
    await pool.query('SELECT 1');
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, '127.0.0.1', () => console.log('SaikoSwag: http://localhost:' + port));
  } catch (err) {
    console.error('Cannot connect to PostgreSQL:', err.message);
    await pool.end();
    process.exitCode = 1;
  }
}
if (require.main === module) start();
module.exports = app;
