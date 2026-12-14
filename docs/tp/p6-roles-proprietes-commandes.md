# TP palier P6 : rôles, propriété, upload et commandes

Jour 4 après-midi · 135 min · binôme

## Objectif

Chaque rôle ne fait que ce qu'il a le droit de faire, et chacun ne touche qu'à ses propres ressources.

## Règles métier

| Rôle | Peut |
| --- | --- |
| ADMIN | tout gérer |
| RESTAURATEUR | gérer ses restaurants et ses plats, voir et faire avancer les commandes reçues |
| CLIENT | lire la carte, commander, voir ses commandes, annuler tant que la commande est `PENDING` |

Transitions de statut :

| Rôle | Depuis | Vers |
| --- | --- | --- |
| RESTAURATEUR, ADMIN | PENDING | ACCEPTED, CANCELLED |
| RESTAURATEUR, ADMIN | ACCEPTED | PREPARING |
| RESTAURATEUR, ADMIN | PREPARING | DELIVERED |
| CLIENT | PENDING | CANCELLED |

## Étapes

1. Écrire `requireRole(...roles: Role[])`, une fonction qui renvoie un middleware :
   ```ts
   export function requireRole(...roles: Role[]) {
     return (_req: Request, res: Response, next: NextFunction): void => {
       const user = res.locals.user as AuthUser
       if (!roles.includes(user.role)) throw forbidden()
       next()
     }
   }
   ```
2. Protéger les routes de gestion : `POST/PATCH/DELETE /restaurants`, `POST /restaurants/:id/dishes`, `PATCH/DELETE /dishes/:id` avec `requireAuth, requireRole('RESTAURATEUR', 'ADMIN')`.
3. Contrôle de propriété dans le service, une seule fonction réutilisée :
   ```ts
   async function findManageable(user: AuthUser, id: string): Promise<Restaurant> {
     const restaurant = await prisma.restaurant.findUnique({ where: { id } })
     if (!restaurant) throw notFound('Restaurant')
     if (user.role !== 'ADMIN' && restaurant.ownerId !== user.id) throw forbidden()
     return restaurant
   }
   ```
   À la création, `ownerId` vient du jeton, jamais du body.
4. Upload `POST /dishes/:id/image` avec Multer :
   - 2 Mo maximum, types `image/jpeg`, `image/png`, `image/webp` seulement
   - nom de fichier généré par le serveur : `<uuid>.<extension>`
   - vérifier la propriété du plat avant d'enregistrer
5. `POST /orders` (CLIENT) : body `{ restaurantId, items: [{ dishId, quantity }] }`, appel de `place_order` :
   ```ts
   const rows = await prisma.$queryRaw<{ id: string }[]>`
     SELECT place_order(${user.id}::uuid, ${input.restaurantId}::uuid, ${JSON.stringify(input.items)}::jsonb) AS id`
   ```
   Traduire les erreurs de la fonction (plat inconnu, quantité invalide) en 422.
6. `GET /orders` filtré selon le rôle : le client voit les siennes, le restaurateur celles de ses restaurants, l'admin toutes.
7. `GET /orders/:id` : 403 si la commande n'est ni à moi ni à mon restaurant.
8. `PATCH /orders/:id/status` : appliquer le tableau des transitions (409 sinon) et protéger contre deux clics simultanés :
   ```ts
   const { count } = await prisma.order.updateMany({ where: { id, status: order.status }, data: { status } })
   if (count === 0) throw conflict('La commande a été modifiée entre-temps')
   ```
9. Commit `P6 : rôles, propriété, upload, commandes`.

## Ordre conseillé

Rôles et propriété d'abord (étapes 1 à 3), puis commandes (5 à 8), puis upload (4). Si le temps manque, l'upload passe en dernier.

## Critères de réussite

- [ ] Un client ne crée pas de restaurant : 403
- [ ] Un restaurateur ne modifie pas le plat d'un autre : 403
- [ ] Une cliente ne lit pas la commande d'une autre : 403
- [ ] Le total d'une commande ne dépend pas d'un prix envoyé par le client
- [ ] `DELIVERED` vers `PENDING` : 409
- [ ] Un PDF envoyé comme image : 400

## Pièges fréquents

- Prendre `ownerId` ou `clientId` dans le body : ils viennent toujours du jeton.
- Vérifier seulement le rôle : un restaurateur a le bon rôle, mais pas forcément le bon restaurant (BOLA).
- Utiliser `$queryRawUnsafe` avec une chaîne construite à la main : injection SQL.
- Garder le nom de fichier envoyé par le client.

## Fin de TP

Tests croisés Postman : chaque binôme tente un BOLA chez l'autre.
