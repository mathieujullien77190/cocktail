import { CODE_LETTERS, CODE_SIZE } from '@/constants'

/** Code tapé ou venu du lien : en majuscules, sans espace ni tiret. */
export const codeFrom = (text: string): string =>
  [...text.toUpperCase()].filter((c) => CODE_LETTERS.includes(c)).join('').slice(0, CODE_SIZE)
