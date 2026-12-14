# TP palier P3 : QuickPlat branché sur PostgreSQL

Jour 3 matin · 105 min · binôme

## Objectif

Les restaurants et les plats sont stockés dans PostgreSQL via Prisma. Ils survivent au redémarrage du serveur.

## Étapes

1. Lancer la base et vérifier le conteneur :
   ```bash
   pnpm db:up
   docker ps        # le service db doit être "healthy" ou "Up"
   ```
   Au premier démarrage, le conteneur crée les rôles `qp_owner`, `qp_api`, `qp_reporting` (voir `sql/docker/`).
2. Vérifier `.env` : `DATABASE_URL` (compte de l'API) et `DATABASE_URL_OWNER` (compte des migrations).
3. Écrire dans `prisma/schema.prisma` les modèles `User`, `Restaurant`, `Dish` :
   - identifiants en UUID : `id String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid`
   - enum `Role` : `ADMIN`, `RESTAURATEUR`, `CLIENT`
   - `User` : `email` unique, `passwordHash`, `role`, `createdAt`
   - `Restaurant` : `name`, `address`, `cuisine`, `ownerId` relié à `User`
   - `Dish` : `name`, `description`, `priceCents` (entier), `available`, `imageUrl` optionnel, `restaurantId`
   - noms de colonnes en snake_case avec `@map`, noms de tables au pluriel avec `@@map`
4. Créer la migration et le client :
   ```bash
   pnpm db:migrate --name init
   pnpm prisma:generate
   ```
5. Ouvrir `prisma/migrations/.../migration.sql` et le relire avec votre binôme.
6. Créer `src/lib/prisma.ts` qui exporte un client unique (adaptateur `@prisma/adapter-pg`, URL `DATABASE_URL`).
7. Écrire `prisma/seed.ts` : 2 restaurateurs, 3 restaurants, 6 plats. Lancer `pnpm db:seed`.
8. Remplacer le tableau en mémoire du service par des appels Prisma (`findMany`, `findUnique`, `create`, `update`, `delete`, `count`).
9. Ajouter `GET /restaurants/:id/dishes`.
10. Commit `P3 : PostgreSQL et Prisma`.

## Aide TypeScript

```ts
import { prisma } from '../../lib/prisma.js'
import { notFound } from '../../lib/errors.js'

export async function findOne(id: string) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { id },
    include: { dishes: { where: { available: true }, orderBy: { name: 'asc' } } },
  })
  if (!restaurant) throw notFound('Restaurant')
  return restaurant
}
```

Valider l'id de l'URL avec `z.object({ id: z.uuid() })` : un id mal formé renvoie 400, pas 500.

## Critères de réussite

- [ ] Les données sont toujours là après un redémarrage de `pnpm dev`
- [ ] `GET /restaurants/:id` inclut ses plats
- [ ] Restaurant inconnu : 404 ; id mal formé : 400
- [ ] Aucun `passwordHash` dans une réponse (utiliser `select`)
- [ ] La migration est commitée dans `prisma/migrations`

## Pièges fréquents

- Docker Desktop pas lancé : `pnpm db:up` échoue.
- `DATABASE_URL` incorrecte dans `.env` : vérifier utilisateur, mot de passe, port.
- Modifier une migration déjà appliquée : on en crée une nouvelle à la place.
- `docker compose down -v` supprime le volume, donc toutes les données et les rôles.
- Les id passent de `number` (P1) à `string` (UUID) : adapter les types et les schémas Zod.

## Bonus

Activer le log des requêtes Prisma (`log: ['query']`) et regarder le SQL généré par un `include`.
