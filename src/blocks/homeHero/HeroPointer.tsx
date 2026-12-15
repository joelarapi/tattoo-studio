'use client'

import { useEffect } from 'react'

/** One pointer listener updates the parallax variables for all decorative layers. */
export function HeroPointer({ target }: { target: string }) {
  useEffect(() => {
    const hero = document.getElementById(target)
    const motion = matchMedia(
      '(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    )
    if (!hero || !motion.matches) return

    let frame = 0
    let x = 0
    let y = 0
    let tilt = 0
    const apply = () => {
      frame = 0
      hero.style.setProperty('--mx', x.toFixed(3))
      hero.style.setProperty('--my', y.toFixed(3))
      hero.style.setProperty('--tilt', String(tilt))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    const move = (event: PointerEvent) => {
      const box = hero.getBoundingClientRect()
      const fraction = (event.clientX - box.left) / box.width
      x = (fraction - 0.5) * 2
      y = ((event.clientY - box.top) / box.height - 0.5) * 2
      tilt = fraction > 0.25 && fraction < 0.75 ? 1 : 0
      schedule()
    }
    const leave = () => {
      x = y = tilt = 0
      schedule()
    }
    hero.addEventListener('pointermove', move)
    hero.addEventListener('pointerleave', leave)
    return () => {
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(frame)
      hero.style.removeProperty('--mx')
      hero.style.removeProperty('--my')
      hero.style.removeProperty('--tilt')
    }
  }, [target])

  return null
}
