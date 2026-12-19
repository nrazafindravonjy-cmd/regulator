# Thésard — compagnon de doctorat

Application mobile (Expo / React Native) qui guide un doctorant à chaque étape de sa thèse, sans IA : parcours détaillé par pays (France, Canada, Madagascar), y compris cotutelle entre deux pays ou transfert d’un pays à l’autre, avec un mode d’emploi pour chaque tâche, un répertoire de bourses et le suivi des candidatures, tâches, échéances avec rappels, notes de règlement propres à l’établissement et journal de bord, synchronisés entre appareils via Cloudflare (Workers + D1).

## Structure

- `app/` : application mobile Expo (SDK 58, Expo Router).
  - `src/content/` : contenu du parcours (`common.ts` étapes communes ; `france.ts`, `canada.ts`, `madagascar.ts` étapes et précisions par pays).
  - `src/lib/store.tsx` : données locales (hors ligne) et synchronisation.
- `api/` : Worker Cloudflare (Hono) + base D1 pour les comptes et la synchronisation.

## Backend Cloudflare

```bash
cd api && npm install
npx wrangler login
npx wrangler d1 create my-phd-journey-db          # copier l’ID dans wrangler.jsonc
npx wrangler secret put JWT_SECRET        # longue chaîne aléatoire
npx wrangler secret put ADMIN_TOKEN       # autre chaîne aléatoire, pour publier le répertoire de bourses
npm run db:migrate:remote
npm run deploy
API_URL=https://my-phd-journey-api.<compte>.workers.dev ADMIN_TOKEN=... npm run funding:publish
```

### Mettre à jour le répertoire de bourses sans republier l’app

Modifier `app/src/content/funding.json`, puis relancer `npm run funding:publish` (dans `api/`). L’app récupère la nouvelle liste au prochain affichage de l’onglet Bourses ; hors connexion, elle utilise sa dernière copie ou la copie intégrée.

### Compte

Pas d’e-mail : à la création du compte, l’app affiche un code de récupération à usage unique qui permet de choisir un nouveau mot de passe. Changement de mot de passe, nouveau code et suppression du compte se font dans Profil. La politique de confidentialité est servie sur `/privacy` (à compléter avec un contact avant publication sur les stores).

En local : `cp .dev.vars.example .dev.vars && npm run db:migrate:local && npm run dev`.

## Application

```bash
cd app && npm install
EXPO_PUBLIC_API_URL=https://my-phd-journey-api.<compte>.workers.dev npx expo start
```

Les notifications et le stockage sécurisé nécessitent un development build (`npx expo run:android` ou `eas build --profile development`) ; l’adresse du serveur peut aussi être saisie sur l’écran de connexion.
