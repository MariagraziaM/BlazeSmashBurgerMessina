# Blaze SmashBurger Messina — sito vetrina

Sito one-page per **Blaze – Premium Smash Burger, Via Ettore Lombardo Pellegrino 34, Messina**.
React 19 + TypeScript strict + Vite, motion con GSAP/ScrollTrigger, scena 3D con Three.js (caricata a parte), HTML pre-renderizzato in build.

## Avvio rapido

```bash
npm install
npm run dev        # sviluppo su http://localhost:5173
npm run build      # typecheck + build client + pre-render statico in dist/
npm run preview    # serve dist/ su http://localhost:4173
npm run lint       # oxlint
npm run typecheck  # tsc -b
```

Requisiti: Node 20.19+ (testato con Node 22).

### Test end-to-end

Con `npm run preview` attivo:

```bash
npx playwright install chromium   # solo la prima volta, se Playwright non è già installato
node tests/smoke.cjs http://127.0.0.1:4173/
```

Il test controlla overflow orizzontale a 360/390/768/1024/1440/1920 px, errori in console e di rete,
immagini rotte, touch target ≥ 44 px, ancore e link reali (telefono, Maps, Just Eat, Deliveroo, Glovo),
filtri del menu (anche da tastiera), scheda prodotto con chiusura via Escape, slider signature
(pulsanti e tastiera) e menu mobile (apertura, Escape, ritorno del focus).

## Dove modificare i contenuti

| Cosa | File |
|---|---|
| Indirizzo, telefono, link delivery, social, orari, visibilità prezzi | `src/data/site.ts` |
| Menu completo, categorie, varianti, prezzi, burger signature | `src/data/menu.ts` |
| Registro immagini e testi alternativi | `src/data/images.ts` |
| Colori, tipografia, spaziature, easing | `src/styles/global.css` (`:root`) |
| Title, meta, Open Graph, dati strutturati Restaurant, `noindex` | `index.html` |

Interruttori utili in `src/data/site.ts`:

- `showPrices` — mostra o nasconde tutti i prezzi (oggi sono quelli delle app di consegna).
- `showOpeningHours` + `openingHours` — gli orari sono nascosti finché il proprietario non li conferma.
- `social` — aggiungere gli URL ufficiali confermati: compaiono automaticamente nel footer.

## Struttura

```
src/
  components/   Header, Cinema, Ticker, Signature, Menu, ProductDialog, Locale, Delivery, Footer, MobileCta
  scene/        scena 3D (Three.js): regia a keyframe, ingredienti, piastra, motore di rendering
  data/         contenuti tipizzati (site, menu, images)
  hooks/        useMotion: gsap.context con cleanup completo
  lib/motion.ts caricamento asincrono di GSAP, easing della casa, durate
  styles/       design tokens e base
  entry-server.tsx  render statico usato da scripts/prerender.mjs
public/
  images/       varianti AVIF + WebP generate
  fonts/        Anton + Manrope (self-hosted, OFL)
  logo-*.svg, mark-*.svg, favicon, og-image
assets-src/     immagini sorgente originali (vedi docs/ASSET-LICENZE.md)
scripts/        build-assets.py, trace-logo.py, gen-meta-images.cjs, prerender.mjs
docs/           fonti, licenze, dati da confermare, pubblicazione, design system
```

## Documentazione interna

- [docs/DA-CONFERMARE.md](docs/DA-CONFERMARE.md) — cosa deve confermare il proprietario prima di pubblicare
- [docs/FONTI.md](docs/FONTI.md) — da dove arriva ogni dato
- [docs/ASSET-LICENZE.md](docs/ASSET-LICENZE.md) — provenienza e autorizzazioni di logo, foto e font
- [docs/PUBBLICAZIONE.md](docs/PUBBLICAZIONE.md) — checklist di messa online
- [docs/SCENA-3D.md](docs/SCENA-3D.md) — scena 3D cinematografica: struttura, fallback, prestazioni
- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) — art direction, motion system, scelte tecniche, risultati Lighthouse

## Hosting su Cloudflare (Workers Builds)

`wrangler.jsonc` pubblica la cartella `dist/` come sito statico. Impostazioni del progetto:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Version command: `npx wrangler versions upload`
- Root directory: `/`
