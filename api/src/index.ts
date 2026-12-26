import { PRIVACY_HTML } from './privacy';
import { renderShare } from './share';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { sign, verify } from 'hono/jwt';

type Env = { DB: D1Database; JWT_SECRET: string; ADMIN_TOKEN?: string; ASSETS?: Fetcher };
type Vars = { userId: string };

const app = new Hono<{ Bindings: Env; Variables: Vars }>();
const TOKEN_DAYS = 90;
const PBKDF2_ITERATIONS = 100_000; // maximum accepté par le runtime Workers

app.use('*', cors({ origin: '*', exposeHeaders: ['X-Refresh-Token'] }));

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

async function issueToken(userId: string, version: number, secret: string) {
  const now = Math.floor(Date.now() / 1000);
  return sign({ sub: userId, ver: version, iat: now, exp: now + TOKEN_DAYS * 86400 }, secret, 'HS256');
}

/** Code de récupération lisible (80 bits), affiché une seule fois à l’utilisateur. */
function newRecoveryCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const chars = [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
  return chars.match(/.{4}/g)!.join('-');
}
const normalizeCode = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/.{1,4}/g)?.join('-') ?? '';

async function makeRecovery() {
  const code = newRecoveryCode();
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  return { code, salt, hash: await hashPassword(code, salt) };
}

type UserRow = { id: string; password_hash: string; salt: string; recovery_hash: string | null; recovery_salt: string | null; token_version: number };
const findUser = (db: D1Database, email: string) =>
  db.prepare('SELECT id, password_hash, salt, recovery_hash, recovery_salt, token_version FROM users WHERE email = ?').bind(email).first<UserRow>();

async function checkPassword(user: UserRow | null, password: string) {
  return !!user && timingSafeEqual(await hashPassword(password, user.salt), user.password_hash);
}

function readCredentials(body: unknown) {
  const { email: raw, password } = (body ?? {}) as { email?: unknown; password?: unknown };
  // Les claviers mobiles ajoutent souvent une espace après l’adresse : on nettoie avant de valider.
  const email = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Adresse e-mail invalide.' };
  if (typeof password !== 'string' || password.length < 8) return { error: 'Le mot de passe doit contenir au moins 8 caractères.' };
  // Plafond : un mot de passe démesuré coûterait cher à hacher (déni de service).
  if (password.length > 256) return { error: 'Le mot de passe ne doit pas dépasser 256 caractères.' };
  return { email, password };
}

app.get('/', (c) => c.json({ ok: true }));

// Version web installable (iPhone via Safari) : fichiers statiques sous /app, repli sur index.html.
app.get('/app', (c) => c.redirect('/app/', 301));
app.get('/app/*', async (c) => {
  if (!c.env.ASSETS) return c.notFound();
  const res = await c.env.ASSETS.fetch(c.req.raw);
  if (res.status !== 404) return res;
  return c.env.ASSETS.fetch(new Request(new URL('/app/', c.req.url)));
});

