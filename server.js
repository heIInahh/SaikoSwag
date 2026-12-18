require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const pool = require('./db');
const app = express();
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
app.post('/api/products', route(async (req, res) => {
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
app.delete('/api/products/:id', route(async (req, res) => {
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
app.get('/api/messages', route(async (req, res) => {
  const result = await pool.query('SELECT id,name,email,topic,message,created_at FROM requests ORDER BY created_at DESC,id DESC');
  res.json(result.rows);
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Маршрут не найден.' }));
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'deny' }));
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON.' });
  if (error.type === 'entity.too.large') return res.status(400).json({ error: 'Слишком большой запрос.' });
  console.error(error);
  res.status(500).json({ error: 'Ошибка сервера. Попробуй позже.' });
});

async function start() {
  try {
    await pool.query('SELECT 1');
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, '127.0.0.1', () => console.log('Saikō Swag: http://localhost:' + port));
  } catch (error) {
    console.error('Cannot connect to PostgreSQL:', error.message);
    await pool.end();
    process.exitCode = 1;
  }
}
if (require.main === module) start();
module.exports = app;
