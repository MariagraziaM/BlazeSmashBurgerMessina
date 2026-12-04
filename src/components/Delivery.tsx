import { useRef, type CSSProperties } from 'react'
import { ArrowUpRight, Phone } from 'lucide-react'
import { fullAddress, site } from '../data/site'
import { useMotion } from '../hooks/useMotion'
import './Delivery.css'

export function Delivery() {
  const ref = useRef<HTMLElement>(null)

  useMotion(ref, ({ gsap }) => {
    gsap.from('.delivery__head > *', {
      y: 40,
      opacity: 0,
      stagger: 0.08,
      scrollTrigger: { trigger: '.delivery__head', start: 'top 82%' },
    })
    gsap.from('.delivery__link', {
      xPercent: -6,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      scrollTrigger: { trigger: '.delivery__list', start: 'top 85%' },
    })
  })

  return (
    <section id="ordina" ref={ref} className="delivery" aria-labelledby="delivery-title">
      <div className="wrap">
        <header className="delivery__head">
          <p className="eyebrow">Delivery</p>
          <h2 id="delivery-title" className="delivery__title display">
            Lo smash, <span>a casa tua.</span>
          </h2>
          <p className="delivery__intro">Ordina Blaze Messina sulla tua app preferita.</p>
        </header>

        <ul className="delivery__list">
          {site.delivery.map((d, i) => (
            <li key={d.id}>
              <a
                className="delivery__link"
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ '--brand': d.color, '--brand-ink': d.ink } as CSSProperties}
              >
                <span className="delivery__num" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="delivery__name display">{d.name}</span>
                <span className="delivery__cta">
                  Ordina su {d.name}
                  <span className="visually-hidden"> (si apre in una nuova scheda)</span>
                </span>
                <span className="delivery__arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="delivery__pickup">
          <p>
            <strong>Preferisci l’asporto?</strong> Chiama e passa a ritirare in {fullAddress}.
          </p>
          <a className="btn btn--ghost" href={site.phone.href}>
            <Phone aria-hidden="true" /> {site.phone.display}
          </a>
        </div>
      </div>
    </section>
  )
}
