# TP palier P4 : durcir QuickPlat

Jour 3 après-midi · 90 min · binôme

## Objectif

L'API résiste aux attaques courantes et la base refuse elle-même ce qui est interdit, même si l'API laisse passer une erreur.

## Partie A : l'API (40 min)

1. Valider les variables d'environnement au démarrage dans `src/config/env.ts` :
   ```ts
   const envSchema = z.object({
     NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
     PORT: z.coerce.number().int().default(3000),
     DATABASE_URL: z.string().min(1),
     JWT_SECRET: z.string().min(32),
     CORS_ORIGINS: z.string().transform((value) => value.split(',').map((origin) => origin.trim())),
   })
   export const env = envSchema.parse(process.env)
   ```
2. Dans `createApp()` :
   - `app.use(helmet())`
   - `app.use(cors({ origin: env.CORS_ORIGINS }))`
   - `app.use(express.json({ limit: '100kb' }))`
   - monter `/docs` et `/openapi.json` avant Helmet (sa politique CSP bloquerait les scripts de Scalar)
3. Préparer un limiteur `express-rate-limit` (20 requêtes par 15 minutes). Il sera branché sur `/auth` au palier P5.
4. En production, le middleware d'erreurs ne renvoie jamais la stack trace.
5. Corriger les failles notées pendant la chasse.

## Partie B : la base (50 min, guidée)

6. Ajouter les modèles `Order` (statut, `totalCents`, `clientId`, `restaurantId`) et `OrderItem` (`quantity`, `unitPriceCents`), avec l'enum `OrderStatus` : `PENDING`, `ACCEPTED`, `PREPARING`, `DELIVERED`, `CANCELLED`. Migration : `pnpm db:migrate --name orders`.
7. Créer une migration vide écrite à la main :
   ```bash
   pnpm db:migrate --create-only --name security
   ```
8. Dans ce fichier SQL, écrire (modèle complet fourni par le formateur, à lire et comprendre avant de copier) :
   - contraintes `CHECK` : `price_cents > 0`, `quantity BETWEEN 1 AND 20`, `total_cents >= 0`
   - droits : `qp_read` lit tout sauf `password_hash` ; `qp_write` écrit sur `restaurants` et `dishes`, et seulement la colonne `status` de `orders`
   - fonction `place_order(client_id, restaurant_id, items jsonb)` en `SECURITY DEFINER` avec `SET search_path = public, pg_temp`, qui vérifie les plats et calcule le total avec les prix de la base
   - `EXECUTE` sur `place_order` accordé à `qp_executor` seulement
9. Appliquer : `pnpm db:migrate`.
10. Tester en SQL avec le compte de l'API :
    ```bash
    docker compose exec db psql -U qp_api -d quickplat
    ```
    ```sql
    SELECT place_order('<id client>', '<id restaurant>', '[{"dishId": "<id plat>", "quantity": 2}]');
    INSERT INTO orders (client_id, restaurant_id, total_cents) VALUES ('<id>', '<id>', 1); -- doit échouer
    ```
11. Commit `P4 : durcissement API et base`.

## Critères de réussite

- [ ] L'API refuse de démarrer sans `JWT_SECRET` ou avec un secret trop court
- [ ] Les en-têtes Helmet sont présents dans les réponses
- [ ] Un prix négatif est refusé par la base, même en SQL direct
- [ ] `INSERT INTO orders` en direct est refusé à `qp_api`
- [ ] `place_order` crée la commande et calcule le total en base
- [ ] Les failles de la chasse sont corrigées

## Pièges fréquents

- Lancer la migration manuelle avec le compte de l'API : les migrations passent par `DATABASE_URL_OWNER`.
- Oublier `SET search_path` sur une fonction `SECURITY DEFINER` : quelqu'un pourrait la piéger avec une fausse table.
- `CORS_ORIGINS` avec `*` : interdit dès qu'il y a des cookies, et inutilement ouvert.

## Pour comprendre

Ces droits SQL ne remplacent pas Prisma : l'API continue d'utiliser Prisma pour tout le reste. C'est une couche de sécurité en plus, pour que l'API piratée ne puisse ni supprimer une table ni fabriquer une commande à 1 centime.
