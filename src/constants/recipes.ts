import type { Recipe } from '../types/index.ts'

/** Quantités pour un verre. `text` : ce que dit le livre quand la mesure est de nous. */
export const RECIPES: Recipe[] = [
  {
    id: '1862', name: '1862', kind: 'Long drink', glass: 'Verre échanson ou tumbler', shape: 'tumbler', method: 'Shaker',
    lines: [
      { id: 'rum', amount: 4 }, { id: 'cacao', amount: 3 }, { id: 'pineappleJuice', amount: 8 }, { id: 'banana', amount: 8 }, { id: 'caramel', amount: 2 },
      { id: 'pineapple', amount: 1, garnish: true }, { id: 'mint', amount: 1, garnish: true },
    ],
    steps: ['Mets tout dans le shaker avec des glaçons, puis shake.', 'Verse sur de la glace.', 'Sers avec une paille et un mélangeur.'],
    garnish: 'Une tranche d’ananas, du chocolat, de la menthe.',
  },
  {
    id: 'summertime', name: 'Summertime', kind: 'Sans alcool', glass: 'Tumbler plein de glace', shape: 'tumbler', method: 'Centrifugeuse et blender',
    lines: [{ id: 'apricot', amount: 10 }, { id: 'nectarine', amount: 200, text: '10 cl de jus' }, { id: 'mango', amount: 5 }, { id: 'vanilla', amount: 1 }],
    steps: ['Passe les fruits à la centrifugeuse.', 'Mixe les jus avec la vanille au blender.', 'Verse sur la glace.'],
  },
  {
    id: 'bloody-mary', name: 'Bloody Mary', kind: 'Long drink', glass: 'Tumbler', shape: 'tumbler', method: 'Directement au verre',
    lines: [
      { id: 'vodka', amount: 4 }, { id: 'tomato', amount: 7 }, { id: 'lemon', amount: 1 },
      { id: 'worcester', amount: 0.2, text: '1 trait' }, { id: 'tabasco', amount: 4, text: 'quelques gouttes' }, { id: 'celerySalt', amount: 1, text: 'sur la glace' },
      { id: 'celery', amount: 1, garnish: true },
    ],
    steps: ['Mets les glaçons dans le verre, et le sel de céleri dessus.', 'Verse le reste.', 'Remue.'],
    garnish: 'Une branche de céleri, facultative.',
  },
  {
    id: 'barbotage', name: 'Barbotage', kind: 'Au champagne', glass: 'Verre à fizz ou verre à pied', shape: 'flute', method: 'Shaker',
    lines: [
      { id: 'cognac', amount: 2, text: '1 baby (2 cl)' }, { id: 'lemon', amount: 4, text: '1 maxi (4 cl)' }, { id: 'grenadine', amount: 2, text: '1 baby (2 cl)' },
      { id: 'orange', amount: 8, text: '2 maxis (8 cl)' }, { id: 'champagne', amount: 8, text: 'compléter, ≈ 8 cl' },
      { id: 'orangeSlice', amount: 1, garnish: true },
    ],
    steps: ['Remplis le shaker de glace, et verse tout sauf le champagne.', 'Agite une dizaine de secondes.', 'Verse dans le verre et complète avec le champagne.'],
    garnish: 'Une tranche d’orange.',
    warning: 'Jamais de champagne dans le shaker : la pression le ferait s’ouvrir.',
  },
  {
    id: 'clover-club', name: 'Andrea’s Clover Club', kind: 'Short drink', glass: 'Verre à martini, rafraîchi', shape: 'martini', method: 'Shaker',
    lines: [
      { id: 'gin', amount: 4 }, { id: 'cordial', amount: 2 }, { id: 'lemon', amount: 1 }, { id: 'lime', amount: 1 },
      { id: 'sugar', amount: 3, text: '1 cuillère de bar' }, { id: 'egg', amount: 1 / 3, text: '1 trait' },
      { id: 'raspberry', amount: 2, garnish: true }, { id: 'rose', amount: 1, garnish: true },
    ],
    steps: ['Remplis le shaker de glace aux deux tiers.', 'Ajoute tout et frappe fort, pour la mousse.', 'Filtre dans le verre froid.'],
    garnish: 'Un pétale de rose et des framboises.',
    warning: 'Blanc d’œuf cru : prends des œufs bien frais, et évite-le pour une femme enceinte, un jeune enfant ou une personne fragile.',
  },
]
