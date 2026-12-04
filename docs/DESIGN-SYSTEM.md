# Design system e scelte tecniche

## Concept — FEEL THE SMASH.

Street food americano letto con il rigore di una rivista: tipografia condensata monumentale,
fotografia calda e ravvicinata, superfici piatte e tattili (grana SVG leggera), angoli vivi,
numerazioni editoriali (01 / 06). L'arancione è un accento strategico: CTA, numerazioni, una
parola per titolo, e due soli blocchi pieni (ticker e apertura della sezione Il Locale).

## Ritmo delle sezioni

| # | Sezione | Fondo | Composizione |
|---|---|---|---|
| 1 | Hero | Obsidian + foto a tutto schermo | Titolo monumentale sovrapposto al burger, rail verticale con indirizzo |
| 2 | Ticker | Blaze Orange | Fascia tipografica continua, parole piene alternate a contorno |
| 3 | Signature | Cream | Slider editoriale: parola gigante dietro al prodotto, scheda ingredienti numerata |
| 4 | Lo Smash | Obsidian | Visual sticky + 3 step sincronizzati allo scroll, fascia di numeri del marchio |
| 5 | Menu | Cream | Filtri a schede, lista editoriale (non griglia di card), scheda prodotto in `<dialog>` |
| 6 | Il Locale | Arancio → Charcoal | Titolo pieno/contorno, dati verificati, “mappa” tipografica con anello di testo rotante |
| 7 | Delivery | Obsidian | Tre righe a tutta larghezza che si riempiono del colore della piattaforma |
| 8 | Footer | Obsidian | Logo, contatti, chiusura “LET'S SMASH!” a tutta larghezza |

## Token (`src/styles/global.css`)

- Colori: Obsidian `#111111`, Charcoal `#252525`, Cream `#F5F0E7`, Blaze `#FF681F`,
  Blaze deep `#B83C05` (testo arancio su crema, contrasto AA), arancio del logo `#E8893C`.
- Tipografia: Anton (display, maiuscolo) + Manrope variabile (testo). Self-hosted, preload, fallback
  metrici per CLS 0.
- Scala fluida con `clamp()`; gutter `clamp(1rem, 4vw, 3.5rem)`; sezioni `clamp(5rem, 12vw, 11rem)`.

## Motion system

- Micro (hover, stati): 150–260 ms in CSS. Reveal: 600–800 ms con stagger 50–100 ms.
  Cinematico solo per l'ingresso dell'hero (CSS, non attende il JS) e il cambio burger (≈1 s).
- Easing della casa: `blaze` (uscita rapida, atterraggio morbido) e `smash` (pressione decisa),
  definiti con CustomEase e replicati in CSS (`--ease-out`, `--ease-smash`).
- Solo `transform` e `opacity`. Scroll nativo: nessuno smooth-scroll JS, nessun pin, nessun hijacking.
- GSAP + ScrollTrigger caricati in chunk separati dopo il primo render; ogni sezione usa `useMotion`
  (gsap.context con revert completo allo smontaggio).
- `prefers-reduced-motion`: GSAP non viene caricato, le animazioni CSS sono disattivate, il ticker si ferma.
  Il sito è completo anche senza JavaScript di animazione (contenuti visibili di default).

## Perché niente WebGL / Three.js

Non esiste un modello 3D autentico del prodotto e un burger costruito con primitive geometriche
sarebbe peggiore della fotografia del marchio. La scena “Lo Smash” usa un'illustrazione SVG animata allo
scroll (leggera, nitida a ogni risoluzione). Three.js/R3F non sono installati: risparmiati circa 150 KB gzip.

## Performance

- HTML pre-renderizzato in build (`src/entry-server.tsx` + `scripts/prerender.mjs`), poi idratato.
- Hero con art direction (`<picture>`: taglio verticale su mobile), AVIF + WebP, `fetchpriority="high"`
  e preload dedicato per orientamento.
- Immagini sotto la piega in `loading="lazy"` con dimensioni esplicite; scheda prodotto caricata on-demand.
- Nessun cookie, analytics o script di terze parti.

### Lighthouse 12 (build di produzione servita in locale, dicembre 2026)

| Profilo | Performance | Accessibility | Best practices | LCP | CLS | TBT |
|---|---|---|---|---|---|---|
| Mobile (simulato) | 98 | 100 | 100 | 2,3 s | 0 | 40 ms |
| Mobile (throttling reale DevTools) | 92 | — | — | 2,2 s | 0 | 290 ms |
| Desktop | 100 | 100 | 100 | 0,7 s | 0 | 0 ms |

SEO 66 solo perché l'anteprima è volutamente `noindex` e `robots.txt` blocca la scansione
(vedi `PUBBLICAZIONE.md`). Valori misurati in locale: in produzione dipendono da hosting e CDN.

## Accessibilità

Skip link, landmark e gerarchia dei titoli, focus visibile, tutti i controlli ≥ 44 px, menu mobile con
focus trap ed Escape, filtri e slider con pattern ARIA tabs (frecce, Home, Fine), slider anche via swipe,
scheda prodotto in `<dialog>` nativo, link esterni annunciati come “nuova scheda”.
