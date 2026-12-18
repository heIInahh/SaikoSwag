const { Pool } = require('pg');

// Render: use the connection string stored in its private environment settings.
// Local Windows setup: keep the existing .env and the PG* settings.
const config = process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL }
  : {
      host: process.env.PGHOST || 'localhost',
      port: Number(process.env.PGPORT) || 5432,
      user: process.env.PGUSER || 'postgres',
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE || 'saiko_swag'
    };

module.exports = new Pool({ ...config, connectionTimeoutMillis: 10000 });
