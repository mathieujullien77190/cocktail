import type { Score } from '@/helpers/stats'
import type { Wait } from '@/helpers/wait'
import type { Order, Party, Rating, Recipe } from '@/types'

export type Guest = { name: string }

export type EntryProps = { guest: Guest; problem?: string; /** Faux si la connexion n'a pas marché. */ onEnter: (guest: Guest) => Promise<boolean> }

export type MenuProps = { uid: string; guest: Guest; /** Retour à l'entrée, avec la raison. */ onLeave: (problem: string) => void; onLogout: () => void }

export type NameProps = { guest: Guest; onLogout: () => void }

export type CardProps = NameProps & { party: Party }

export type DrinkProps = { recipe: Recipe; score?: Score; /** Attente estimée ; absente quand on ne peut pas commander. */ wait?: Wait; /** Pourquoi on ne peut rien commander pour l'instant. */ blocked?: string; /** Pourquoi il est en gris. */ refused?: string; /** Pas pour cette personne : bouton en gris, sans un mot. */ forbidden?: boolean; /** À débloquer : ce qu'il manque, dit quand on veut commander. */ locked?: string; /** Absent : commandes désactivées, pas de bouton. */ onOrder?: () => void }

export type MineProps = { title: string; orders: Order[]; /** Tout ce que le bar a à faire. */ queue: Order[]; ratings: Rating[]; onCancel: (id: string) => void; /** « Je l'ai » : signale le verre servi. */ onGot: (id: string) => void; /** Absent : ces verres ne se notent pas ici. */ onRate?: (order: Order, stars: number) => void }

export type SkipProps = { order: Order; /** Tout ce que le bar a à faire. */ queue: Order[]; /** Reçoit le mot drôle à montrer. */ onPay: (joke: string) => void }

/** `party` : absente tant que l'invité n'est pas entré. `all` : tout ce qui est commandé à ce pseudo. */
export type PartyView = { party?: Party; all: Order[]; queue: Order[]; helped: Order[]; ratings?: Rating[]; member: boolean; live: boolean; problem?: string; setProblem: (text?: string) => void }
