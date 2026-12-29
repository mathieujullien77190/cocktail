import type { Ingredient } from '../types/index.ts'

/** Jour où les prix ont été lus sur carrefour.fr, sans magasin choisi. */
export const READ_ON = '29 décembre 2026'

export const INGREDIENTS: Ingredient[] = [
  { id: 'vodka', name: 'Vodka Grey Goose', unit: 'cl', status: 'found', search: 'vodka grey goose', proof: 40, pack: { name: 'Grey Goose Original', label: '70 cl', size: 70, price: 29.5 }, note: 'En promotion : 37,50 € sinon.' },
  { id: 'gin', name: 'Gin Bombay Sapphire', unit: 'cl', status: 'found', search: 'gin bombay sapphire', proof: 40, pack: { name: 'Bombay Sapphire', label: '70 cl', size: 70, price: 20.69 }, note: 'En promotion : 22,99 € sinon.' },
  { id: 'rum', name: 'Rhum Bacardi 8 ans', unit: 'cl', status: 'swap', search: 'rhum vieux', proof: 40, pack: { name: 'Rhum vieux VO UTC4', label: '50 cl', size: 50, price: 16.99 }, note: 'Le Bacardi 8 ans n’apparaît pas : seulement les blancs, l’ambré et l’épicé. Un autre rhum vieux va, le goût changera un peu.' },
  { id: 'cacao', name: 'Crème de cacao blanc', unit: 'cl', status: 'elsewhere', search: 'crème de cacao', url: 'https://www.amazon.fr/dp/B002VPSYA0', proof: 25, pack: { name: 'Giffard Cacao Blanc, sur Amazon', label: '70 cl', size: 70, price: 18.2 }, note: 'Pas trouvée chez Carrefour, Auchan ni Leclerc. Les liqueurs au chocolat crémeuses ne la remplacent pas.' },
  { id: 'champagne', name: 'Champagne brut', unit: 'cl', status: 'found', search: 'champagne brut', proof: 12, pack: { name: 'De Castellane Brut', label: '75 cl', size: 75, price: 20.9 }, note: 'Pour payer moins : un crémant d’Alsace brut, Durenmeyer, 5,95 €. Ouvert, il perd vite ses bulles : fais les verres le même soir.' },
  { id: 'cognac', name: 'Cognac', unit: 'cl', status: 'found', search: 'cognac vs', proof: 40, pack: { name: 'Courcel V.S.', label: '20 cl', size: 20, price: 6.79 } },
  { id: 'grenadine', name: 'Sirop de grenadine', unit: 'cl', status: 'found', search: 'sirop de grenadine', pack: { name: 'Carrefour Classic’', label: '75 cl', size: 75, price: 1.99 } },
  { id: 'orange', name: 'Oranges, pour le jus', unit: 'cl', status: 'found', search: 'orange', pack: { name: 'Oranges bio', label: '4 oranges', size: 32, price: 2.99, about: true }, note: 'Pour beaucoup de verres, une bouteille de pur jus revient moins cher.' },
  { id: 'orangeSlice', name: 'Orange, pour la tranche', unit: 'tranche', status: 'found', search: 'orange', pack: { name: 'Orange bio', label: 'la pièce', size: 6, price: 0.99, about: true } },
  { id: 'cordial', name: 'Cordial rose et framboise Belvoir', unit: 'cl', status: 'swap', search: 'sirop framboise', pack: { name: 'Sirop de framboise Eyguebelle', label: '70 cl', size: 70, price: 3.6 }, note: 'Ajoute quelques gouttes d’eau de rose alimentaire (Durra, 1,89 €, pas comptée dans le total). Un sirop est plus sucré : commence par 1,5 cl.' },
  { id: 'caramel', name: 'Sirop de caramel', unit: 'cl', status: 'found', search: 'sirop de caramel', pack: { name: 'Monin Caramel', label: '33 cl', size: 33, price: 3.39 } },
  { id: 'pineappleJuice', name: 'Jus d’ananas', unit: 'cl', status: 'found', search: 'jus d’ananas', pack: { name: 'Pur jus Carrefour Extra', label: '1 l', size: 100, price: 2.69 } },
  { id: 'banana', name: 'Nectar de banane', unit: 'cl', status: 'found', search: 'nectar de banane', pack: { name: 'Carrefour Sélection', label: '1 l', size: 100, price: 2.15 } },
  { id: 'apricot', name: 'Jus d’abricot', unit: 'cl', status: 'swap', search: 'nectar abricot', pack: { name: 'Nectar Carrefour Sélection', label: '1 l', size: 100, price: 2.59 }, note: 'Le livre veut du jus frais. En hiver, un nectar : plus sucré.' },
  { id: 'mango', name: 'Jus de mangue', unit: 'cl', status: 'swap', search: 'nectar de mangue', pack: { name: 'Nectar Carrefour Sélection', label: '1 l', size: 100, price: 1.99 }, note: 'Le livre veut du jus frais. Une mangue mûre au blender marche aussi.' },
  { id: 'nectarine', name: 'Nectarines, pour le jus', unit: 'g', status: 'season', search: 'nectarine', pack: { name: 'Nectarines jaunes', label: '1 kg', size: 1000, price: 3.99 }, note: 'Sur le site, mais annoncées de France : en décembre, elles ne seront sans doute pas en rayon. Compté 200 g pour 10 cl de jus.' },
  { id: 'tomato', name: 'Jus de tomate', unit: 'cl', status: 'found', search: 'jus de tomate', pack: { name: 'Pur jus Carrefour Extra', label: '1 l', size: 100, price: 2.05 } },
  { id: 'lemon', name: 'Citron jaune, pour le jus', unit: 'cl', status: 'found', search: 'citron jaune', pack: { name: 'Citron jaune', label: 'la pièce', size: 4, price: 0.59, about: true } },
  { id: 'lime', name: 'Citron vert, pour le jus', unit: 'cl', status: 'found', search: 'citron vert', pack: { name: 'Citron vert', label: 'la pièce', size: 2.5, price: 0.79, about: true } },
  { id: 'pineapple', name: 'Ananas bien mûr', unit: 'tranche', status: 'found', search: 'ananas frais', pack: { name: 'Ananas entier préparé', label: '600 g', size: 8, price: 6, about: true } },
  { id: 'vanilla', name: 'Vanille', unit: 'gousse', status: 'found', search: 'gousse de vanille', pack: { name: 'Carrefour Original', label: '2 gousses', size: 2, price: 6.35 }, note: 'Ce qui coûte le plus par verre. Une demi-gousse suffit souvent.' },
  { id: 'mint', name: 'Menthe fraîche', unit: 'tête', status: 'found', search: 'menthe fraîche', pack: { name: 'Botte de menthe', label: 'la botte', size: 8, price: 0.99, about: true } },
  { id: 'raspberry', name: 'Framboises', unit: 'pièce', status: 'found', search: 'framboise barquette', pack: { name: 'Framboises', label: '125 g', size: 30, price: 2.99, about: true } },
  { id: 'rose', name: 'Pétales de rose', unit: 'pièce', status: 'missing', search: 'pétales de rose', note: 'Pas cherchés sur le site : c’est une décoration, tu peux t’en passer. Jamais une rose de fleuriste, elle est traitée.' },
  { id: 'worcester', name: 'Sauce anglaise', unit: 'cl', status: 'found', search: 'sauce worcestershire', pack: { name: 'Sarson’s Worcestershire', label: '15 cl', size: 15, price: 3.49 } },
  { id: 'tabasco', name: 'Tabasco rouge', unit: 'goutte', status: 'found', search: 'tabasco', pack: { name: 'Tabasco', label: '6 cl', size: 700, price: 2.65, about: true } },
  { id: 'celerySalt', name: 'Sel de céleri', unit: 'pincée', status: 'found', search: 'sel de céleri', pack: { name: 'Ducros', label: '95 g', size: 190, price: 1.95, about: true } },
  { id: 'celery', name: 'Céleri branche', unit: 'branche', status: 'found', search: 'céleri branche', pack: { name: 'Céleri branche', label: 'la pièce', size: 8, price: 2.89, about: true } },
  { id: 'sugar', name: 'Sucre en poudre', unit: 'g', status: 'found', search: 'sucre en poudre', pack: { name: 'Simpl', label: '1 kg', size: 1000, price: 0.89 } },
  { id: 'egg', name: 'Œufs, pour le blanc', unit: 'blanc', status: 'found', search: 'œufs plein air', pack: { name: 'Œufs plein air', label: '12 œufs', size: 12, price: 3.09 } },
]
