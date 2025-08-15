import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));
app.use(cors({ origin: process.env.FRONTEND_URL?.split(',') || true, credentials: true }));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'require' ? { rejectUnauthorized: false } : undefined
});

// Static files (optional): serve built client if deployed together
app.use(express.static('public'));

app.get('/healthz', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.status(200).send('ok'); }
  catch (e) { res.status(500).send('db'); }
});

// --- Auth (simple) ---
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'missing' });
  const { rows } = await pool.query('SELECT id, email, passhash, role FROM admins WHERE email=$1', [email]);
  const user = rows[0];
  if (!user) return res.status(401).json({ error: 'invalid' });
  const ok = await bcrypt.compare(password, user.passhash);
  if (!ok) return res.status(401).json({ error: 'invalid' });
  const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '8h' });
  res.json({ token });
});

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'noauth' });
  try { req.user = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret'); next(); }
  catch { return res.status(401).json({ error: 'badtoken' }); }
}

// --- Termine lesen ---
app.get('/api/termine', async (req, res) => {
  const { von, bis } = req.query;
  const { rows } = await pool.query(
    `SELECT id, fahrzeug, standort, startzeit, dauer, schueler_id IS NOT NULL AS belegt
     FROM termine
     WHERE ($1::timestamp IS NULL OR startzeit >= $1::timestamp)
       AND ($2::timestamp IS NULL OR startzeit < $2::timestamp)
     ORDER BY startzeit`,
    [von || null, bis || null]
  );
  res.json(rows);
});

// --- Buchen mit einfachen Regeln (Puffer, Standorte) ---
app.post('/api/buchen', requireAuth, async (req, res) => {
  const { fahrzeug, standort, startzeit, dauer, schueler_id } = req.body || {};
  if (!fahrzeug || !standort || !startzeit || !dauer) return res.status(400).json({ error: 'missing' });

  // Regel: Auto 45 min, andere >= 90
  if (fahrzeug.toLowerCase().startsWith('auto') && dauer !== 45) {
    return res.status(400).json({ error: 'auto_45_only' });
  }
  if (!fahrzeug.toLowerCase().startsWith('auto') && dauer < 90) {
    return res.status(400).json({ error: 'min_90_for_other' });
  }

  // Standortpuffer (15 min zwischen verschiedenen Standorten am selben Tag)
  // Fahrzeugwechselpuffer (30 min wenn Fahrzeugtyp wechselt)
  // -> Wir prüfen auf Kollision mit bestehenden Terminen inkl. berechneten Puffern
  const { rows: existing } = await pool.query(
    `SELECT id, fahrzeug, standort, startzeit, dauer FROM termine
     WHERE DATE(startzeit) = DATE($1::timestamp)`,
    [startzeit]
  );

  const start = new Date(startzeit);
  const end = new Date(start.getTime() + dauer * 60000);

  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && bStart < aEnd;
  }

  for (const t of existing) {
    const tStart = new Date(t.startzeit);
    const tEnd = new Date(tStart.getTime() + t.dauer * 60000);

    // Grundkollision
    if (overlaps(start, end, tStart, tEnd)) {
      return res.status(409).json({ error: 'overlap' });
    }

    // Standortpuffer
    const differentSite = (t.standort !== standort);
    if (differentSite) {
      const p15 = 15 * 60000;
      if (overlaps(new Date(start.getTime()-p15), new Date(end.getTime()+p15), tStart, tEnd)) {
        return res.status(409).json({ error: 'standort_puffer_15' });
      }
    }

    // Fahrzeugwechselpuffer
    const differentVeh = (String(t.fahrzeug) !== String(fahrzeug));
    if (differentVeh) {
      const p30 = 30 * 60000;
      if (overlaps(new Date(start.getTime()-p30), new Date(end.getTime()+p30), tStart, tEnd)) {
        return res.status(409).json({ error: 'fahrzeug_puffer_30' });
      }
    }
  }

  const { rows } = await pool.query(
    `INSERT INTO termine (fahrzeug, standort, startzeit, dauer, schueler_id)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING id`,
    [fahrzeug, standort, start.toISOString(), dauer, schueler_id || null]
  );
  res.json({ ok: true, id: rows[0].id });
});

// TODO: weitere Admin-Routen (Sperren, Suche etc.)

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`API up on :${port}`));
