import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { brandImages } from '../data/images'
import { site } from '../data/site'
import { loadMotion, prefersReducedMotion } from '../lib/motion'
import type { CinematicEngine, LabelPoint } from '../scene/engine'
import { Picture } from './Picture'
import './Cinema.css'

/** Ricetta mostrata nella scena (ingredienti reali di Blaze Smashed, dal basso). */
const LAYERS = [
  { name: 'Bun classic', role: 'Base' },
  { name: 'Salsa Blaze', role: 'Firma' },
  { name: 'Angus Picanha', role: 'Carne' },
  { name: 'Cheddar', role: 'Formaggio' },
  { name: 'Bacon', role: 'Croccante' },
  { name: 'Pulled pork', role: 'Cuore' },
  { name: 'Salsa barbecue', role: 'Salsa' },
  { name: 'Bun classic', role: 'Cima' },
]

type Mode = 'static' | '3d'

/** Il 3D parte solo dove ha senso: WebGL disponibile, niente risparmio dati, dispositivo non al minimo. */
function canRun3D(): boolean {
  if (prefersReducedMotion()) return false
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return false
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'))
  } catch {
    return false
  }
}

export function Cinema() {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const labelsRef = useRef<HTMLOListElement>(null)
  const [mode, setMode] = useState<Mode>('static')
  const [ready, setReady] = useState(false)

  // La durata dei capitoli cambia con la modalità: ScrollTrigger va ricalcolato dopo il commit
  const userScrolled = useRef(false)
  useEffect(() => {
    if (prefersReducedMotion()) return
    void loadMotion().then(({ ScrollTrigger }) => ScrollTrigger.refresh())
    // Link con ancora (/#menu): il cambio di layout sposta la pagina, si riallinea al bersaglio
    // finché l'utente non ha ancora scrollato di sua iniziativa.
    if (mode === '3d' && window.location.hash && !userScrolled.current) {
      const target = document.getElementById(window.location.hash.slice(1))
      if (target) target.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
    }
  }, [mode])

  useEffect(() => {
    const mark = () => {
      userScrolled.current = true
    }
    const opts = { passive: true, once: true } as const
    window.addEventListener('wheel', mark, opts)
    window.addEventListener('touchstart', mark, opts)
    window.addEventListener('keydown', mark, { once: true })
    return () => {
      window.removeEventListener('wheel', mark)
      window.removeEventListener('touchstart', mark)
      window.removeEventListener('keydown', mark)
    }
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return
    if (!canRun3D()) return

    let disposed = false
    let engine: CinematicEngine | null = null
    let canvas: HTMLCanvasElement | null = null
    let building = false
    let token = 0
    let progress = 0
    let active = false
    const cleanups: Array<() => void> = []

    const coarse = window.matchMedia('(pointer: coarse)').matches
    const small = window.matchMedia('(max-width: 900px)').matches
    const quality = coarse || small ? 'medium' : 'high'

    const labelEls = Array.from(labelsRef.current?.children ?? []) as HTMLElement[]
    const onLabels = (pts: LabelPoint[] | null, opacity: number) => {
      const stageW = stage.clientWidth
      labelEls.forEach((el, i) => {
        if (!pts) {
          el.style.opacity = '0'
          return
        }
        const pt = pts[i]
        const w = el.offsetWidth
        const pad = stageW < 700 ? 10 : Math.max(24, stageW * 0.07)
        // Su schermi larghi tutte le etichette stanno a destra (il testo è a sinistra)
        const left = stageW < 900 && i % 2 === 0
        el.classList.toggle('is-left', left)
        el.classList.toggle('is-right', !left)
        const x = left ? pad : stageW - pad - w
        const edge = left ? x + w : x
        const len = Math.max(0, left ? pt.x - edge : edge - pt.x)
        el.style.transform = `translate3d(${x}px, ${pt.y}px, 0)`
        el.style.setProperty('--len', `${len}px`)
        el.style.opacity = pt.visible ? String(opacity) : '0'
      })
    }

    const mount = async () => {
      if (engine || building || disposed) return
      building = true
      const mine = ++token
      try {
        const { createCinematic } = await import('../scene/engine')
        if (disposed) return
        canvas = document.createElement('canvas')
        canvas.className = 'cine__canvas'
        canvas.setAttribute('aria-hidden', 'true')
        stage.prepend(canvas)
        setMode('3d')
        // Il layout sticky deve esistere prima della misura del canvas
        await new Promise((r) => requestAnimationFrame(r))
        const built = await createCinematic(canvas, {
          quality,
          onLabels,
          onReady: () => setReady(true),
          onContextLost: () => {
            unmount()
            setMode('static')
          },
        })
        if (disposed || mine !== token) {
          built.dispose()
          return
        }
        engine = built
        engine.setProgress(progress)
        engine.setActive(active)
      } catch {
        setMode('static')
      } finally {
        building = false
      }
    }

    const unmount = () => {
      token++
      engine?.dispose()
      engine = null
      canvas?.remove()
      canvas = null
      setReady(false)
    }

    // Costruisce la scena quando la sezione è vicina, la smonta quando è lontana
    const near = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1]
        if (e.isIntersecting) void mount()
        else unmount()
      },
      { rootMargin: '120% 0px 120% 0px' },
    )
    const visible = new IntersectionObserver((entries) => {
      active = entries[entries.length - 1].isIntersecting
      engine?.setActive(active)
    })

    // Primo frame del sito libero per l'LCP: il 3D parte dopo il caricamento
    const start = () => {
      if (disposed) return
      near.observe(section)
      visible.observe(section)
    }
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
    const t = window.setTimeout(() => (idle ? idle(start, { timeout: 1500 }) : start()), 350)
    cleanups.push(() => window.clearTimeout(t))

    // Scroll nativo: ScrollTrigger legge soltanto il progresso, senza pin né hijacking
    let st: { kill: () => void } | undefined
    loadMotion().then(({ ScrollTrigger }) => {
      if (disposed) return
      const chapters = section.querySelector('.cine__chapters')
      if (!chapters) return
      st = ScrollTrigger.create({
        trigger: chapters,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          progress = self.progress
          engine?.setProgress(progress)
        },
      })
    })

    const onMove = (ev: PointerEvent) => {
      if (!engine || ev.pointerType === 'touch') return
      const r = stage.getBoundingClientRect()
      engine.setPointer(((ev.clientX - r.left) / r.width) * 2 - 1, -(((ev.clientY - r.top) / r.height) * 2 - 1))
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    const ro = new ResizeObserver(() => engine?.resize())
    ro.observe(stage)

    return () => {
      disposed = true
      cleanups.forEach((fn) => fn())
      near.disconnect()
      visible.disconnect()
      ro.disconnect()
      st?.kill()
      window.removeEventListener('pointermove', onMove)
      unmount()
    }
  }, [])

  return (
    <section
      id="home"
      ref={sectionRef}
      className={`cine${ready ? ' is-ready' : ''}`}
      data-mode={mode}
      aria-labelledby="hero-title"
    >
      <div className="cine__stage" ref={stageRef}>
        <div className="cine__poster">
          <Picture
            asset={brandImages.hero}
            portrait={{ asset: brandImages.heroPortrait, media: '(max-width: 900px) and (orientation: portrait)', sizes: '100vw' }}
            sizes="100vw"
            priority
          />
        </div>
        <div className="cine__shade" aria-hidden="true" />
        <ol className="cine__labels" ref={labelsRef} aria-hidden="true">
          {LAYERS.map((l, i) => (
            <li key={`${l.name}-${i}`} className={i % 2 === 0 ? 'is-left' : 'is-right'}>
              <span className="cine__label-line" />
              <span className="cine__label-role">{l.role}</span>
              <span className="cine__label-name">{l.name}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="cine__chapters">
        {/* 01 — Feel the Smash */}
        <article className="cine__ch cine__ch--hero" data-ch="1">
          <div className="cine__copy wrap">
            <p className="cine__kicker">
              <span className="cine__dot" aria-hidden="true" />
              Premium Smash Burger · Messina
            </p>
            <h1 id="hero-title" className="cine__title cine__title--mega display">
              <span className="cine__line">
                <span>Feel the</span>
              </span>
              <span className="cine__line cine__line--accent">
                <span>Smash.</span>
              </span>
              <span className="visually-hidden"> Blaze, smash burger a Messina</span>
            </h1>
            <div className="cine__bottom">
              <p className="cine__lead">
                Croccante fuori.
                <br />
                Succoso dentro.
              </p>
              <div className="cine__ctas">
                <a className="btn" href="#menu">
                  Esplora il menu <ArrowDown aria-hidden="true" />
                </a>
                <a className="btn btn--ghost" href="#ordina">
                  Ordina ora <ArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
          <a className="cine__cue" href="#capitolo-2" aria-label="Scorri alla scomposizione del burger">
            <span>Scorri</span>
            <span className="cine__cue-line" aria-hidden="true" />
          </a>
        </article>

        {/* 02 — Anatomia del gusto */}
        <article id="capitolo-2" className="cine__ch" data-ch="2" aria-labelledby="ch2-title">
          <div className="cine__copy wrap">
            <p className="eyebrow">02 · Anatomia del gusto</p>
            <h2 id="ch2-title" className="cine__title display">
              Un burger, <span>sette ingredienti.</span>
            </h2>
            <p className="cine__text">Blaze Smashed scomposto, dal bun alla salsa. Niente di nascosto.</p>
            <ol className="cine__list" aria-label="Ingredienti di Blaze Smashed">
              {LAYERS.slice(0, 7).map((l, i) => (
                <li key={l.name}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {l.name}
                </li>
              ))}
            </ol>
          </div>
          <div className="cine__static-media">
            <Picture asset={brandImages.assembly} sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
        </article>

        {/* 03 — Lo Smash */}
        <article id="capitolo-3" className="cine__ch" data-ch="3" aria-labelledby="ch3-title">
          <div className="cine__copy wrap">
            <p className="eyebrow">03 · Lo Smash</p>
            <h2 id="ch3-title" className="cine__title display">
              Piastra, pressa, <span>crosta.</span>
            </h2>
            <p className="cine__text">
              Una pallina di Angus Picanha sulla piastra rovente, schiacciata con decisione. Il calore caramella la
              superficie, il cheddar si scioglie sulla carne ancora calda.
            </p>
          </div>
          <div className="cine__static-media">
            <Picture asset={brandImages.crust} sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
        </article>

        {/* 04 — Layer by Layer */}
        <article className="cine__ch" data-ch="4" aria-labelledby="ch4-title">
          <div className="cine__copy wrap">
            <p className="eyebrow">04 · Strato dopo strato</p>
            <h2 id="ch4-title" className="cine__title display">
              Ogni cosa <span>al suo posto.</span>
            </h2>
            <p className="cine__text">
              Bun, salsa Blaze, carne, cheddar, bacon, pulled pork e salsa barbecue: si costruisce dal basso, un
              ingrediente alla volta.
            </p>
          </div>
        </article>

        {/* 05 — Ready to Smash */}
        <article className="cine__ch cine__ch--end" data-ch="5" aria-labelledby="ch5-title">
          <div className="cine__copy wrap">
            <p className="eyebrow">05 · Pronto</p>
            <h2 id="ch5-title" className="cine__title cine__title--big display">
              Ready to <span>Smash.</span>
            </h2>
            <div className="cine__ctas">
              <a className="btn" href="#signature">
                Trova il tuo smash <ArrowDown aria-hidden="true" />
              </a>
            </div>
            <p className="cine__address">{site.address.street}, Messina</p>
          </div>
        </article>
      </div>
    </section>
  )
}
