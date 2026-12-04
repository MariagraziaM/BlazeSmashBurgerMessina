import { useRef } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { brandImages } from '../data/images'
import { site } from '../data/site'
import { useMotion } from '../hooks/useMotion'
import { Picture } from './Picture'
import './Hero.css'

export function Hero() {
  const ref = useRef<HTMLElement>(null)

  // Parallasse sottile, legata allo scroll nativo (nessun hijacking)
  useMotion(ref, ({ gsap }, el) => {
    const trigger = { trigger: el, start: 'top top', end: 'bottom top', scrub: true }
    gsap.fromTo('.hero__media img', { yPercent: 0, scale: 1 }, { yPercent: 10, scale: 1.14, ease: 'none', scrollTrigger: trigger })
    gsap.to('.hero__title', { yPercent: -28, ease: 'none', scrollTrigger: trigger })
    gsap.to('.hero__rail, .hero__cue', { opacity: 0, ease: 'none', scrollTrigger: { ...trigger, end: '30% top' } })
  })

  return (
    <section id="home" ref={ref} className="hero grain" aria-labelledby="hero-title">
      <div className="hero__media">
        <Picture
          asset={brandImages.hero}
          portrait={{ asset: brandImages.heroPortrait, media: '(max-width: 900px) and (orientation: portrait)', sizes: '100vw' }}
          sizes="100vw"
          priority
        />
      </div>
      <div className="hero__shade" aria-hidden="true" />

      <div className="hero__content wrap">
        <p className="hero__kicker">
          <span className="hero__dot" aria-hidden="true" />
          Premium Smash Burger · Messina
        </p>

        <h1 id="hero-title" className="hero__title display">
          <span className="hero__line">
            <span>Feel the</span>
          </span>
          <span className="hero__line hero__line--accent">
            <span>Smash.</span>
          </span>
          <span className="visually-hidden"> Blaze, smash burger a Messina</span>
        </h1>

        <div className="hero__bottom">
          <p className="hero__lead">
            Croccante fuori.
            <br />
            Succoso dentro.
          </p>
          <div className="hero__ctas">
            <a className="btn" href="#menu">
              Esplora il menu <ArrowDown aria-hidden="true" />
            </a>
            <a className="btn btn--ghost" href="#ordina">
              Ordina ora <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="hero__rail" aria-hidden="true">
        <span>Angus Picanha</span>
        <span className="hero__rail-sep" />
        <span>{site.address.street}</span>
      </div>

      <a className="hero__cue" href="#signature" aria-label="Scorri ai burger signature">
        <span>Scorri</span>
        <span className="hero__cue-line" aria-hidden="true" />
      </a>
    </section>
  )
}
