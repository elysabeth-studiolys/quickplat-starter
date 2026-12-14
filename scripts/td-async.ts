// TD asynchrone (jour 1) : point de départ.
// loadMenu simule un appel réseau : environ 1 seconde de latence,
// et une erreur pour le restaurant « closed ».
// Lancer : pnpm tsx scripts/td-async.ts

type Dish = {
  name: string
  priceCents: number
}

type Menu = {
  restaurantId: string
  dishes: Dish[]
}

type Callback = (error: Error | null, menu?: Menu) => void

const MENUS: Record<string, Dish[]> = {
  nonna: [
    { name: 'Margherita', priceCents: 1050 },
    { name: 'Calzone', priceCents: 1300 },
  ],
  sakura: [
    { name: 'Plateau sushi 12 pièces', priceCents: 1690 },
    { name: 'Ramen shoyu', priceCents: 1350 },
  ],
  burger: [
    { name: 'Classic', priceCents: 1200 },
    { name: 'Frites', priceCents: 350 },
  ],
}

export function loadMenu(restaurantId: string, callback: Callback): void {
  const latency = 900 + Math.floor(Math.random() * 200)
  setTimeout(() => {
    const dishes = MENUS[restaurantId]
    if (restaurantId === 'closed' || !dishes) {
      callback(new Error(`Restaurant ${restaurantId} fermé ou inconnu`))
      return
    }
    callback(null, { restaurantId, dishes })
  }, latency)
}

// Exercice 1 : écrire loadMenuAsync(restaurantId) qui renvoie une Promise<Menu>.
// Exercice 2 : charger nonna, sakura et burger en séquence, puis en parallèle (console.time).
// Exercice 3 : ajouter un délai maximum de 500 ms avec Promise.race.
// Exercice 4 : charger nonna, closed et sakura avec Promise.allSettled et afficher les menus obtenus.

if (import.meta.url === `file://${process.argv[1]}`) loadMenu('nonna', (error, menu) => {
  if (error) {
    console.error(error.message)
    return
  }
  console.log(menu)
})
