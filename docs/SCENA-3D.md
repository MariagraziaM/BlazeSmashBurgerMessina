# Scena 3D cinematografica (note tecniche, documento interno)

Sezione `#home` (`src/components/Cinema.tsx`): un solo canvas WebGL persistente e cinque capitoli di testo che
scorrono con lo scroll nativo. Nessun pin forzato, nessuno scroll hijacking.

## Struttura

| File | Ruolo |
|---|---|
| `src/scene/keyframes.ts` | Regia centralizzata: tabella di keyframe sul progresso 0–1 (camera, esploso, assemblaggio, cottura, vapore, etichette) |
| `src/scene/engine.ts` | Renderer, luci, ciclo di rendering, DPR adattivo, proiezione delle etichette, `dispose()` completo |
| `src/scene/ingredients.ts` | Ingredienti di Blaze Smashed modellati uno per uno: bun (lathe + semi di sesamo istanziati), salsa Blaze, patty (morph target pallina→smash), cheddar (morph target fuso), bacon, pulled pork (istanze), salsa barbecue |
| `src/scene/props.ts` | Piastra in acciaio, pressa, spatola, vapore (shader a particelle) |
| `src/scene/textures.ts`, `noise.ts` | Texture procedurali generate a runtime (nessun file 3D o texture da scaricare) |

## Come funziona il progresso

`ScrollTrigger.create` sul contenitore dei capitoli legge solo `progress` e lo passa a `engine.setProgress()`.
Il motore lo smorza e campiona i keyframe: nessun aggiornamento di stato React per frame. Lo scroll all'indietro
funziona perché ogni stato è una funzione del progresso.

Capitoli (durate in `Cinema.css`, keyframe in `keyframes.ts`): 01 Feel the Smash · 02 Anatomia del gusto ·
03 Lo Smash · 04 Strato dopo strato · 05 Ready to Smash (CTA “Trova il tuo smash” verso `#signature`).

## Asset

Nessun modello 3D scaricato o generato con servizi esterni: tutte le geometrie sono create nel codice e le
texture sono procedurali, quindi non ci sono licenze da gestire. Il compromesso: la resa è stilizzata-realistica,
non fotogrammetrica. Se in futuro serviranno modelli scansionati, vanno esportati in GLB con Meshopt e KTX2 e
caricati in `ingredients.ts` al posto delle geometrie procedurali; la regia non cambia.

Non implementati (dichiarato): distorsione da calore (richiede una pipeline di post-processing), KTX2/Meshopt
(non servono finché non ci sono GLB).

## Prestazioni e sicurezza del rendering

- Il motore è un chunk separato (`engine-*.js`, ~133 kB gzip), caricato solo se il 3D può partire e dopo il
  caricamento della pagina: l'LCP resta la fotografia dell'hero pre-renderizzata (poster).
- Il rendering gira solo con la sezione visibile; con la sezione lontana (oltre 120% di viewport) il motore viene
  distrutto (geometrie, materiali, texture, render target, contesto WebGL) e il canvas rimosso.
- DPR adattivo: scende fino a 0,8 se i frame sono lenti, risale se c'è margine. Ombre solo su desktop.
- Qualità `medium` su touch e schermi stretti (meno istanze, texture più piccole, niente ombre).
- Fallback fotografico (`data-mode="static"`) se: `prefers-reduced-motion`, `saveData`, ≤ 2 GB di memoria o
  ≤ 2 core, WebGL assente, contesto WebGL perso, errore di caricamento.
- Nessuna cifra di performance è dichiarata se non misurata: i valori Lighthouse in `DESIGN-SYSTEM.md` si
  riferiscono alla versione precedente e vanno rimisurati.

## Mobile

Camera dedicata per schermi stretti (`halfW` nei keyframe: la camera si allontana per non tagliare il soggetto),
scena spostata in alto e testo nel terzo basso, capitoli più corti (570 svh totali contro 680 su desktop).
