/** Photos des produits, chez Open Food Facts (CC BY-SA) : dossier du code-barres, puis nom du fichier. */
const PHOTOS: Record<string, string> = {
  vodka: '841/041/400/0466/front_fr.5',
  gin: '501/067/771/4006/front_en.69',
  rum: '301/299/304/8751/front_fr.11',
  whiteRum: '356/007/119/1146/front_fr.6',
  cachaca: '301/299/304/5590/front_fr.13',
  champagne: '326/785/253/4122/front_fr.4',
  cognac: '314/769/007/1600/front_fr.3',
  coconut: '356/007/125/3264/front_fr.42',
  cane: '324/541/424/1701/front_fr.34',
  lemon: '800/949/000/1087/front_fr.18',
  lime: '356/007/143/4663/front_fr.7',
  grenadine: '327/019/000/5100/front_fr.165',
  // Le même jus, en 1 l.
  orange: '356/007/047/8637/front_fr.143',
  pineappleJuice: '356/007/027/5236/front_fr.67',
  apricot: '356/007/030/9177/front_en.80',
  mango: '356/007/030/9320/front_fr.39',
  peach: '356/007/058/3409/front_fr.144',
  tomato: '356/007/047/9900/front_fr.60',
  nutmeg: '316/629/154/3262/front_fr.32',
  vanilla: '317/914/206/0276/front_en.4',
  worcester: '500/015/716/1918/front_fr.3',
  tabasco: '871/410/090/3506/front_fr.850',
  celerySalt: '316/629/020/1088/front_fr.36',
  sugar: '356/007/033/9617/front_fr.78',
}

/** Produits sans marque ou sans bonne photo. */
export const ICONS: Record<string, string> = { lemonSlice: '🍋', limeFruit: '🍋‍🟩', orangeSlice: '🍊', celery: '🥬', mint: '🌿', egg: '🥚' }

export const photoOf = (id: string): string | undefined => PHOTOS[id] && `https://images.openfoodfacts.org/images/products/${PHOTOS[id]}.200.jpg`
