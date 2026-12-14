# QuickPlat API (starter)

Point de départ du projet fil rouge du module B3 DW Développement API.
Vous construisez le back-office d'une plateforme de livraison de plats : restaurants, plats, commandes.

## Installation (jour 1)

Prérequis : Node.js 22 LTS, pnpm, Docker Desktop, VS Code, Postman.

```bash
pnpm install
cp .env.example .env
pnpm dev                     # puis ouvrir http://localhost:3000/health
```

La base PostgreSQL (`pnpm db:up`) et Prisma ne servent qu'à partir du palier P3.

Les énoncés détaillés de chaque TD et TP sont dans [docs/tp](docs/tp/README.md).

## Paliers

| Palier | Moment | Objectif |
| --- | --- | --- |
| P1 | J2 matin | `/health`, CRUD restaurants en mémoire, middleware de log, collection Postman |
| P2 | J2 après-midi | Couches routes / controllers / services, validation Zod, erreurs centralisées, pagination, `/docs` |
| P3 | J3 matin | PostgreSQL + Prisma : User, Restaurant, Dish, migrations, seed, relations |
| P4 | J3 après-midi | Helmet, CORS, rate limit, `.env` validé ; rôles SQL et fonction `place_order` |
| P5 | J4 matin | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/me` avec JWT |
| P6 | J4 après-midi | Rôles et propriété, upload d'image de plat, commandes et statuts |
| P7 | J5 matin | 4 tests d'intégration minimum, déploiement sur le VPS, README |

Faites au moins un commit par palier, avec un message explicite.

## Règles du jeu

- TypeScript strict : pas de `any`.
- Aucun secret dans le dépôt : tout passe par `.env`.
- L'IA peut relire votre code ; vous devez pouvoir expliquer chaque ligne en soutenance.
