# TP palier P7 : tester, déployer, documenter

Jour 5 matin · 105 min · binôme

## Objectif

Une API testée, en ligne sur le VPS, qu'un inconnu peut lancer avec le README.

## Étapes

1. Écrire les 4 tests d'intégration minimum dans `tests/api.test.ts` avec Vitest et Supertest :
   - la connexion renvoie deux jetons
   - `/me` sans jeton répond 401
   - un client ne crée pas de restaurant : 403
   - un restaurateur ne modifie pas le restaurant d'un autre : 403
   ```ts
   import request from 'supertest'
   import { describe, it, expect } from 'vitest'
   import { createApp } from '../src/app.js'

   const app = createApp()

   it('refuse /me sans jeton', async () => {
     await request(app).get('/me').expect(401)
   })
   ```
   Lancer `pnpm test`. Les tests utilisent la base du seed : relancer `pnpm db:reset` si besoin.
2. Demander à une IA de relire un service, avec une consigne précise :
   > Relis ce service Express en TypeScript. Cherche les failles OWASP API Top 10, les erreurs non gérées et le code mort. Explique chaque remarque, sans réécrire le code.
   Trier les remarques : gardées, rejetées, et pourquoi. Jamais de `.env` ni de secret dans la demande.
3. Construire : `pnpm build`, puis tester `pnpm start` en local.
4. Déployer sur le VPS :
   ```bash
   ssh <utilisateur>@<vps>
   git clone <votre-depot> quickplat && cd quickplat     # ou git pull
   cp .env.example .env                                  # puis valeurs de production
   pnpm install --frozen-lockfile
   pnpm db:up && pnpm db:deploy && pnpm prisma:generate && pnpm db:seed
   pnpm build && pnpm start
   ```
5. Vérifier la check-list de production :
   - [ ] nouveaux mots de passe de base et nouveau `JWT_SECRET`
   - [ ] `NODE_ENV=production`
   - [ ] `CORS_ORIGINS` limité au vrai front
   - [ ] port PostgreSQL fermé à l'extérieur
   - [ ] `CREATEDB` retiré à `qp_owner` après la première migration
6. Compléter le README : démarrage, variables d'environnement, comptes de démo, URL de l'API et de `/docs`.
7. Exporter la collection Postman à jour dans `postman/`.
8. Commit, puis tag : `git tag v1.0.0 && git push --tags`.

## Critères de réussite

- [ ] `pnpm test` est vert
- [ ] L'API répond sur le VPS
- [ ] `/docs` est accessible sur le VPS
- [ ] Un autre binôme lance votre projet en 5 minutes avec le README seul
- [ ] Le tag `v1.0.0` est poussé

## Pièges fréquents

- Lancer `tsx` en production : on lance le JavaScript compilé avec `pnpm start`.
- Oublier `pnpm prisma:generate` avant `pnpm build` : erreurs de type sur le client Prisma.
- Copier le `.env` local sur le VPS : les secrets de production sont différents.
- Port 3000 déjà pris sur le VPS : changer `PORT`.

## Pendant le TP

Préparez votre démo de soutenance : inscription, connexion, commande, puis un accès refusé en direct.
