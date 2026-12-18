import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { sign, verify } from 'hono/jwt';

type Env = { DB: D1Database; JWT_SECRET: string };
type Vars = { userId: string };

const app = new Hono<{ Bindings: Env; Variables: Vars }>();
const TOKEN_DAYS = 90;
const PBKDF2_ITERATIONS = 100_000; // maximum accepté par le runtime Workers

app.use('*', cors());

const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)));

async function hashPassword(password: string, saltB64: string) {
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS }, key, 256);
  return b64(bits);
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

async function issueToken(userId: string, secret: string) {
  const now = Math.floor(Date.now() / 1000);
  return sign({ sub: userId, iat: now, exp: now + TOKEN_DAYS * 86400 }, secret, 'HS256');
}

function readCredentials(body: unknown) {
  const { email, password } = (body ?? {}) as { email?: unknown; password?: unknown };
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Adresse e-mail invalide.' };
  if (typeof password !== 'string' || password.length < 8) return { error: 'Le mot de passe doit contenir au moins 8 caractères.' };
  return { email: email.trim().toLowerCase(), password };
}

app.get('/', (c) => c.json({ ok: true }));

app.post('/auth/register', async (c) => {
  const cred = readCredentials(await c.req.json().catch(() => null));
  if ('error' in cred) return c.json({ error: cred.error }, 400);
  const exists = await c.env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(cred.email).first();
  if (exists) return c.json({ error: 'Un compte existe déjà avec cette adresse.' }, 409);
  const id = crypto.randomUUID();
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPassword(cred.password, salt);
  await c.env.DB.prepare('INSERT INTO users (id, email, password_hash, salt, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(id, cred.email, hash, salt, Date.now()).run();
  return c.json({ token: await issueToken(id, c.env.JWT_SECRET) });
});

app.post('/auth/login', async (c) => {
  const cred = readCredentials(await c.req.json().catch(() => null));
  if ('error' in cred) return c.json({ error: 'Identifiants incorrects.' }, 401);
  const user = await c.env.DB.prepare('SELECT id, password_hash, salt FROM users WHERE email = ?')
    .bind(cred.email).first<{ id: string; password_hash: string; salt: string }>();
  if (!user || !timingSafeEqual(await hashPassword(cred.password, user.salt), user.password_hash)) {
    return c.json({ error: 'Identifiants incorrects.' }, 401);
  }
  return c.json({ token: await issueToken(user.id, c.env.JWT_SECRET) });
});

// Authentification des routes de synchronisation.
app.use('/sync', async (c, next) => {
  const header = c.req.header('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    const payload = await verify(token, c.env.JWT_SECRET, 'HS256');
    c.set('userId', String(payload.sub));
  } catch {
    return c.json({ error: 'Session expirée, reconnecte-toi.' }, 401);
  }
  await next();
});

type InRecord = { id: string; kind: string; data: unknown; deleted: boolean; updatedAt: number };
const KINDS = new Set(['profile', 'step', 'journal', 'application']);
const MAX_BATCH = 500;

/** Envoie les modifications locales ; la plus récente (updatedAt) l’emporte. */
app.post('/sync', async (c) => {
  const userId = c.get('userId');
  const body = (await c.req.json().catch(() => null)) as { records?: InRecord[] } | null;
  const records = (body?.records ?? []).filter(
    (r) => r && typeof r.id === 'string' && r.id.length <= 100 && KINDS.has(r.kind) && Number.isFinite(r.updatedAt),
  );
  if (records.length > MAX_BATCH) return c.json({ error: `Maximum ${MAX_BATCH} enregistrements par envoi.` }, 413);
  if (!records.length) return c.json({ cursor: 0 });

  // Réserve atomiquement une plage de numéros de séquence pour cet utilisateur.
  const row = await c.env.DB.prepare('UPDATE users SET seq = seq + ? WHERE id = ? RETURNING seq')
    .bind(records.length, userId).first<{ seq: number }>();
  if (!row) return c.json({ error: 'Utilisateur inconnu.' }, 401);
  let seq = row.seq - records.length;

  const stmt = c.env.DB.prepare(
    `INSERT INTO records (user_id, id, kind, data, deleted, updated_at, seq) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (user_id, id) DO UPDATE SET kind = excluded.kind, data = excluded.data, deleted = excluded.deleted,
       updated_at = excluded.updated_at, seq = excluded.seq
     WHERE excluded.updated_at >= records.updated_at`,
  );
  await c.env.DB.batch(
    records.map((r) => stmt.bind(userId, r.id, r.kind, r.deleted ? null : JSON.stringify(r.data), r.deleted ? 1 : 0, r.updatedAt, ++seq)),
  );
  return c.json({ cursor: seq });
});

/** Renvoie tout ce qui a changé depuis le curseur donné. */
app.get('/sync', async (c) => {
  const userId = c.get('userId');
  const since = Number(c.req.query('since') ?? 0) || 0;
  const { results } = await c.env.DB.prepare(
    'SELECT id, kind, data, deleted, updated_at, seq FROM records WHERE user_id = ? AND seq > ? ORDER BY seq',
  ).bind(userId, since).all<{ id: string; kind: string; data: string | null; deleted: number; updated_at: number; seq: number }>();
  const cursor = results.length ? results[results.length - 1].seq : since;
  return c.json({
    cursor,
    records: results.map((r) => ({
      id: r.id, kind: r.kind, data: r.data ? JSON.parse(r.data) : null, deleted: !!r.deleted, updatedAt: r.updated_at,
    })),
  });
});

export default app;
