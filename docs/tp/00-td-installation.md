# TD installation : un poste prêt et un premier script

Jour 1 matin · 75 min · individuel, entraide autorisée

## Objectif

À la fin, votre poste lance le projet QuickPlat et vous avez écrit un premier script TypeScript.

## Étapes

1. Installer les outils :
   - Node.js LTS (vérifier avec `node -v`)
   - pnpm : `corepack enable` puis `pnpm -v`
   - Docker Desktop (vérifier avec `docker -v`)
   - VS Code et Postman (ou Bruno)
2. Cloner le starter et installer les dépendances :
   ```bash
   git clone <url-du-starter> quickplat
   cd quickplat
   pnpm install
   cp .env.example .env
   ```
3. Lancer l'API : `pnpm dev`, puis ouvrir http://localhost:3000/health.
4. Ouvrir `scripts/menu.ts` et le compléter :
   - lire `data/plats.json` avec `readFile` et `await`
   - typer le contenu en `OrderLine[]`
   - calculer le total en centimes avec `reduce`
   - afficher chaque ligne puis le total en euros
5. Lancer le script : `pnpm tsx scripts/menu.ts`.
6. Créer votre dépôt sur GitLab, pousser, faire un premier commit.

## Aide TypeScript

```ts
const raw: string = await readFile('data/plats.json', 'utf8')
const lines = JSON.parse(raw) as OrderLine[]
const totalCents = lines.reduce((sum, line) => sum + line.priceCents * line.quantity, 0)
const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
console.log(euros.format(totalCents / 100))
```

## Critères de réussite

- [ ] `node -v` affiche une version LTS
- [ ] `/health` répond `{ "status": "ok" }`
- [ ] Le script affiche `Total : 53,50 €`
- [ ] Le commit est visible sur votre dépôt

## Pièges fréquents

- Calculer en euros avec des décimales : `0.1 + 0.2` ne fait pas `0.3`. On calcule en centimes, on convertit à l'affichage.
- Oublier `await` devant `readFile` : on obtient une promesse, pas le texte.
- Docker qui refuse de démarrer : notez-le, on n'en a besoin qu'au jour 3.
