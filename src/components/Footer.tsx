import { ArrowUp } from 'lucide-react'
import { navItems, site } from '../data/site'
import './Footer.css'

const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer" aria-labelledby="footer-title">
      <h2 id="footer-title" className="visually-hidden">
        Informazioni e contatti
      </h2>
      <div className="wrap footer__top">
        <a href="#home" className="footer__logo" aria-label="Blaze Premium Smash Burgers, torna all’inizio">
          <img src="/logo-cream.svg" alt="" width={302} height={357} loading="lazy" />
        </a>

        <nav className="footer__col" aria-label="Navigazione footer">
          <h3 className="footer__label">Esplora</h3>
          <ul>
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`}>{n.label}</a>
              </li>
            ))}
            <li>
              <a href="#ordina">Ordina</a>
            </li>
          </ul>
        </nav>

        <div className="footer__col">
          <h3 className="footer__label">Contatti</h3>
          <address>
            <a href={site.maps.place} target="_blank" rel="noopener noreferrer">
              {site.address.street}
              <br />
              {site.address.postalCode} {site.address.city}
              <span className="visually-hidden"> (Google Maps, nuova scheda)</span>
            </a>
            <a href={site.phone.href}>{site.phone.international}</a>
          </address>
        </div>

        <div className="footer__col">
          <h3 className="footer__label">Ordina online</h3>
          <ul>
            {site.delivery.map((d) => (
              <li key={d.id}>
                <a href={d.url} target="_blank" rel="noopener noreferrer">
                  {d.name}
                  <span className="visually-hidden"> (nuova scheda)</span>
                </a>
              </li>
            ))}
          </ul>
          {site.social.length > 0 && (
            <>
              <h3 className="footer__label footer__label--spaced">Seguici</h3>
              <ul>
                {site.social.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <p className="footer__mega display" aria-hidden="true">
        Let’s smash!
      </p>

      <div className="wrap footer__bottom">
        <p>
          © {year} {site.localName}
        </p>
        <a href="#home" className="footer__top-link">
          Torna su <ArrowUp aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}
