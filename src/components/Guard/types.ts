import type { ReactNode } from 'react'

export type GuardProps = { children: ReactNode }
export type GuardState = { /** L'affichage a planté. */ crashed: boolean; /** Une erreur que personne n'a traitée, la page tient encore. */ odd: boolean }
