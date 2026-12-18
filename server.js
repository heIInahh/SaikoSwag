require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const pool = require('./db');
const app = express();
app.disable('x-powered-by');

// Keep local mode unchanged. On Render, admin credentials are mandatory.
const publicMode = process.env.RENDER === 'true' ||
  process.env.PUBLIC_DEPLOY === 'true' || process.env.NODE_ENV === 'production';
const adminUser = process.env.ADMIN_USER || 'admin';
const adminPassword = process.env.ADMIN_PASSWORD || '';
const adminEnabled = adminPassword.length >= 12;
const digest = value => crypto.createHash('sha256').update(value, 'utf8').digest();
const secureEqual = (left, right) => crypto.timingSafeEqual(digest(left), digest(right));

function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (!publicMode && !adminPassword) return next();
  if (!adminEnabled) return res.status(503).json({ error: 'Админ-панель не настроена.' });
  const header = req.get('Authorization') || '';
  const match = /^Basic ([A-Za-z0-9+/=]+)$/i.exec(header);
  if (match) {
    const decoded = Buffer.from(match[1], 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    if (separator >= 0) {
      const userOK = secureEqual(decoded.slice(0, separator), adminUser);
      const passwordOK = secureEqual(decoded.slice(separator + 1), adminPassword);
      if (userOK && passwordOK) return next();
    }
  }
  res.set('WWW-Authenticate', 'Basic realm="Saiko Swag Admin", charset="UTF-8"');
  return res.status(401).json({ error: 'Требуется вход администратора.' });
}

app.use(express.json({ limit: '16kb' }));

const categories = ['Верхняя одежда', 'Футболки', 'Брюки', 'Аксессуары'];
const topics = ['Размер и посадка', 'Заказ и доставка', 'Посещение шоурума', 'Другое'];
const clean = value => typeof value === 'string' ? value.trim() : '';
const invalid = (res, errors) => res.status(400).json({ error: Object.values(errors)[0], errors });
const route = fn => async (req, res, next) => {
  try { await fn(req, res); } catch (error) { next(error); }
};

// 1. Read all available products from the database.
app.get('/api/products', route(async (req, res) => {
  const result = await pool.query('SELECT id, name, category, description, price, image FROM items WHERE available = TRUE ORDER BY id');
  res.json(result.rows);
}));

// 2. Validate and insert a product.
app.post('/api/products', requireAdmin, route(async (req, res) => {
  const body = req.body || {};
  const name = clean(body.name), category = clean(body.category);
  const description = clean(body.description), image = clean(body.image);
  const price = body.price;
  const errors = {};
  if (name.length < 2 || name.length > 100) errors.name = 'Название: от 2 до 100 символов.';
  if (!categories.includes(category)) errors.category = 'Выбери категорию.';
  if (!description || description.length > 500) errors.description = 'Описание: от 1 до 500 символов.';
  if (!Number.isInteger(price) || price <= 0 || price > 2147483647) errors.price = 'Цена должна быть положительным целым числом.';
  if (image.length > 500 || !/^(?:products\/)?[a-zA-Z0-9_-]+\.(?:png|jpg|jpeg|webp)$/i.test(image)) errors.image = 'Выбери локальное изображение.';
  else if (!fs.existsSync(path.join(__dirname, 'public', image))) errors.image = 'Изображение не найдено.';
  if (Object.keys(errors).length) return invalid(res, errors);
  const result = await pool.query(
    'INSERT INTO items (name, category, description, price, image) VALUES ($1,$2,$3,$4,$5) RETURNING id,name,category,description,price,image',
    [name, category, description, price, image]
  );
  res.status(201).json(result.rows[0]);
}));

// 3. Delete a product by its id.
app.delete('/api/products/:id', requireAdmin, route(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return res.status(404).json({ error: 'Товар не найден.' });
  const result = await pool.query('DELETE FROM items WHERE id = $1 RETURNING id', [id]);
  if (!result.rowCount) return res.status(404).json({ error: 'Товар не найден.' });
  res.status(204).end();
}));

// 4. Validate and save a visitor message.
app.post('/api/messages', route(async (req, res) => {
  const body = req.body || {};
  const name = clean(body.name), email = clean(body.email);
  const topic = clean(body.topic), message = clean(body.message);
  const errors = {};
  if (name.length < 2 || name.length > 100) errors.name = 'Имя: от 2 до 100 символов.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Введи корректный email.';
  if (!topics.includes(topic)) errors.topic = 'Выбери тему обращения.';
  if (message.length < 10 || message.length > 500) errors.message = 'Сообщение: от 10 до 500 символов.';
  if (Object.keys(errors).length) return invalid(res, errors);
  const result = await pool.query(
    'INSERT INTO requests (name,email,topic,message) VALUES ($1,$2,$3,$4) RETURNING id,created_at',
    [name,email,topic,message]
  );
  res.status(201).json(result.rows[0]);
}));

// 5. Read visitor messages for the local admin page.
app.get('/api/messages', requireAdmin, route(async (req, res) => {
  const result = await pool.query('SELECT id,name,email,topic,message,created_at FROM requests ORDER BY created_at DESC,id DESC');
  res.json(result.rows);
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Маршрут не найден.' }));
// Protect admin HTML before static serving, including encoded path variants.
app.use((req, res, next) => {
  let pathname;
  try {
    pathname = path.posix.normalize(decodeURIComponent(req.path).split('\\').join('/'))
      .replace(/\/$/, '').toLowerCase();
  } catch {
    return res.status(400).json({ error: 'Некорректный путь.' });
  }
  if (pathname === '/admin.html') return requireAdmin(req, res, next);
  next();
});
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'deny' }));
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON.' });
  if (error.type === 'entity.too.large') return res.status(400).json({ error: 'Слишком большой запрос.' });
  console.error(error);
  res.status(500).json({ error: 'Ошибка сервера. Попробуй позже.' });
});

async function start() {
  try {
    if ((publicMode || adminPassword) && !adminEnabled) {
      throw new Error('Set ADMIN_PASSWORD to a strong password of at least 12 characters.');
    }
    if (publicMode && !process.env.DATABASE_URL) {
      throw new Error('Set DATABASE_URL to the Internal Database URL from Render.');
    }
    await pool.query('SELECT 1');
    const port = Number(process.env.PORT) || 3000;
    const host = publicMode ? '0.0.0.0' : '127.0.0.1';
    app.listen(port, host, () => console.log('Saikō Swag listening on port ' + port));
  } catch (error) {
    console.error('Cannot connect to PostgreSQL:', error.message);
    await pool.end();
    process.exitCode = 1;
  }
}
if (require.main === module) start();
module.exports = app;
