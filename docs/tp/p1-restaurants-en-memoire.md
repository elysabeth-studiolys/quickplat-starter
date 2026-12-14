# TP palier P1 : les restaurants en mémoire

Jour 2 matin · 90 min · binôme

## Objectif

Une API Express qui répond à `/health` et gère des restaurants stockés dans un tableau. Pas encore de base de données.

## Étapes

1. Créer `src/app.ts` qui exporte une fonction `createApp()` :
   ```ts
   import express from 'express'

   export function createApp() {
     const app = express()
     app.use(express.json())
     // routes ici
     return app
   }
   ```
2. Dans `src/server.ts`, appeler `createApp()` puis `app.listen(3000)`.
3. Garder la route `GET /health` qui répond `{ "status": "ok" }`.
4. Déclarer le type et le tableau :
   ```ts
   type Restaurant = {
     id: number
     name: string
     cuisine: string
   }
   const restaurants: Restaurant[] = []
   let nextId = 1
   ```
5. Écrire les 5 routes :

   | Méthode | URL | Succès | Erreur |
   | --- | --- | --- | --- |
   | GET | /restaurants | 200 + tableau | |
   | GET | /restaurants/:id | 200 + restaurant | 404 |
   | POST | /restaurants | 201 + restaurant créé + en-tête Location | |
   | PATCH | /restaurants/:id | 200 + restaurant modifié | 404 |
   | DELETE | /restaurants/:id | 204 sans body | 404 |

6. Écrire un middleware de log qui affiche la méthode, l'URL, le statut et la durée :
   ```ts
   import type { Request, Response, NextFunction } from 'express'

   export function logger(req: Request, res: Response, next: NextFunction): void {
     const start = performance.now()
     res.on('finish', () => {
       const ms = Math.round(performance.now() - start)
       console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`)
     })
     next()
   }
   ```
7. Créer une collection Postman `QuickPlat` avec les 5 requêtes et une variable `{{baseUrl}}`.
8. Exporter la collection dans `postman/quickplat.postman_collection.json`.
9. Commit `P1 : CRUD restaurants en mémoire`.

## Aide TypeScript

```ts
app.get('/restaurants/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id) // req.params.id est toujours une chaîne
  const restaurant = restaurants.find((r) => r.id === id)
  if (!restaurant) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Restaurant introuvable' } })
    return
  }
  res.json(restaurant)
})
```

## Critères de réussite

- [ ] POST renvoie 201, le restaurant créé et l'en-tête `Location: /restaurants/<id>`
- [ ] `GET /restaurants/999` renvoie 404
- [ ] DELETE renvoie 204 sans body
- [ ] Le log affiche la durée de chaque requête
- [ ] La collection Postman est dans le dépôt

## Pièges fréquents

- Oublier `app.use(express.json())` : `req.body` vaut `undefined`.
- Répondre deux fois : après `res.status(404).json(...)`, il faut `return`.
- Comparer `'1' === 1` : convertir l'id avec `Number()`.
- Pour l'instant `req.body` n'est pas validé : c'est le travail du palier P2.

## Revue croisée (10 min)

Votre binôme lance votre collection Postman et vérifie chaque code de statut.
