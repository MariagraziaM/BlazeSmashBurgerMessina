import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Phone, Plus } from 'lucide-react'
import { categories, formatPrice, minPrice, products, type CategoryId } from '../data/menu'
import { site } from '../data/site'
import { loadMotion, prefersReducedMotion } from '../lib/motion'
import { useMotion } from '../hooks/useMotion'
import { Picture } from './Picture'
import './Menu.css'

interface MenuProps {
  onOpenProduct: (id: string) => void
}

export function Menu({ onOpenProduct }: MenuProps) {
  const [active, setActive] = useState<CategoryId>('smash')
  const ref = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const available = useMemo(() => categories.filter((c) => products.some((p) => p.category === c.id)), [])
  const items = useMemo(() => products.filter((p) => p.category === active), [active])
  const category = available.find((c) => c.id === active) ?? available[0]

  const select = (id: CategoryId) => {
    if (id === active) return
    setActive(id)
    // Transizione morbida della lista (solo transform/opacity)
    if (prefersReducedMotion()) return
    requestAnimationFrame(() => {
      loadMotion().then(({ gsap }) => {
        const rows = listRef.current?.querySelectorAll('.menu__item')
        if (!rows?.length) return
        gsap.fromTo(rows, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.035, overwrite: true })
      })
    })
  }

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = available.length
    let next: number | null = null
    if (e.key === 'ArrowRight') next = (i + 1) % n
    if (e.key === 'ArrowLeft') next = (i - 1 + n) % n
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = n - 1
    if (next === null) return
    e.preventDefault()
    select(available[next].id)
    tabRefs.current[next]?.focus()
  }

  useMotion(ref, ({ gsap }) => {
    gsap.from('.menu__head [data-reveal-item]', {
      y: 40,
      opacity: 0,
      stagger: 0.08,
      scrollTrigger: { trigger: '.menu__head', start: 'top 80%' },
    })
  })

  return (
    <section id="menu" ref={ref} className="menu" aria-labelledby="menu-title">
      <div className="wrap">
        <header className="menu__head">
          <p className="eyebrow" data-reveal-item>
            Il menu
          </p>
          <h2 id="menu-title" className="menu__title display" data-reveal-item>
            Scegli. <span>Ordina.</span> Smash.
          </h2>
        </header>

        <div className="menu__filters" role="tablist" aria-label="Categorie del menu">
          {available.map((c, i) => {
            const count = products.filter((p) => p.category === c.id).length
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`menu-tab-${c.id}`}
                aria-selected={c.id === active}
                aria-controls="menu-panel"
                tabIndex={c.id === active ? 0 : -1}
                className="menu__filter"
                onClick={() => select(c.id)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {c.label}
                <sup>{count}</sup>
              </button>
            )
          })}
        </div>

        <div ref={listRef} id="menu-panel" role="tabpanel" aria-labelledby={`menu-tab-${category.id}`} className="menu__panel">
          <div className="menu__panel-head">
            <h3 className="menu__cat display">{category.label}</h3>
            <p className="menu__kicker">{category.kicker}</p>
          </div>

          <ul className={`menu__list${items.some((p) => p.image) ? ' has-media' : ''}`}>
            {items.map((p, i) => (
              <li key={p.id} className="menu__item">
                <button type="button" className="menu__row" onClick={() => onOpenProduct(p.id)} aria-haspopup="dialog">
                  <span className="menu__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {p.image ? (
                    <span className="menu__thumb">
                      <Picture asset={p.image} sizes="(min-width: 760px) 160px, 112px" alt="" />
                    </span>
                  ) : null}
                  <span className="menu__body">
                    <span className="menu__name">{p.name}</span>
                    {(p.ingredients || p.note) && (
                      <span className="menu__desc">{p.ingredients ? p.ingredients.join(', ') : p.note}</span>
                    )}
                    {p.variants.length > 1 && (
                      <span className="menu__variants">
                        {[...new Set(p.variants.map((v) => v.label.replace(/^Menù.*/, 'Menù')))].join(' · ')}
                      </span>
                    )}
                  </span>
                  {site.showPrices && (
                    <span className="menu__price">
                      {p.variants.length > 1 && <small>da</small>}
                      {formatPrice(minPrice(p))}
                    </span>
                  )}
                  <span className="menu__plus" aria-hidden="true">
                    <Plus />
                  </span>
                  <span className="visually-hidden">, apri dettagli</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <footer className="menu__foot">
          <p>
            {site.showPrices && 'I prezzi possono variare in base al canale di ordinazione. '}
            Il formato menù include patatine fritte e una bibita 33 cl a scelta. Per allergeni e intolleranze chiedi al personale prima di ordinare.
          </p>
          <div className="menu__foot-actions">
            <a className="btn btn--dark" href="#ordina">
              Ordina a domicilio
            </a>
            <a className="btn btn--outline-dark" href={site.phone.href}>
              <Phone aria-hidden="true" /> {site.phone.display}
            </a>
          </div>
        </footer>
      </div>
    </section>
  )
}
