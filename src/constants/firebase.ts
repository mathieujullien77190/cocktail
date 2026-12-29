import type { FirebaseOptions } from 'firebase/app'

/**
 * Configuration web du projet Firebase, à copier de la console. Elle est faite pour être publique :
 * ce sont les règles (`firestore.rules`) qui protègent les données. Jamais de clé de service ici.
 * `null` : les pages de commande disent qu'elles ne sont pas encore ouvertes.
 */
export const FIREBASE_CONFIG: FirebaseOptions | null = {
  apiKey: 'AIzaSyA0KhMohOjr5jD__-EIJgSSRCg-mg2TisI',
  authDomain: 'cocktail-1a1d8.firebaseapp.com',
  projectId: 'cocktail-1a1d8',
  appId: '1:577775671001:web:7cfb8e3141daeea09850c8',
}

/** En développement, tout reste dans la fausse base locale (`npm run emulators`). */
export const ORDERS_READY = import.meta.env.DEV || FIREBASE_CONFIG !== null
