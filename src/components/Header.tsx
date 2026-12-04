import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight, Phone, X } from 'lucide-react'
import { fullAddress, navItems, site } from '../data/site'
import './Header.css'

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // Stato dell'header in base allo scroll (passive, throttled con rAF)
  useEffect(() => {
    let lastY = window.scrollY
    let ticking = false
    const update = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      setHidden(y > 480 && y > lastY + 4)
      if (y < lastY - 4 || y < 480) setHidden(false)
      lastY = y
      ticking = false
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.header = hidden && !open ? 'hidden' : 'shown'
  }, [hidden, open])

  const close = useCallback((restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) toggleRef.current?.focus()
  }, [])

  // Menu mobile: blocco scroll, Escape, focus trap
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    root.classList.add('menu-open')
    const panel = panelRef.current
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])
    focusables()[0]?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== 'Tab') return
      const items = [toggleRef.current, ...focusables()].filter(Boolean) as HTMLElement[]
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    const mq = window.matchMedia('(min-width: 960px)')
    const onMq = () => mq.matches && close(false)
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      root.classList.remove('menu-open')
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open, close])

  return (
    <header
      className={`site-header${scrolled ? ' is-scrolled' : ''}${hidden && !open ? ' is-hidden' : ''}${open ? ' is-open' : ''}`}
    >
      <div className="site-header__bar wrap">
        <a href="#home" className="site-header__logo" aria-label="Blaze Messina, torna all’inizio" onClick={() => setOpen(false)}>
          <img src="/mark-cream.svg" alt="" width={301} height={294} />
          <span className="site-header__wordmark" aria-hidden="true">
            <span>Blaze</span>
            <span>Messina</span>
          </span>
        </a>

        <nav className="site-header__nav" aria-label="Navigazione principale">
          <ul>
            {navItems.map((item, i) => (
              <li key={item.id}>
                <a href={`#${item.id}`}>
                  <span className="site-header__num" aria-hidden="true">
                    0{i + 1}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-header__actions">
          <a className="btn site-header__cta" href="#ordina">
            Ordina ora
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="site-header__toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Chiudi il menu' : 'Apri il menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? (
              <X aria-hidden="true" />
            ) : (
              <span className="site-header__burger" aria-hidden="true">
                <span />
                <span />
              </span>
            )}
          </button>
        </div>
      </div>

      <div
        ref={panelRef}
        id="mobile-menu"
        className="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu di navigazione"
        hidden={!open}
      >
        <nav aria-label="Navigazione mobile">
          <ul className="mobile-menu__list">
            {navItems.map((item, i) => (
              <li key={item.id} style={{ '--i': i } as CSSProperties}>
                <a href={`#${item.id}`} onClick={() => close(false)}>
                  <span className="mobile-menu__num">0{i + 1}</span>
                  <span className="display">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mobile-menu__footer">
          <a className="btn" href="#ordina" onClick={() => close(false)}>
            Ordina ora <ArrowUpRight aria-hidden="true" />
          </a>
          <a className="mobile-menu__phone" href={site.phone.href}>
            <Phone aria-hidden="true" /> {site.phone.display}
          </a>
          <p className="mobile-menu__address">{fullAddress}</p>
        </div>
      </div>
    </header>
  )
}
