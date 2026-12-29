import { INGREDIENTS } from '@/constants'
import type { StockProps } from './types'

export const Stock = ({ stock, onStock }: StockProps) => (
  <section id="reserve">
    <h2>Déjà chez toi</h2>
    <p className="muted">Ce que tu notes ici est retiré des courses. Le Noilly Prat et le Bombay sont estimés d’après une photo : corrige-les.</p>
    <div className="stock">
      {INGREDIENTS.map(({ id, name, unit }) => (
        <label key={id} className={stock[id] ? 'on' : ''}>
          <span>{name}</span>
          <input
            type="number" min="0" step="any" inputMode="decimal" placeholder="0" value={stock[id] || ''}
            onChange={(e) => onStock(id, Math.max(0, Number(e.target.value) || 0))}
          />
          <small>{unit}</small>
        </label>
      ))}
    </div>
  </section>
)
