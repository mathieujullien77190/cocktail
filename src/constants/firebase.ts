import type { FirebaseOptions } from 'firebase/app'

/**
 * Configuration web du projet Firebase, à copier de la console. Elle est faite pour être publique :
 * ce sont les règles (`firestore.rules`) qui protègent les données. Jamais de clé de service ici.
 * Vide : les pages de commande disent qu'elles ne sont pas encore ouvertes.
 */
export const FIREBASE_CONFIG: FirebaseOptions | null = null

/** En développement, tout reste dans la fausse base locale (`npm run emulators`). */
export const ORDERS_READY = import.meta.env.DEV || FIREBASE_CONFIG !== null
