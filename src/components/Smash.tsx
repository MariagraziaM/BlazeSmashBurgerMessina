import { useEffect, useRef, useState, type ReactNode } from 'react'
import { brandImages } from '../data/images'
import { site } from '../data/site'
import { useMotion } from '../hooks/useMotion'
import { Picture } from './Picture'
import { PressGraphic } from './PressGraphic'
import './Smash.css'

interface Step {
  id: string
  title: string
  text: string
  visual: (inline: boolean) => ReactNode
}

const steps: Step[] = [
  {
    id: 'pressa',
    title: 'Pressa',
    text: 'La carne di Angus Picanha tocca la piastra rovente e viene schiacciata con decisione: sottile, a contatto pieno con l’acciaio.',
    visual: () => <PressGraphic className="smash__svg" />,
  },
  {
    id: 'crosta',
    title: 'Crosta',
    text: 'Il calore diretto caramella la superficie. Si forma la crosta scura e croccante, quella che si sente al primo morso.',
    visual: (inline) => (
      <Picture asset={brandImages.crust} sizes={inline ? '100vw' : '(min-width: 1024px) 45vw, 100vw'} className="smash__photo" />
    ),
  },
  {
    id: 'bun',
    title: 'Cheddar & bun',
    text: 'Il cheddar fonde sulla carne ancora calda, poi tutto finisce nel bun preparato secondo le ricette Blaze, con un mix di farine scelto dal marchio.',
    visual: (inline) => (
      <Picture asset={brandImages.assembly} sizes={inline ? '100vw' : '(min-width: 1024px) 45vw, 100vw'} className="smash__photo" />
    ),
  },
]

const facts = [
  { value: 'Anni ’20', label: 'Del Novecento, quando lo smashing era una cottura molto diffusa' },
  { value: String(site.founded), label: 'L’anno di fondazione di Blaze' },
  { value: '100 g', label: 'Di Angus Picanha per ogni patty' },
  { value: '12', label: 'Varianti di smash burger nel menu del marchio' },
]

export function Smash() {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)

  // Step attivo: IntersectionObserver (funziona anche senza GSAP)
  useEffect(() => {
    const els = ref.current?.querySelectorAll<HTMLElement>('[data-step]')
    if (!els?.length) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  useMotion(ref, ({ gsap }, el) => {
    gsap.from('.smash__head [data-reveal-item]', {
      y: 48,
      opacity: 0,
      stagger: 0.1,
      scrollTrigger: { trigger: '.smash__head', start: 'top 78%' },
    })

    // Pressatura sincronizzata allo scroll del primo step (desktop e mobile)
    el.querySelectorAll<SVGSVGElement>('.smash__svg').forEach((svg) => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el.querySelector('[data-step="0"]') ?? svg, start: 'top 75%', end: 'center 40%', scrub: 0.6 },
      })
      tl.from(svg.querySelector('.press__spatula'), { y: -190, duration: 0.55, ease: 'smash' }, 0)
        .from(svg.querySelector('.press__patty'), { scaleX: 0.42, scaleY: 6.2, svgOrigin: '300 454', duration: 0.45, ease: 'smash' }, 0.25)
        .from(svg.querySelector('.press__crust'), { opacity: 0, duration: 0.2 }, 0.6)
        .from(svg.querySelectorAll('.press__waves path'), { opacity: 0, y: 24, stagger: 0.05, duration: 0.25 }, 0.55)
        .from(svg.querySelector('.press__glow'), { opacity: 0, duration: 0.4 }, 0.5)
    })

    gsap.utils.toArray<HTMLElement>('.smash__fact').forEach((f, i) => {
      gsap.from(f, { y: 40, opacity: 0, delay: i * 0.06, scrollTrigger: { trigger: f, start: 'top 88%' } })
    })

    gsap.utils.toArray<HTMLElement>('.smash__step-media .smash__photo img').forEach((img) => {
      gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  })

  return (
    <section id="smash" ref={ref} className="smash grain" aria-labelledby="smash-title">
      <div className="wrap">
        <header className="smash__head">
          <p className="eyebrow" data-reveal-item>
            Lo Smash
          </p>
          <h2 id="smash-title" className="smash__title display" data-reveal-item>
            La crosta fa <span>la differenza.</span>
          </h2>
          <p className="smash__intro" data-reveal-item>
            Lo smashing consiste nello schiacciare la carne sulla piastra fino a ottenere un incontro di croccantezza e
            succulenza. Una tecnica nata negli anni ’20 del Novecento e quasi dimenticata con l’arrivo dei burger
            surgelati, che Blaze ha riportato al centro della tavola.
          </p>
        </header>

        <div className="smash__grid">
          <div className="smash__sticky" aria-hidden="true">
            <div className="smash__frame">
              {steps.map((s, i) => (
                <div key={s.id} className={`smash__layer${i === active ? ' is-active' : ''}`}>
                  {s.visual(false)}
                </div>
              ))}
              <div className="smash__frame-index display">
                <span>0{active + 1}</span>/03
              </div>
            </div>
          </div>

          <ol className="smash__steps">
            {steps.map((s, i) => (
              <li key={s.id} className={`smash__step${i === active ? ' is-active' : ''}`} data-step={i}>
                <span className="smash__step-num display" aria-hidden="true">
                  0{i + 1}
                </span>
                <h3 className="smash__step-title display">{s.title}</h3>
                <p className="smash__step-text">{s.text}</p>
                <div className="smash__step-media">{s.visual(true)}</div>
              </li>
            ))}
          </ol>
        </div>

        <ul className="smash__facts" aria-label="Blaze in numeri">
          {facts.map((f) => (
            <li key={f.value} className="smash__fact">
              <span className="smash__fact-value display">{f.value}</span>
              <span className="smash__fact-label">{f.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
