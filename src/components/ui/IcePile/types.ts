export type IcePileProps = { count: number; /** Glaçons prévus : avec autant, le tas arrive presque en haut de la page. */ full: number }

/** Place derrière la page, en pixels. */
export type Room = { width: number; height: number }

/** Un glaçon du tas : son coin, compté depuis le bas, et son inclinaison. */
export type Cube = { x: number; y: number; turn: number }
