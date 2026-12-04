import { useRef } from 'react'
import { ArrowUpRight, MapPin, Navigation, Phone } from 'lucide-react'
import { brandImages } from '../data/images'
import { site } from '../data/site'
import { useMotion } from '../hooks/useMotion'
import { Picture } from './Picture'
import './Locale.css'

const ringText = `${site.address.street} · ${site.address.postalCode} ${site.address.city} · Let’s smash · `

export function Locale() {
  const ref = useRef<HTMLElement>(null)

  useMotion(ref, ({ gsap }) => {
    gsap.from('.locale__title-line > span', {
      yPercent: 105,
      duration: 1,
      ease: 'smash',
      stagger: 0.1,
      scrollTrigger: { trigger: '.locale__title', start: 'top 82%' },
    })
    gsap.from('.locale__info > *', {
      y: 32,
      opacity: 0,
      stagger: 0.07,
      scrollTrigger: { trigger: '.locale__info', start: 'top 85%' },
    })
    gsap.fromTo(
      '.locale__strip img',
      { yPercent: -8 },
      { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.locale__strip', start: 'top bottom', end: 'bottom top', scrub: true } },
    )
  })

  const lat = site.geo.lat.toFixed(4)
  const lng = site.geo.lng.toFixed(4)

  return (
    <section id="locale" ref={ref} className="locale" aria-labelledby="locale-title">
      <div className="locale__hero on-blaze">
        <div className="wrap">
          <p className="eyebrow">Il locale</p>
          <h2 id="locale-title" className="locale__title display">
            <span className="locale__title-line">
              <span>Messina,</span>
            </span>
            <span className="locale__title-line locale__title-line--out">
              <span>let’s smash.</span>
            </span>
          </h2>
        </div>
      </div>

      <div className="locale__body wrap">
        <div className="locale__info">
          <p className="locale__lead">
            Il nostro indirizzo in città: passa a ritirare il tuo ordine o fatti portare lo smash direttamente a casa.
          </p>

          <dl className="locale__facts">
            <div>
              <dt>Indirizzo</dt>
              <dd>
                {site.address.street}
                <br />
                {site.address.postalCode} {site.address.city}
              </dd>
            </div>
            <div>
              <dt>Telefono</dt>
              <dd>
                <a href={site.phone.href}>{site.phone.international}</a>
              </dd>
            </div>
            <div>
              <dt>Servizi</dt>
              <dd>{site.services.join(' · ')}</dd>
            </div>
            {site.showOpeningHours && (
              <div>
                <dt>Orari</dt>
                <dd>
                  {site.openingHours.map((o) => (
                    <span key={o.days} className="locale__hours">
                      <span>{o.days}</span> {o.hours}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>

          <div className="locale__actions">
            <a className="btn" href={site.maps.directions} target="_blank" rel="noopener noreferrer">
              <Navigation aria-hidden="true" /> Come arrivare
              <span className="visually-hidden"> (Google Maps, nuova scheda)</span>
            </a>
            <a className="btn btn--ghost" href={site.phone.href}>
              <Phone aria-hidden="true" /> Chiama
            </a>
            <a className="btn btn--ghost" href="#ordina">
              Ordina <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <a
          className="locale__map"
          href={site.maps.place}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg className="locale__ring" viewBox="0 0 400 400" aria-hidden="true">
            <defs>
              <path id="locale-ring-path" d="M200,200 m-168,0 a168,168 0 1,1 336,0 a168,168 0 1,1 -336,0" />
            </defs>
            <text>
              <textPath href="#locale-ring-path" textLength="1050">
                {ringText.toUpperCase()}
              </textPath>
            </text>
          </svg>
          <span className="locale__grid" aria-hidden="true" />
          <span className="locale__pin" aria-hidden="true">
            <MapPin />
          </span>
          <span className="locale__coords" aria-hidden="true">
            <span>{lat}° N</span>
            <span>{lng}° E</span>
          </span>
          <span className="locale__open">
            Apri in Maps <ArrowUpRight aria-hidden="true" />
            <span className="visually-hidden">
              : {site.address.street}, {site.address.city} (nuova scheda)
            </span>
          </span>
        </a>
      </div>

      <figure className="locale__strip">
        <Picture asset={brandImages.counter} sizes="100vw" alt="" />
        <figcaption className="wrap">
          <span className="display">Let’s smash!</span>
          <span>Lo stile Blaze: piastrelle nere, luce calda e l’insegna con il motto del marchio.</span>
        </figcaption>
      </figure>
    </section>
  )
}
