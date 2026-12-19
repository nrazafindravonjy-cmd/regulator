-- Limitation des tentatives de connexion et de récupération (par adresse et par IP).
CREATE TABLE auth_attempts (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
