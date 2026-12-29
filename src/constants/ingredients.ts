import type { Ingredient } from '../types/index.ts'

/** Jour où les prix ont été lus sur carrefour.fr, sans magasin choisi. */
export const READ_ON = '29 décembre 2026'

export const INGREDIENTS: Ingredient[] = [
  { id: 'vodka', aisle: 'Alcools', name: 'Vodka Grey Goose', unit: 'cl', status: 'found', search: 'vodka grey goose', proof: 40, pack: { name: 'Grey Goose Original', label: '70 cl', size: 70, price: 29.5 }, note: 'En promotion : 37,50 € sinon.' },
  { id: 'gin', aisle: 'Alcools', name: 'Gin Bombay Sapphire', unit: 'cl', status: 'found', search: 'gin bombay sapphire', proof: 40, pack: { name: 'Bombay Sapphire', label: '70 cl', size: 70, price: 20.69 }, note: 'En promotion : 22,99 € sinon.' },
  { id: 'rum', aisle: 'Alcools', name: 'Rhum brun', unit: 'cl', status: 'swap', search: 'rhum ambré', proof: 40, pack: { name: 'Rhum ambré traditionnel UTC4', label: '1 l', size: 100, price: 14.15 }, note: 'La recette veut un rhum brun de marine. Un ambré est plus léger, mais facile à trouver.' },
  { id: 'coconut', aisle: 'Épicerie', name: 'Crème de coco', unit: 'cl', status: 'found', search: 'crème de coco', pack: { name: 'Carrefour Sensation', label: '20 cl', size: 20, price: 1.25 }, note: 'Celle-ci est pour la cuisine, peu sucrée : d’où le sirop de canne dans la recette.' },
  { id: 'cane', aisle: 'Jus et sirops', name: 'Sirop de sucre de canne', unit: 'cl', status: 'found', search: 'sirop de sucre de canne', pack: { name: 'Sirop de canne UTC4', label: '70 cl', size: 70, price: 1.75 } },
  { id: 'nutmeg', aisle: 'Épicerie', name: 'Muscade moulue', unit: 'pincée', status: 'found', search: 'noix de muscade', pack: { name: 'Carrefour Classic’', label: '40 g', size: 150, price: 1.95, about: true } },
  { id: 'cachaca', aisle: 'Alcools', name: 'Cachaça', unit: 'cl', status: 'unpriced', search: 'cachaca', proof: 40, note: 'Quand ta bouteille est finie, le rhum ambré la remplace très bien : inutile d’en racheter une.' },
  { id: 'champagne', aisle: 'Alcools', name: 'Champagne brut', unit: 'cl', status: 'found', search: 'champagne brut', proof: 12, pack: { name: 'De Castellane Brut', label: '75 cl', size: 75, price: 20.9 }, note: 'Pour payer moins : un crémant d’Alsace brut, Durenmeyer, 5,95 €. Ouvert, il perd vite ses bulles : fais les verres le même soir.' },
  { id: 'cognac', aisle: 'Alcools', name: 'Cognac', unit: 'cl', status: 'found', search: 'cognac vs', proof: 40, pack: { name: 'Courcel V.S.', label: '20 cl', size: 20, price: 6.79 } },
  { id: 'grenadine', aisle: 'Jus et sirops', name: 'Sirop de grenadine', unit: 'cl', status: 'found', search: 'sirop de grenadine', pack: { name: 'Carrefour Classic’', label: '75 cl', size: 75, price: 1.99 } },
  { id: 'orange', aisle: 'Jus et sirops', name: 'Jus d’orange', unit: 'cl', status: 'found', search: 'jus d’orange', pack: { name: 'Carrefour Extra, avec pulpe', label: '1 l', size: 100, price: 2.55 } },
  { id: 'orangeSlice', aisle: 'Fruits et légumes', name: 'Orange, pour la tranche', unit: 'tranche', status: 'found', search: 'orange', pack: { name: 'Orange bio', label: 'la pièce', size: 6, price: 0.99, about: true } },
  { id: 'cordial', aisle: 'Jus et sirops', name: 'Cordial rose et framboise Belvoir', unit: 'cl', status: 'swap', search: 'sirop framboise', pack: { name: 'Sirop de framboise Eyguebelle', label: '70 cl', size: 70, price: 3.6 }, note: 'Ajoute quelques gouttes d’eau de rose alimentaire (Durra, 1,89 €, pas comptée dans le total). Un sirop est plus sucré : commence par 1,5 cl.' },
  { id: 'pineappleJuice', aisle: 'Jus et sirops', name: 'Jus d’ananas', unit: 'cl', status: 'found', search: 'jus d’ananas', pack: { name: 'Pur jus Carrefour Extra', label: '1 l', size: 100, price: 2.69 } },
  { id: 'apricot', aisle: 'Jus et sirops', name: 'Jus d’abricot', unit: 'cl', status: 'found', search: 'nectar abricot', pack: { name: 'Nectar Carrefour Sélection', label: '1 l', size: 100, price: 2.59 } },
  { id: 'mango', aisle: 'Jus et sirops', name: 'Jus de mangue', unit: 'cl', status: 'found', search: 'nectar de mangue', pack: { name: 'Nectar Carrefour Sélection', label: '1 l', size: 100, price: 1.99 } },
  { id: 'peach', aisle: 'Jus et sirops', name: 'Jus de pêche', unit: 'cl', status: 'swap', search: 'nectar de pêche', pack: { name: 'Jus Pêche Carrefour Sélection', label: '1 l', size: 100, price: 2.19 }, note: 'À la place du jus de nectarine, introuvable en bouteille : le goût le plus proche.' },
  { id: 'tomato', aisle: 'Jus et sirops', name: 'Jus de tomate', unit: 'cl', status: 'found', search: 'jus de tomate', pack: { name: 'Pur jus Carrefour Extra', label: '1 l', size: 100, price: 2.05 } },
  { id: 'lemon', aisle: 'Fruits et légumes', name: 'Citron jaune, pour le jus', unit: 'cl', status: 'found', search: 'citron jaune', pack: { name: 'Citron jaune', label: 'la pièce', size: 4, price: 0.59, about: true } },
  { id: 'lime', aisle: 'Fruits et légumes', name: 'Citron vert, pour le jus', unit: 'cl', status: 'found', search: 'citron vert', pack: { name: 'Citron vert', label: 'la pièce', size: 2.5, price: 0.79, about: true } },
  { id: 'vanilla', aisle: 'Épicerie', name: 'Vanille', unit: 'gousse', status: 'found', search: 'gousse de vanille', pack: { name: 'Carrefour Original', label: '2 gousses', size: 2, price: 6.35 }, note: 'Ce qui coûte le plus par verre. Une demi-gousse suffit souvent.' },
  { id: 'raspberry', aisle: 'Fruits et légumes', name: 'Framboises', unit: 'pièce', status: 'found', search: 'framboise barquette', pack: { name: 'Framboises', label: '125 g', size: 30, price: 2.99, about: true } },
  { id: 'rose', aisle: 'Ailleurs', name: 'Pétales de rose', unit: 'pièce', status: 'missing', search: 'pétales de rose', note: 'Pas cherchés sur le site : c’est une décoration, tu peux t’en passer. Jamais une rose de fleuriste, elle est traitée : il faut des pétales comestibles.' },
  { id: 'worcester', aisle: 'Épicerie', name: 'Sauce anglaise', unit: 'cl', status: 'found', search: 'sauce worcestershire', pack: { name: 'Sarson’s Worcestershire', label: '15 cl', size: 15, price: 3.49 } },
  { id: 'tabasco', aisle: 'Épicerie', name: 'Tabasco rouge', unit: 'goutte', status: 'found', search: 'tabasco', pack: { name: 'Tabasco', label: '6 cl', size: 700, price: 2.65, about: true } },
  { id: 'celerySalt', aisle: 'Épicerie', name: 'Sel de céleri', unit: 'pincée', status: 'found', search: 'sel de céleri', pack: { name: 'Ducros', label: '95 g', size: 190, price: 1.95, about: true } },
  { id: 'celery', aisle: 'Fruits et légumes', name: 'Céleri branche', unit: 'branche', status: 'found', search: 'céleri branche', pack: { name: 'Céleri branche', label: 'la pièce', size: 8, price: 2.89, about: true } },
  { id: 'sugar', aisle: 'Épicerie', name: 'Sucre en poudre', unit: 'g', status: 'found', search: 'sucre en poudre', pack: { name: 'Simpl', label: '1 kg', size: 1000, price: 0.89 } },
  { id: 'egg', aisle: 'Épicerie', name: 'Œufs, pour le blanc', unit: 'blanc', status: 'found', search: 'œufs plein air', pack: { name: 'Œufs plein air', label: '12 œufs', size: 12, price: 3.09 } },
]
