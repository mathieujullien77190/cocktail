export type Unit = 'cl' | 'g' | 'pièce' | 'tranche' | 'goutte' | 'tête' | 'branche' | 'pincée' | 'gousse' | 'blanc'

/** Trouvé tel quel, trouvé mais hors saison, remplacé par un autre produit, vendu ailleurs, ou introuvable. */
export type Status = 'found' | 'season' | 'swap' | 'elsewhere' | 'missing'

/** Ce qu'on achète : `size` est compté dans l'unité de l'ingrédient. `about` : contenu estimé, pas lu sur le site. */
export type Pack = { name: string; size: number; price: number; label: string; about?: boolean }

export type Ingredient = {
  id: string
  name: string
  unit: Unit
  status: Status
  /** Mots cherchés sur le site. */
  search: string
  /** Page du produit, quand il vient d'un autre magasin. */
  url?: string
  pack?: Pack
  note?: string
  /** Degré d'alcool, en %. */
  proof?: number
}

export type Line = { id: string; amount: number; /** Texte du livre, quand il ne donne pas une vraie mesure. */ text?: string; garnish?: boolean }

export type Shape = 'tumbler' | 'martini' | 'flute'

export type Recipe = {
  id: string
  name: string
  kind: string
  glass: string
  shape: Shape
  method: string
  lines: Line[]
  steps: string[]
  garnish?: string
  warning?: string
}

/** Quantités par identifiant : verres voulus par recette, ou réserve par ingrédient. */
export type Counts = Record<string, number>

export type Buy = { ingredient: Ingredient; need: number; stock: number; missing: number; packs: number; cost: number }