app.post('/auth/register', async (c) => {
  const cred = readCredentials(await c.req.json().catch(() => null));
  if ('error' in cred) return c.json({ error: cred.error }, 400);
  const exists = await c.env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(cred.email).first();
  if (exists) return c.json({ error: 'Un compte existe déjà avec cette adresse.' }, 409);
  const id = crypto.randomUUID();
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await hashPassword(cred.password, salt);
  const rec = await makeRecovery();
  try {
    await c.env.DB.prepare('INSERT INTO users (id, email, password_hash, salt, recovery_hash, recovery_salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id, cred.email, hash, salt, rec.hash, rec.salt, Date.now()).run();
  } catch {
    // Deux inscriptions simultanées avec la même adresse : la contrainte d’unicité tranche.
    return c.json({ error: 'Un compte existe déjà avec cette adresse.' }, 409);
  }
  return c.json({ token: await issueToken(id, 0, c.env.JWT_SECRET), recoveryCode: rec.code });
});

// Au plus 10 échecs par adresse et 100 par IP (campus derrière une même adresse) sur 15 minutes ; un succès remet le compteur de l’adresse à zéro.
const WINDOW_MS = 15 * 60 * 1000;
const LIMITS = { email: 10, ip: 100 };
const attemptKeys = (c: any, email: string) => [`email:${email}`, `ip:${c.req.header('CF-Connecting-IP') ?? 'local'}`];
async function isBlocked(db: D1Database, keys: string[]) {
  const now = Date.now();
  const rows = await db.prepare(`SELECT key, count FROM auth_attempts WHERE key IN (?, ?) AND reset_at > ?`).bind(keys[0], keys[1], now).all<{ key: string; count: number }>();
  return rows.results.some((r) => r.count >= (r.key.startsWith('ip:') ? LIMITS.ip : LIMITS.email));
}
async function recordFailure(db: D1Database, keys: string[]) {
  const now = Date.now();
  const stmt = db.prepare(
    `INSERT INTO auth_attempts (key, count, reset_at) VALUES (?, 1, ?)
     ON CONFLICT (key) DO UPDATE SET count = CASE WHEN reset_at <= ? THEN 1 ELSE count + 1 END,
       reset_at = CASE WHEN reset_at <= ? THEN excluded.reset_at ELSE reset_at END`,
  );
  await db.batch(keys.map((k) => stmt.bind(k, now + WINDOW_MS, now, now)));
}
const TOO_MANY = 'Trop de tentatives. Réessaie dans 15 minutes.';

app.post('/auth/login', async (c) => {
  const cred = readCredentials(await c.req.json().catch(() => null));
  if ('error' in cred) return c.json({ error: 'Identifiants incorrects.' }, 401);
  const keys = attemptKeys(c, cred.email);
  if (await isBlocked(c.env.DB, keys)) return c.json({ error: TOO_MANY }, 429);
  const user = await findUser(c.env.DB, cred.email);
  if (!user || !(await checkPassword(user, cred.password))) {
    await recordFailure(c.env.DB, keys);
    return c.json({ error: 'Identifiants incorrects.' }, 401);
  }
  await c.env.DB.prepare('DELETE FROM auth_attempts WHERE key = ?').bind(keys[0]).run();
  return c.json({ token: await issueToken(user.id, user.token_version, c.env.JWT_SECRET) });
});

/** Mot de passe oublié : le code de récupération permet de choisir un nouveau mot de passe (usage unique). */
app.post('/auth/reset', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { email?: string; recoveryCode?: string; newPassword?: string } | null;
  const cred = readCredentials({ email: body?.email, password: body?.newPassword });
  if ('error' in cred) return c.json({ error: cred.error }, 400);
  const keys = attemptKeys(c, `reset:${cred.email}`);
  if (await isBlocked(c.env.DB, keys)) return c.json({ error: TOO_MANY }, 429);
  const user = await findUser(c.env.DB, cred.email);
  const code = normalizeCode(String(body?.recoveryCode ?? ''));
  const ok = user?.recovery_hash && user.recovery_salt && timingSafeEqual(await hashPassword(code, user.recovery_salt), user.recovery_hash);
  if (!user || !ok) {
    await recordFailure(c.env.DB, keys);
    return c.json({ error: 'Adresse ou code de récupération incorrect.' }, 401);
  }
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const rec = await makeRecovery();
  const version = user.token_version + 1;
  await c.env.DB.prepare('UPDATE users SET password_hash = ?, salt = ?, recovery_hash = ?, recovery_salt = ?, token_version = ? WHERE id = ?')
    .bind(await hashPassword(cred.password, salt), salt, rec.hash, rec.salt, version, user.id).run();
  return c.json({ token: await issueToken(user.id, version, c.env.JWT_SECRET), recoveryCode: rec.code });
});

app.get('/privacy', (c) => c.html(PRIVACY_HTML));

/** Répertoire des bourses (public). Vide tant qu’il n’a pas été publié : l’app garde alors sa copie intégrée. */
app.get('/funding', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT data, updated_at FROM funding ORDER BY position').all<{ data: string; updated_at: number }>();
  const updatedAt = results.reduce((m, r) => Math.max(m, r.updated_at), 0);
  return c.json({ updatedAt, items: results.map((r) => JSON.parse(r.data)) });
});

