import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'require' ? { rejectUnauthorized: false } : undefined
});

const sql = `
CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  passhash TEXT NOT NULL,
  role TEXT DEFAULT 'admin'
);

CREATE TABLE IF NOT EXISTS schueler (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS termine (
  id SERIAL PRIMARY KEY,
  fahrzeug TEXT NOT NULL,
  standort TEXT NOT NULL,
  startzeit TIMESTAMP NOT NULL,
  dauer INTEGER NOT NULL,
  schueler_id INTEGER REFERENCES schueler(id),
  created_at TIMESTAMP DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_termine_startzeit ON termine(startzeit);
`;

try {
  await pool.query(sql);
  console.log('Migration ok');
  process.exit(0);
} catch (e) {
  console.error(e);
  process.exit(1);
}
