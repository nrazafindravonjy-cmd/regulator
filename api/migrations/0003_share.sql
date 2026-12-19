-- Lien de partage en lecture seule : seul le hachage SHA-256 du jeton est stocké.
ALTER TABLE users ADD COLUMN share_hash TEXT;
CREATE UNIQUE INDEX users_share_hash ON users (share_hash);
