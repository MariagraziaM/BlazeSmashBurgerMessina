# Asset: provenienza e autorizzazioni

Tutti gli asset sono salvati localmente (nessun hotlink). I file originali scaricati sono in `assets-src/`,
le varianti ottimizzate AVIF/WebP in `public/images/` (rigenerabili con `npm run assets`).

> Nessun asset ha una licenza esplicita di riuso. Logo e foto appartengono al marchio Blaze / al locale:
> per un sito ufficiale del punto vendita serve l'autorizzazione scritta del proprietario e, per gli asset
> del marchio, del franchisor (NDB s.r.l.).

## Logo

| File | Origine | Note |
|---|---|---|
| `public/logo-cream.svg`, `logo-dark.svg` | Vettorializzazione (potrace, `scripts/trace-logo.py`) del logo da areafranchising.com/foto_clienti/foto_43.jpg | Forma e colori fedeli all'originale (arancio del logo ≈ #E8893C). Chiedere al franchisor il logo vettoriale ufficiale |
| `public/mark-*.svg`, `favicon.svg`, icone PNG | Ritaglio del logo vettoriale senza il claim “LET'S SMASH!” | Derivati del logo |

## Fotografie del marchio (franchising, **non** del punto vendita di Messina)

| File pubblico | Sorgente | Uso nel sito |
|---|---|---|
| `brand/hero-*` | blazefranchising.it/img/slide-4.jpg | Hero desktop. Burger nella carta brandizzata LET'S SMASH |
| `brand/hero-portrait-*` | blazefranchising.it/img/smash_burger.jpg | Hero mobile (stesso scatto, taglio verticale) |
| `brand/crosta-*` | Ritaglio di slide-4.jpg | Step “Crosta” |
| `brand/assemblaggio-*` | blazefranchising.it/img/gallery4.jpg | Step “Cheddar & bun” |
| `brand/bancone-lets-smash-*` | blazefranchising.it/img/franchising2.jpg | Fascia fotografica nella sezione Il Locale, didascalia “Lo stile Blaze” (nessun riferimento a Messina) |
| `assets-src/brand_gallery1-3`, `arf_3`, `arf_5` | blazefranchising.it e aprireinfranchising.it | Conservati come sorgenti (sala, cassa, birre, tagliere) ma non pubblicati |

Scartate: `gallery5` (cocktail), `gallery6` e `slide-1` (tagli di carne): immagini di repertorio non legate ai prodotti.

## Foto prodotto (scheda Just Eat del locale di Messina)

`public/images/menu/*`: blaze-smashed, oklahoma, wassup-dude, crazy-holy, original, classic, atomic,
oklahoma-2, big-vegetarian, crispy-chicken, spicy-smash, big-frank, fries.

- Caricate dal ristorante sulla propria scheda Just Eat (CDN `just-eat-prod-eu-res.cloudinary.com/.../dishes/290374/...`).
- Aspetto da rendering in studio: **non** sono presentate come fotografie del locale. Da confermare con il proprietario.
- Lo sfondo grigio chiaro è stato portato a bianco (`whiten_studio` in `scripts/build-assets.py`) per fondersi con il crema del sito tramite `mix-blend-mode: multiply`. Nessuna modifica al prodotto.
- Escluse le immagini che Just Eat marca come generate dalla piattaforma (`t_jet_ai_watermark`): Chicken Blaze, hot dog, nuggets, patatine americane, milkshake, banner stagionale “Freddy”.

## Illustrazioni

- `PressGraphic` (step “Pressa”): illustrazione vettoriale originale in SVG, disegnata per questo sito.
- Grana di superficie: rumore SVG generato in CSS.

## Font (self-hosted, SIL Open Font License 1.1)

- **Anton** — Vernon Adams. `public/fonts/anton-latin.woff2` (da @fontsource/anton).
- **Manrope** — Mikhail Sharanda. `public/fonts/manrope-latin-var.woff2` (da @fontsource-variable/manrope).

## Icone

Lucide (licenza ISC), via `lucide-react`.

## Marchi delle piattaforme

Just Eat, Deliveroo e Glovo sono citati come testo con il rispettivo colore di marca solo al passaggio del mouse.
Non sono stati usati loghi delle piattaforme: se desiderati, usare i press kit ufficiali rispettandone le linee guida.
