# TD asynchrone : promesses et async/await

Jour 1 après-midi · 90 min · binôme

## Objectif

Maîtriser les promesses sur un faux service lent : séquence, parallèle, délai maximum, gestion des échecs.

Fichier de départ : `scripts/td-async.ts`. Lancer avec `pnpm tsx scripts/td-async.ts`.

`loadMenu(id, callback)` simule un appel réseau d'environ 1 seconde. Le restaurant `closed` renvoie une erreur.

## Exercice 1 : passer du callback à la promesse (15 min)

Écrire `loadMenuAsync(restaurantId: string): Promise<Menu>` qui enveloppe `loadMenu`.

```ts
export function loadMenuAsync(restaurantId: string): Promise<Menu> {
  return new Promise((resolve, reject) => {
    // appeler loadMenu ici : reject si erreur, resolve sinon
  })
}
```

Test : `console.log(await loadMenuAsync('nonna'))`.

## Exercice 2 : séquence contre parallèle (20 min)

1. Charger `nonna`, `sakura` et `burger` l'un après l'autre avec une boucle `for...of` et `await`.
2. Charger les trois en même temps avec `Promise.all`.
3. Mesurer chaque version avec `console.time('sequence')` et `console.timeEnd('sequence')`.

Résultat attendu : environ 3 secondes contre environ 1 seconde.

## Exercice 3 : délai maximum (20 min)

Écrire `withTimeout<T>(promise: Promise<T>, ms: number): Promise<T>` avec `Promise.race`.

Si la promesse met plus de `ms` millisecondes, la fonction rejette avec `Error('Délai dépassé')`.

Test : `withTimeout(loadMenuAsync('nonna'), 500)` doit échouer, `withTimeout(..., 2000)` doit réussir.

## Exercice 4 : un restaurant fermé ne bloque pas les autres (20 min)

Charger `nonna`, `closed` et `sakura` avec `Promise.allSettled`.

Afficher les menus obtenus, puis la liste des restaurants en échec avec leur message.

```ts
const results = await Promise.allSettled(ids.map(loadMenuAsync))
for (const result of results) {
  if (result.status === 'fulfilled') { /* result.value est un Menu */ }
  else { /* result.reason est unknown : vérifier instanceof Error */ }
}
```

## Critères de réussite

- [ ] Le parallèle est environ 3 fois plus rapide que la séquence
- [ ] Aucune erreur non gérée dans la console
- [ ] Pas un seul `any`, `catch (error: unknown)` partout
- [ ] Le restaurant fermé est signalé sans arrêter le script

## Pièges fréquents

- `forEach` avec une fonction `async` : il n'attend rien. Utilisez `for...of` ou `Promise.all`.
- Oublier de `return` après `reject` dans le callback.
- `Promise.all` échoue dès la première erreur : c'est pour ça qu'on utilise `allSettled` à l'exercice 4.

## Bonus

Charger 10 restaurants avec au maximum 3 appels en même temps.
