# TP palier P2 : une API rangée, validée et documentée

Jour 2 après-midi · 105 min · binôme

## Objectif

Même fonctionnalité qu'au P1, mais le code est découpé en couches, chaque entrée est validée par Zod, les erreurs passent toutes par un seul middleware et la documentation est générée.

## Étapes

1. Créer l'arborescence :
   ```
   src/
     lib/errors.ts
     lib/validation.ts
     middlewares/error-handler.ts
     modules/restaurants/
       restaurants.routes.ts
       restaurants.controller.ts
       restaurants.service.ts
       restaurants.schemas.ts
   ```
2. Dans `lib/errors.ts`, créer la classe `AppError` et des raccourcis :
   ```ts
   export class AppError extends Error {
     constructor(
       readonly status: number,
       readonly code: string,
       message: string,
       readonly details?: unknown,
     ) {
       super(message)
     }
   }
   export const notFound = (resource: string) => new AppError(404, 'NOT_FOUND', `${resource} introuvable`)
   export const badRequest = (message: string, details?: unknown) => new AppError(400, 'BAD_REQUEST', message, details)
   ```
3. Dans `restaurants.schemas.ts`, écrire les schémas Zod :
   - création : `name` (2 à 100 caractères, `trim`), `cuisine` (liste fermée avec `z.enum`)
   - modification : le même schéma en `.partial()`
   - pagination : `page` (entier, min 1, défaut 1), `limit` (entier, 1 à 50, défaut 10), avec `z.coerce`
4. Dans `lib/validation.ts`, une fonction `parse` qui renvoie la donnée typée ou lève une 400 :
   ```ts
   export function parse<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
     const result = schema.safeParse(data)
     if (!result.success) throw badRequest('Données invalides', z.flattenError(result.error))
     return result.data
   }
   ```
5. Le service ne connaît pas Express : il reçoit des données typées et renvoie des objets, ou lève une `AppError`.
6. Le contrôleur lit `req`, appelle `parse`, appelle le service, choisit le statut.
7. Le fichier de routes associe URL et contrôleur avec `Router()`.
8. Écrire le middleware d'erreurs (4 paramètres, déclaré en dernier) :
   ```ts
   export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
     if (err instanceof AppError) {
       res.status(err.status).json({ error: { code: err.code, message: err.message, details: err.details } })
       return
     }
     console.error(err)
     res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Erreur interne' } })
   }
   ```
9. Paginer `GET /restaurants` : réponse `{ data, meta: { page, limit, total, totalPages } }`.
10. Générer la spécification OpenAPI avec `z.toJSONSchema(schema)`, la servir sur `/openapi.json` et l'afficher sur `/docs` avec Scalar.
11. Commit `P2 : couches, Zod, erreurs, pagination, docs`.

## Critères de réussite

- [ ] Un body invalide renvoie 400 avec le détail des champs
- [ ] `limit=500` est refusé (400)
- [ ] Un champ inconnu (`role`) envoyé dans le body n'apparaît pas dans le restaurant créé
- [ ] `/docs` liste toutes les routes
- [ ] Aucun `req` ni `res` dans le service
- [ ] `pnpm typecheck` ne signale aucune erreur

## Pièges fréquents

- Le middleware d'erreurs déclaré avant les routes : il ne reçoit rien.
- Oublier `z.coerce` sur la query : `"2"` n'est pas un nombre.
- Écrire les types à la main en double : utilisez `z.infer<typeof schema>`.
- Express 5 transmet seul les erreurs des fonctions `async` au middleware d'erreurs. Pas besoin de `try/catch` dans chaque contrôleur.

## Fin de TP

Deux binômes montrent leur structure, on compare les choix.
