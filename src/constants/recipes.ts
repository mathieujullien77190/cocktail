import type { Recipe } from '../types/index.ts'

/** Quantités pour un verre. `text` : ce que dit le livre quand la mesure est de nous. */
export const RECIPES: Recipe[] = [
  {
    id: 'painkiller', name: 'Painkiller', kind: 'Long drink', glass: 'Tumbler plein de glace pilée', shape: 'tumbler', method: 'Shaker',
    ice: { shaker: 6, glass: 6 },
    lines: [
      { id: 'rum', amount: 6 }, { id: 'pineappleJuice', amount: 12 }, { id: 'orange', amount: 3 }, { id: 'coconut', amount: 3 }, { id: 'cane', amount: 1, text: '1 cl, à ton goût' },
      { id: 'nutmeg', amount: 1, garnish: true },
    ],
    steps: ['Secoue bien la crème de coco avant de l’ouvrir.', 'Mets tout dans le shaker avec des glaçons, puis shake fort.', 'Verse sur la glace.'],
    garnish: 'De la muscade dessus.',
  },
  {
    id: 'summertime', name: 'Summertime', kind: 'Sans alcool', glass: 'Tumbler plein de glace', shape: 'tumbler', method: 'Blender',
    ice: { shaker: 0, glass: 7 },
    lines: [{ id: 'apricot', amount: 10 }, { id: 'peach', amount: 10 }, { id: 'mango', amount: 5 }, { id: 'vanilla', amount: 1 }],
    steps: ['Mixe les jus en bouteille, bien froids, avec les grains de vanille.', 'Verse sur la glace.'],
  },
  {
    id: 'bloody-mary', name: 'Bloody Mary', kind: 'Long drink', glass: 'Tumbler', shape: 'tumbler', method: 'Directement au verre',
    ice: { shaker: 0, glass: 5 },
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
    ice: { shaker: 6, glass: 0 },
    lines: [
      { id: 'cognac', amount: 2, text: '1 baby (2 cl)' }, { id: 'lemon', amount: 4, text: '1 maxi (4 cl)' }, { id: 'grenadine', amount: 2, text: '1 baby (2 cl)' },
      { id: 'orange', amount: 8, text: '2 maxis (8 cl)' }, { id: 'champagne', amount: 8, text: 'compléter, ≈ 8 cl' },
      { id: 'orangeSlice', amount: 1, garnish: true },
    ],
    steps: ['Remplis le shaker de glace, et verse tout sauf le champagne.', 'Agite une dizaine de secondes.', 'Verse dans le verre et complète avec le champagne.'],
    garnish: 'Une tranche d’orange.',
    warning: { title: 'Jamais de champagne dans le shaker.', text: 'La pression le ferait s’ouvrir d’un coup.' },
  },
  {
    id: 'clover-club', name: 'Andrea’s Clover Club', kind: 'Short drink', glass: 'Verre à martini, rafraîchi', shape: 'martini', method: 'Shaker',
    ice: { shaker: 8, glass: 0 },
    lines: [
      { id: 'gin', amount: 4 }, { id: 'cordial', amount: 2 }, { id: 'lemon', amount: 1 }, { id: 'lime', amount: 1 },
      { id: 'sugar', amount: 3, text: '1 cuillère de bar' }, { id: 'egg', amount: 1 / 3, text: '1 trait' },
      { id: 'raspberry', amount: 2, garnish: true }, { id: 'rose', amount: 1, garnish: true },
    ],
    steps: ['Remplis le shaker de glace aux deux tiers.', 'Ajoute tout et frappe fort, pour la mousse.', 'Filtre dans le verre froid.'],
    garnish: 'Un pétale de rose et des framboises.',
    warning: { title: 'Blanc d’œuf cru : pas pour une femme enceinte, un jeune enfant, une personne âgée ou fragile.', text: 'Pour les autres, prends des œufs bien frais.' },
  },
]
