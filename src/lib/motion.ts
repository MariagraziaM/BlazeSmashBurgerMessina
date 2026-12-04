import type { gsap as GsapType } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'

export type Gsap = typeof GsapType
export type ST = typeof ScrollTriggerType

export interface MotionKit {
  gsap: Gsap
  ScrollTrigger: ST
}

/**
 * Motion system
 * - micro: 150–250 ms (hover, stati dei controlli) → gestito in CSS
 * - reveal: 500–800 ms con stagger contenuto
 * - cinematic: solo hero e cambio burger nello showcase
 */
export const DUR = { micro: 0.2, reveal: 0.7, cinematic: 1.1 } as const

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

let kit: Promise<MotionKit> | null = null

/** Carica GSAP + ScrollTrigger in un chunk separato, una sola volta. */
export function loadMotion(): Promise<MotionKit> {
  if (!kit) {
    kit = Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('gsap/CustomEase')]).then(
      ([g, st, ce]) => {
        const { gsap } = g
        gsap.registerPlugin(st.ScrollTrigger, ce.CustomEase)
        // Easing della casa: uscita rapida, atterraggio morbido (come una spatola che preme)
        ce.CustomEase.create('blaze', 'M0,0 C0.16,0.84 0.3,1 1,1')
        ce.CustomEase.create('smash', 'M0,0 C0.7,0 0.2,1 1,1')
        gsap.defaults({ ease: 'blaze', duration: DUR.reveal })
        return { gsap, ScrollTrigger: st.ScrollTrigger }
      },
    )
  }
  return kit
}