/** Remplace tout le répertoire. Protégé par le secret ADMIN_TOKEN. */
app.put('/admin/funding', async (c) => {
  const token = (c.req.header('Authorization') ?? '').replace(/^Bearer /, '');
  if (!c.env.ADMIN_TOKEN || !timingSafeEqual(token, c.env.ADMIN_TOKEN)) return c.json({ error: 'Non autorisé.' }, 401);
  const items = (await c.req.json().catch(() => null)) as Array<{ id?: unknown }> | null;
  if (!Array.isArray(items) || items.some((i) => typeof i?.id !== 'string')) return c.json({ error: 'Attendu : tableau d’objets avec un champ id.' }, 400);
  const now = Date.now();
  const ins = c.env.DB.prepare('INSERT INTO funding (id, data, position, updated_at) VALUES (?, ?, ?, ?)');
  await c.env.DB.batch([c.env.DB.prepare('DELETE FROM funding'), ...items.map((i, n) => ins.bind(i.id as string, JSON.stringify(i), n, now))]);
  return c.json({ count: items.length, updatedAt: now });
});

// Authentification des routes privées ; un changement de mot de passe invalide les anciennes sessions.
const requireAuth = async (c: any, next: () => Promise<void>) => {
  const header = c.req.header('Authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  try {
    const payload = await verify(token, c.env.JWT_SECRET, 'HS256');
    const row = await c.env.DB.prepare('SELECT token_version FROM users WHERE id = ?').bind(String(payload.sub)).first();
    if (!row || row.token_version !== Number(payload.ver ?? 0)) throw new Error('révoqué');
    c.set('userId', String(payload.sub));
    // Session glissante : un jeton de plus de 7 jours est renouvelé, pour ne jamais déconnecter un utilisateur actif.
    if (Number(payload.iat ?? 0) < Date.now() / 1000 - 7 * 86400) {
      c.header('X-Refresh-Token', await issueToken(String(payload.sub), Number(payload.ver ?? 0), c.env.JWT_SECRET));
    }
  } catch {
    return c.json({ error: 'Session expirée, reconnecte-toi.' }, 401);
  }
  await next();
};
app.use('/sync', requireAuth);
app.use('/account', requireAuth);
app.use('/account/*', requireAuth);

async function currentUser(c: { env: Env; get: (k: 'userId') => string }) {
  return c.env.DB.prepare('SELECT id, password_hash, salt, recovery_hash, recovery_salt, token_version FROM users WHERE id = ?')
    .bind(c.get('userId')).first<UserRow>();
}

/** Changer de mot de passe (connecté). */
app.post('/account/password', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { currentPassword?: string; newPassword?: string } | null;
  if (typeof body?.newPassword !== 'string' || body.newPassword.length < 8) return c.json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' }, 400);
  const user = await currentUser(c);
  if (!(await checkPassword(user, String(body.currentPassword ?? '')))) return c.json({ error: 'Mot de passe actuel incorrect.' }, 401);
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const version = user!.token_version + 1;
  await c.env.DB.prepare('UPDATE users SET password_hash = ?, salt = ?, token_version = ? WHERE id = ?')
    .bind(await hashPassword(body.newPassword, salt), salt, version, user!.id).run();
  return c.json({ token: await issueToken(user!.id, version, c.env.JWT_SECRET) });
});

/** Générer un nouveau code de récupération (l’ancien devient invalide). */
app.post('/account/recovery', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { password?: string } | null;
  const user = await currentUser(c);
  if (!(await checkPassword(user, String(body?.password ?? '')))) return c.json({ error: 'Mot de passe incorrect.' }, 401);
  const rec = await makeRecovery();
  await c.env.DB.prepare('UPDATE users SET recovery_hash = ?, recovery_salt = ? WHERE id = ?').bind(rec.hash, rec.salt, user!.id).run();
  return c.json({ recoveryCode: rec.code });
});

/** Supprimer définitivement le compte et toutes ses données. */
app.delete('/account', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { password?: string } | null;
  const user = await currentUser(c);
  if (!(await checkPassword(user, String(body?.password ?? '')))) return c.json({ error: 'Mot de passe incorrect.' }, 401);
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM records WHERE user_id = ?').bind(user!.id),
    c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user!.id),
  ]);
  return c.json({ deleted: true });
});

