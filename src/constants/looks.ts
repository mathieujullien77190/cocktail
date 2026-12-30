import type { Look } from '../types/index.ts'

/** Allure de chaque verre, d'après de vraies photos : couleurs du haut vers le bas, et seulement la déco de la recette. */
export const LOOKS: Record<string, Look> = {
  lait: { fill: ['#ffffff', '#f6f1e6'], deco: [] },
  painkiller: { fill: ['#fdeaa0', '#f8d566', '#efbb45'], ice: 'crushed', deco: ['orange', 'mint', 'nutmeg'] },
  summertime: { fill: ['#fdd08a', '#fbb964'], foam: '#fff0d2', ice: 'cubes', deco: ['mint'] },
  'virgin-sunrise': { fill: ['#fcb92e', '#f98f24', '#d4263c'], ice: 'cubes', deco: ['lemonSlice'] },
  'virgin-colada': { fill: ['#fff3d2', '#fbe6ab'], foam: '#fffdf6', ice: 'cubes', deco: ['mint'] },
  'rose-des-vergers': { fill: ['#f79a86', '#ee6f78'], foam: '#fcd9d2', ice: 'cubes', deco: ['mint', 'raspberry'] },
  'planteur-doux': { fill: ['#fbb136', '#f48a2c', '#dc4636'], ice: 'cubes', deco: ['mint'] },
  'bloody-mary': { fill: ['#cf3a22', '#b02818'], ice: 'cubes', deco: ['celery', 'salt'] },
  barbotage: { fill: ['#f28a62', '#df5240'], foam: '#fbd9c6', bubbles: true, deco: ['orange'] },
  'clover-club': { fill: ['#e56c88', '#d64a6e'], foam: '#fce6ea', deco: ['raspberry'] },
  caipirinha: { fill: ['#eef3d9', '#dbe7b0'], ice: 'crushed', deco: ['lime'] },
  daiquiri: { fill: ['#f3f3dc', '#e6e9c0'], foam: '#fcfcf3', deco: ['limeSlice'] },
  planteur: { fill: ['#f4a83a', '#e0702a', '#b8281f'], ice: 'cubes', deco: ['mint'] },
  'vodka-sunrise': { fill: ['#ffc83c', '#f98f24', '#d4263c'], ice: 'cubes', deco: [] },
  'fish-house-punch': { fill: ['#f0873f', '#d9502f', '#b02f2c'], ice: 'cubes', deco: ['mint', 'orange', 'nutmeg'] },
  'french-75': { fill: ['#faf0bd', '#efdb88'], bubbles: true, deco: ['lemonSlice'] },
}
