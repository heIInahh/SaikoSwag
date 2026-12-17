const { Pool } = require('pg');

// Week 14: keep connections open and read credentials from .env.
const pool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  database: process.env.PGDATABASE
});

module.exports = pool;