async function sha256(text: string) {
  return b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}

/** Crée (ou remplace) le lien de partage en lecture seule ; l’ancien lien cesse de fonctionner. */
app.post('/account/share', async (c) => {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, '0')).join('');
  await c.env.DB.prepare('UPDATE users SET share_hash = ? WHERE id = ?').bind(await sha256(token), c.get('userId')).run();
  return c.json({ path: `/s/${token}` });
});

app.delete('/account/share', async (c) => {
  await c.env.DB.prepare('UPDATE users SET share_hash = NULL WHERE id = ?').bind(c.get('userId')).run();
  return c.json({ revoked: true });
});

app.get('/s/:token', async (c) => {
  const token = c.req.param('token');
  c.header('Cache-Control', 'no-store');
  c.header('X-Robots-Tag', 'noindex');
  if (!/^[0-9a-f]{36}$/.test(token)) return c.text('Lien invalide.', 404);
  const user = await c.env.DB.prepare('SELECT id FROM users WHERE share_hash = ?').bind(await sha256(token)).first<{ id: string }>();
  if (!user) return c.text('Ce lien de partage n’existe pas ou a été désactivé.', 404);
  const { results } = await c.env.DB.prepare(
    "SELECT kind, data FROM records WHERE user_id = ? AND deleted = 0 AND kind IN ('profile','step','chapter','publication')",
  ).bind(user.id).all<{ kind: string; data: string }>();
  return c.html(renderShare(results));
});

type InRecord = { id: string; kind: string; data: unknown; deleted: boolean; updatedAt: number };
const KINDS = new Set(['profile', 'step', 'journal', 'application', 'meeting', 'chapter', 'publication', 'contact', 'expense', 'mood']);
const MAX_BATCH = 500;
const MAX_RECORD_BYTES = 512 * 1024;
const PULL_PAGE = 500;

/** Envoie les modifications locales ; la plus récente (updatedAt) l’emporte. */
app.post('/sync', async (c) => {
  const userId = c.get('userId');
  const body = (await c.req.json().catch(() => null)) as { records?: InRecord[] } | null;
  const records = (body?.records ?? []).filter(
    (r) => r && typeof r.id === 'string' && r.id.length <= 100 && KINDS.has(r.kind) && Number.isFinite(r.updatedAt),
  );
  if (records.length > MAX_BATCH) return c.json({ error: `Maximum ${MAX_BATCH} enregistrements par envoi.` }, 413);
  const encoded = records.map((r) => (r.deleted ? null : JSON.stringify(r.data ?? null)));
  const enc = new TextEncoder();
  if (encoded.some((d) => d && enc.encode(d).length > MAX_RECORD_BYTES)) return c.json({ error: 'Un élément dépasse la taille maximale (512 Ko).' }, 413);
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
    records.map((r, i) => stmt.bind(userId, r.id, r.kind, encoded[i], r.deleted ? 1 : 0, r.updatedAt, ++seq)),
  );
  return c.json({ cursor: seq });
});

/** Renvoie tout ce qui a changé depuis le curseur donné. */
app.get('/sync', async (c) => {
  const userId = c.get('userId');
  const since = Number(c.req.query('since') ?? 0) || 0;
  const { results } = await c.env.DB.prepare(
    'SELECT id, kind, data, deleted, updated_at, seq FROM records WHERE user_id = ? AND seq > ? ORDER BY seq LIMIT ?',
  ).bind(userId, since, PULL_PAGE + 1).all<{ id: string; kind: string; data: string | null; deleted: number; updated_at: number; seq: number }>();
  const more = results.length > PULL_PAGE;
  const page = more ? results.slice(0, PULL_PAGE) : results;
  const cursor = page.length ? page[page.length - 1].seq : since;
  return c.json({
    cursor,
    more,
    records: page.map((r) => ({
      id: r.id, kind: r.kind, data: r.data ? JSON.parse(r.data) : null, deleted: !!r.deleted, updatedAt: r.updated_at,
    })),
  });
});

export default app;
