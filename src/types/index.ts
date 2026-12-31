export type Unit = 'cl' | 'g' | 'pièce' | 'tranche' | 'goutte' | 'tête' | 'branche' | 'pincée' | 'gousse' | 'blanc'

/** Trouvé tel quel, remplacé par un autre produit, prix pas encore lu, ou introuvable. */
export type Status = 'found' | 'swap' | 'unpriced' | 'missing'

/** Ce qu'on achète : `size` est compté dans l'unité de l'ingrédient. `about` : contenu estimé, pas lu sur le site. */
export type Pack = { name: string; size: number; price: number; label: string; about?: boolean }

export type Aisle = 'Alcools' | 'Jus et sirops' | 'Fruits et légumes' | 'Épicerie' | 'Ailleurs'

export type Ingredient = {
  id: string
  aisle: Aisle
  name: string
  unit: Unit
  status: Status
  /** Mots cherchés sur le site. */
  search: string
  pack?: Pack
  /** Acheté à part : hors de la liste et du total, avec ce texte. */
  aside?: string
  note?: string
  /** Degré d'alcool, en %. */
  proof?: number
}

export type Line = { id: string; amount: number; /** Texte du livre, quand il ne donne pas une vraie mesure. */ text?: string; garnish?: boolean }

/** `hurricane` : verre en courbes, et `bowl` : saladier à punch avec sa louche, pour le dessin seulement. `bottle` : biberon. */
export type Shape = 'tumbler' | 'martini' | 'flute' | 'hurricane' | 'bowl' | 'bottle'

/** Dessin de la boisson dans son verre. */
export type Look = { /** Du haut vers le bas, deux couleurs au moins. */ fill: string[]; foam?: string; ice?: 'cubes' | 'crushed'; bubbles?: true; deco: ('mint' | 'orange' | 'celery' | 'raspberry' | 'lime' | 'limeSlice' | 'lemonSlice' | 'nutmeg' | 'salt')[] }

/** Avertissement : `title` dit le danger, `text` quoi faire. */
export type Danger = { title: string; text: string }

/** Glaçons pour un verre, estimés : dans le shaker, puis dans le verre. */
export type Ice = { shaker: number; glass: number }

export type Recipe = {
  /** Verres au départ, si ce n'est pas `START_EACH`, et ce qui change au-delà. */
  start?: { glasses: number; why: string }
  id: string
  name: string
  kind: string
  glass: string
  shape: Shape
  method: string
  ice: Ice
  lines: Line[]
  steps: string[]
  garnish?: string
  warning?: Danger
  /** Minutes pour en faire un, supposées : jamais chronométrées. */
  prep: number
  /** Minutes annoncées à qui le commande, à la place du temps estimé : choisies, pas vraies. Les autres n'attendent pas plus. */
  announced?: number
  /** Quand il se sert, dit seulement quand les commandes sont désactivées. */
  late?: string
  /** Ajouté après coup avec les produits déjà dans la liste : bordure orange. */
  extra?: boolean
  /** Fait avec les restes, sans rien acheter, et à débloquer par les invités : en rouge. */
  bonus?: boolean
  /** Texte montré aux invités à la place des ingrédients. */
  teaser?: string
}

/** Quantités par identifiant : verres voulus par recette, ou réserve par ingrédient. */
export type Counts = Record<string, number>

export type OrderStatus = 'todo' | 'taken' | 'served' | 'cancelled'

/** Une commande : un verre. Heures en millisecondes ; `pending` : pas encore reçue par le serveur. */
export type Order = { id: string; uid: string; name: string; cocktail: string; status: OrderStatus; at: number; servedAt?: number; /** A « payé » pour passer devant, pour rire. */ paid?: boolean; pending: boolean }

/** La note d'un invité pour un cocktail, de 1 à 5. */
export type Rating = { uid: string; name: string; cocktail: string; stars: number }

/** Une arrivée d'un invité. */
export type Visit = { id: string; uid: string; name: string; device: string; at: number } & Partial<Place>

/** `place` : ville et opérateur, à peu près. `network` : empreinte de l'adresse internet, la même pour tout un wifi. */
export type Place = { place: string; network: string }

export type Blocked = { uid: string; name: string }

export type Party = { code: string; open: boolean; at: number; /** Cocktails finis, dits par le bar. */ out: string[]; /** Commandes désactivées : la carte seule. */ menu: boolean; /** Réseau du bar, pour le journal. */ network?: string }

export type Buy = { ingredient: Ingredient; need: number; stock: number; missing: number; packs: number; cost: number }
