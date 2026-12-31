import { useEffect, useMemo, useState } from 'react'
import { lengthOf, sceneAt, scenesOf } from './script'
import { Stage } from './Stage'
import type { MovieProps } from './types'

/** La recette en film, sur tout l'écran : elle tourne en boucle, un clic n'importe où la ferme. */
export const Movie = ({ recipe, onClose }: MovieProps) => {
  const scenes = useMemo(() => scenesOf(recipe), [recipe])
  const [time, setTime] = useState(0)
  useEffect(() => {
    let start: number | undefined
    const tick = (now: number) => {
      start ??= now
      setTime((now - start) / 1000)
      frame = requestAnimationFrame(tick)
    }
    let frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])
  const { index, part } = sceneAt(scenes, time)
  const total = lengthOf(scenes)
  return (
    <button type="button" className="movie" aria-label="Fermer le film" autoFocus onClick={onClose} onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}>
      <b>{recipe.name}</b>
      <Stage recipe={recipe} scenes={scenes} index={index} part={part} />
      <span className="caption">{scenes[index].text}</span>
      <span className="bar"><i style={{ width: `${((time % total) / total) * 100}%` }} /></span>
    </button>
  )
}
