// TD installation (jour 1) : point de départ.
// Lire data/plats.json, calculer le total de la commande en centimes, puis l'afficher en euros.
// Lancer : pnpm tsx scripts/menu.ts

import { readFile } from 'node:fs/promises'

type OrderLine = {
  name: string
  priceCents: number
  quantity: number
}

const plats = await readFile('data/plats.json', 'utf-8')
const orderLines: OrderLine[] = JSON.parse(plats)

// Étape 1 : lire le fichier avec readFile (pensez à await) et JSON.parse.
// Étape 2 : typer le résultat en OrderLine[].
// Étape 3 : calculer le total en centimes (reduce).
// Étape 4 : afficher le total en euros avec Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).

const totalCents = orderLines.reduce((acc, line) => acc + line.priceCents * line.quantity, 0)
const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

console.log(`Total : ${euros.format(totalCents / 100)}`)

export {}
