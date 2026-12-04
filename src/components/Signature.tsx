import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { formatPrice, minPrice, productById, signatures, type Product } from '../data/menu'
import { site } from '../data/site'
import { loadMotion, prefersReducedMotion } from '../lib/motion'
import { useMotion } from '../hooks/useMotion'
import { Picture } from './Picture'
import './Signature.css'

interface Slide {
  product: Product
  tagline: string
  word: string
}

const slides: Slide[] = signatures.flatMap((s) => {
  const product = productById(s.productId)
  return product ? [{ product, tagline: s.tagline, word: s.word }] : []
})

const pad = (n: number) => String(n).padStart(2, '0')

interface SignatureProps {
  onOpenProduct: (id: string) => void
}

export function Signature({ onOpenProduct }: SignatureProps) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([])
  const firstRender = useRef(true)
  const pointer = useRef<{ x: number; y: number; id: number } | null>(null)

  const slide = slides[index]
  const total = slides.length

  const go = useCallback(
    (next: number, dir?: 1 | -1) => {
      const target = (next + total) % total
      if (target === index) return
      setDirection(dir ?? (target > index ? 1 : -1))
      setIndex(target)
    },
    [index, total],
  )

  // Transizione cinematografica al cambio burger
  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const stage = stageRef.current
    if (!stage || prefersReducedMotion()) return
    let cancelled = false
    let kill: (() => void) | undefined
    loadMotion().then(({ gsap }) => {
      if (cancelled) return
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'blaze' } })
        tl.fromTo(
          '.sig__img',
          { xPercent: 18 * direction, rotate: 4 * direction, scale: 0.92, opacity: 0 },
          { xPercent: 0, rotate: 0, scale: 1, opacity: 1, duration: 1.0 },
          0,
        )
          .fromTo('.sig__word', { xPercent: -10 * direction, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.1 }, 0)
          .fromTo('.sig__name-line > span', { yPercent: 105 }, { yPercent: 0, duration: 0.8, ease: 'smash', stagger: 0.06 }, 0.05)
          .fromTo('.sig__reveal', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05 }, 0.2)
      }, stage)
      kill = () => ctx.revert()
    })
    return () => {
      cancelled = true
      kill?.()
    }
  }, [index, direction])

  // Precarica il burger successivo e precedente
  useEffect(() => {
    for (const i of [index + 1, index - 1]) {
      const a = slides[(i + total) % total].product.image
      if (!a) continue
      const im = new Image()
      im.src = `${a.base}-800.webp`
    }
  }, [index, total])

  useMotion(sectionRef, ({ gsap }) => {
    gsap.from('.sig__head [data-reveal-item]', {
      y: 40,
      opacity: 0,
      stagger: 0.08,
      scrollTrigger: { trigger: '.sig__head', start: 'top 80%' },
    })
  })

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % total
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + total) % total
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = total - 1
    if (next === null) return
    e.preventDefault()
    go(next, next > i ? 1 : -1)
    tabsRef.current[next]?.focus()
  }

  // Swipe touch/penna sull'immagine
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return
    pointer.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
  }
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current
    pointer.current = null
    if (!p || p.id !== e.pointerId) return
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) go(index + 1, 1)
      else go(index - 1, -1)
    }
  }

  const words = slide.product.name.split(' ')
  const nameLines = words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : words

  return (
    <section id="signature" ref={sectionRef} className="sig" aria-labelledby="sig-title">
      <div className="wrap">
        <header className="sig__head">
          <p className="eyebrow" data-reveal-item>
            Signature burgers
          </p>
          <h2 id="sig-title" className="sig__title display" data-reveal-item>
            Sei modi di dire <em>smash.</em>
          </h2>
          <p className="sig__intro" data-reveal-item>
            Una sola regola: Angus Picanha schiacciato sulla piastra. Il resto è carattere.
          </p>
        </header>

        <div
          className="sig__carousel"
          role="region"
          aria-roledescription="carosello"
          aria-label="Burger signature"
        >
          <div className="sig__tabs" role="tablist" aria-label="Scegli il burger">
            {slides.map((s, i) => (
              <button
                key={s.product.id}
                ref={(el) => {
                  tabsRef.current[i] = el
                }}
                type="button"
                role="tab"
                id={`sig-tab-${s.product.id}`}
                aria-selected={i === index}
                aria-controls="sig-panel"
                tabIndex={i === index ? 0 : -1}
                className="sig__tab"
                onClick={() => go(i)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                <span className="sig__tab-num">{pad(i + 1)}</span>
                <span className="sig__tab-name">{s.product.name}</span>
              </button>
            ))}
          </div>

          <div
            ref={stageRef}
            id="sig-panel"
            className="sig__stage"
            role="tabpanel"
            aria-labelledby={`sig-tab-${slide.product.id}`}
            aria-live="polite"
          >
            <div className="sig__visual" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (pointer.current = null)}>
              <span className="sig__word display" aria-hidden="true" style={{ '--len': slide.word.length } as CSSProperties}>
                {slide.word}
              </span>
              {slide.product.image && (
                <Picture
                  key={slide.product.id}
                  asset={slide.product.image}
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  className="sig__img"
                  alt={`${slide.product.name}: ${slide.product.ingredients?.slice(1).join(', ')}`}
                  draggable={false}
                />
              )}
            </div>

            <div className="sig__info">
              <p className="sig__count" aria-hidden="true">
                <span>{pad(index + 1)}</span> / {pad(total)}
              </p>
              <h3 className="sig__name display">
                {nameLines.map((line, i) => (
                  <span key={`${slide.product.id}-${i}`} className="sig__name-line">
                    <span>{line}</span>
                  </span>
                ))}
              </h3>
              <p className="sig__tagline sig__reveal">{slide.tagline}</p>
              <ol className="sig__ingredients sig__reveal" aria-label="Ingredienti">
                {slide.product.ingredients?.map((ing, i) => (
                  <li key={ing}>
                    <span aria-hidden="true">{pad(i + 1)}</span>
                    {ing}
                  </li>
                ))}
              </ol>
              <div className="sig__foot sig__reveal">
                {site.showPrices && (
                  <p className="sig__price">
                    <span>da</span> {formatPrice(minPrice(slide.product))}
                    <small>prezzo delivery</small>
                  </p>
                )}
                <div className="sig__actions">
                  <button type="button" className="btn btn--dark" onClick={() => onOpenProduct(slide.product.id)}>
                    Dettagli e varianti
                  </button>
                  <a className="btn btn--outline-dark" href="#ordina">
                    Ordina <ArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="sig__controls">
            <button type="button" className="sig__arrow" onClick={() => go(index - 1, -1)} aria-label="Burger precedente">
              <ArrowLeft aria-hidden="true" />
            </button>
            <div className="sig__progress" aria-hidden="true">
              <span style={{ transform: `scaleX(${(index + 1) / total})` }} />
            </div>
            <button type="button" className="sig__arrow" onClick={() => go(index + 1, 1)} aria-label="Burger successivo">
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
