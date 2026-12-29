import { STATUS } from '@/constants'
import type { BadgeProps } from './types'

export const Badge = ({ status }: BadgeProps) => <span className={`badge ${status}`}>{STATUS[status]}</span>
