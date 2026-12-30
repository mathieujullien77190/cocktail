import type { Look } from '../types/index.ts'

/** Allure de chaque verre, d'après de vraies photos : couleurs du haut vers le bas, et seulement la déco de la recette. */
export const LOOKS: Record<string, Look> = {
  painkiller: { fill: ['#f6dfa3', '#edc877'], foam: '#fff4da', ice: true, deco: ['nutmeg'] },
  summertime: { fill: ['#fbb040', '#f58f2c'], ice: true, deco: ['mint'] },
  'virgin-sunrise': { fill: ['#fcb92e', '#f98f24', '#d4263c'], ice: true, deco: [] },
  'virgin-colada': { fill: ['#fff3d2', '#fbe6ab'], foam: '#fffdf6', ice: true, deco: ['mint'] },
  'rose-des-vergers': { fill: ['#f79a86', '#ee6f78'], foam: '#fcd9d2', ice: true, deco: ['mint', 'raspberry'] },
  'planteur-doux': { fill: ['#fbb136', '#f48a2c', '#dc4636'], ice: true, deco: ['mint'] },
  'bloody-mary': { fill: ['#cf3a22', '#b02818'], ice: true, deco: ['celery', 'salt'] },
  barbotage: { fill: ['#f28a62', '#df5240'], foam: '#fbd9c6', bubbles: true, deco: ['orange'] },
  'clover-club': { fill: ['#e56c88', '#d64a6e'], foam: '#fce6ea', deco: ['raspberry'] },
  caipirinha: { fill: ['#eef3d9', '#dbe7b0'], ice: true, deco: ['lime'] },
  daiquiri: { fill: ['#f3f3dc', '#e6e9c0'], foam: '#fcfcf3', deco: [] },
  planteur: { fill: ['#f4ac3e', '#e0832a', '#cf5a2c'], ice: true, deco: ['mint'] },
  'vodka-sunrise': { fill: ['#ffc83c', '#f98f24', '#d4263c'], ice: true, deco: [] },
  'french-75': { fill: ['#faf0bd', '#efdb88'], bubbles: true, deco: [] },
}
