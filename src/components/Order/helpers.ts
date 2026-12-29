import { CODE_SIZE } from '@/constants'

/** Code venu du lien ou gardé : quatre chiffres, sinon rien. */
export const codeFrom = (text: string): string =>
  text.replace(/^#/, '').match(new RegExp(`^\\d{${CODE_SIZE}}$`))?.[0] ?? ''
