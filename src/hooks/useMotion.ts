import { useEffect, type DependencyList, type RefObject } from 'react'
import { loadMotion, prefersReducedMotion, type MotionKit } from '../lib/motion'

type Setup = (kit: MotionKit, scope: HTMLElement) => void | (() => void)

/**
 * Esegue animazioni GSAP dentro un gsap.context legato a `scope`.
 * Tutto (tween, ScrollTrigger, listener restituiti) viene ripulito
 * allo smontaggio. Non fa nulla con prefers-reduced-motion attivo.
 */
export function useMotion(scope: RefObject<HTMLElement | null>, setup: Setup, deps: DependencyList = []): void {
  useEffect(() => {
    const el = scope.current
    if (!el || prefersReducedMotion()) return
    let disposed = false
    let revert: (() => void) | undefined

    loadMotion()
      .then((kit) => {
        if (disposed) return
        let extra: void | (() => void)
        const ctx = kit.gsap.context(() => {
          extra = setup(kit, el)
        }, el)
        revert = () => {
          if (typeof extra === 'function') extra()
          ctx.revert()
        }
      })
      .catch(() => {
        /* Senza GSAP il sito resta completo e statico */
      })

    return () => {
      disposed = true
      revert?.()
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- dipendenze passate dal chiamante
  }, deps)
}
