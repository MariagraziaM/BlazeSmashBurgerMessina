/**
 * Regia centralizzata: l'intera sequenza è una tabella di keyframe sul progresso
 * di scroll (0..1) della sezione. Il motore legge solo da qui.
 *
 * Capitoli:  01 Feel the Smash  0–.20 · 02 Anatomia del gusto  .20–.40
 *            03 Lo Smash        .40–.62 · 04 Strato dopo strato .62–.84
 *            05 Ready to Smash  .84–1
 */
export const CHAPTER_STOPS = [0, 0.2, 0.4, 0.62, 0.84, 1] as const

export interface Params {
  camX: number
  camY: number
  camZ: number
  lookX: number
  lookY: number
  lookZ: number
  /** Spostamento della scena verso destra (desktop) per lasciare spazio al testo, 0..1 */
  shift: number
  /** Separazione degli ingredienti: 0 assemblato, 1 esploso */
  explode: number
  rotY: number
  /** Ingredienti presenti nella pila (0..8), in ordine dal basso */
  assemble: number
  /** Gli ingredienti diversi da carne e cheddar escono di scena (0 presenti, 1 usciti) */
  stash: number
  /** 0 pila, 1 la carne è sulla piastra e gli altri ingredienti escono di scena */
  grill: number
  /** 0 pallina di carne, 1 patty schiacciato (morph target) */
  smash: number
  /** 0 carne cruda, 1 cotta */
  cook: number
  /** Discesa dell'utensile di pressatura (0 alto, 1 a contatto) */
  press: number
  /** Presenza degli utensili sulla piastra */
  tool: number
  /** Cheddar presente sulla carne in piastra */
  cheddarIn: number
  /** Cheddar fuso (morph target) */
  melt: number
  steam: number
  labels: number
  /** Mezza larghezza del soggetto (unità scena): evita il taglio su schermi stretti */
  halfW: number
  /** Intensità della risposta al mouse */
  mouse: number
}

type Key = Partial<Params> & { p: number }

const HERO = { camX: 3.0, camY: 1.75, camZ: 5.3, lookX: 0, lookY: 0.72, lookZ: 0 }
const EXPLODED = { camX: 4.4, camY: 3.7, camZ: 15.6, lookX: 0, lookY: 3.05, lookZ: 0 }

const keys: Key[] = [
  // 01 — Feel the Smash
  { p: 0, ...HERO, shift: 1, explode: 0, rotY: 0.5, assemble: 8, stash: 0, grill: 0, smash: 1, cook: 1, press: 0, tool: 0, cheddarIn: 0, melt: 0, steam: 0, labels: 0, halfW: 1.5, mouse: 1 },
  { p: 0.09, rotY: 1.3, mouse: 0.8 },
  // 02 — Anatomia del gusto
  { p: 0.14, camX: 3.8, camY: 2.7, camZ: 7.8, lookY: 1.7, shift: 0.5, explode: 0.4, rotY: 1.8, mouse: 0.3 },
  { p: 0.2, ...EXPLODED, shift: 0.5, explode: 1, rotY: 2.4, labels: 1, halfW: 1.3, mouse: 0 },
  { p: 0.25, rotY: 2.7, labels: 1 },
  { p: 0.285, labels: 0 },
  // 03 — Lo Smash: prima escono gli altri ingredienti, poi la carne scende sulla piastra
  { p: 0.3, stash: 0, grill: 0 },
  { p: 0.32, stash: 1, grill: 0 },
  { p: 0.345, grill: 1 },
  { p: 0.345, camX: 3.0, camY: 1.9, camZ: 5.2, lookY: 0.3, shift: 0.8, explode: 0, grill: 1, smash: 0, cook: 0, tool: 0, press: 0, rotY: 3.3, halfW: 1.9 },
  { p: 0.4, assemble: 0, tool: 1 },
  { p: 0.43, camX: 3.1, camY: 1.5, camZ: 4.9, lookY: 0.4, press: 0.05 },
  { p: 0.47, camX: 3.3, camY: 1.1, camZ: 4.6, lookY: 0.4, press: 1, smash: 1, cook: 0.55, steam: 0.8 },
  { p: 0.5, press: 1, cook: 0.8, steam: 0.9 },
  { p: 0.53, camX: 2.8, camY: 1.3, camZ: 4.2, lookY: 0.35, press: 0, tool: 0, cook: 1, steam: 1, cheddarIn: 0, melt: 0 },
  { p: 0.56, cheddarIn: 1, melt: 0 },
  { p: 0.6, melt: 1 },
  // 04 — Strato dopo strato
  { p: 0.63, stash: 0, halfW: 1.65, camX: 4.0, camY: 3.0, camZ: 8.6, lookY: 1.7, shift: 0.85, explode: 0.5, grill: 0, assemble: 0, cheddarIn: 0, melt: 0, tool: 0, steam: 0, rotY: 0.3 },
  { p: 0.84, camX: 3.8, camY: 2.7, camZ: 8.0, lookY: 1.4, explode: 0.28, assemble: 8, rotY: 1.2 },
  // 05 — Ready to Smash
  { p: 0.88, halfW: 1.5, ...HERO, camX: 3.2, camY: 1.8, camZ: 5.6, shift: 0.9, explode: 0, rotY: 1.5, mouse: 1 },
  { p: 1, camX: 3.1, camY: 1.45, camZ: 5.6, lookY: 0.75, shift: 1, rotY: 2.7, mouse: 1 },
]

const NAMES = Object.keys(keys[0]).filter((k) => k !== 'p') as Array<keyof Params>

/** Parametri interpolati linearmente (ritmo costante); gli altri usano smoothstep. */
const LINEAR = new Set<keyof Params>(['assemble', 'rotY'])

// Risolve l'ereditarietà: ogni keyframe parte dai valori del precedente.
const resolved: Array<{ p: number; v: Params }> = []
for (const k of keys) {
  const prev = resolved.length ? resolved[resolved.length - 1].v : ({} as Params)
  const v = { ...prev } as Params
  for (const n of NAMES) if (k[n] !== undefined) v[n] = k[n] as number
  resolved.push({ p: k.p, v })
}

export function sample(p: number, out: Params): Params {
  const t = Math.min(1, Math.max(0, p))
  let i = 0
  while (i < resolved.length - 2 && t > resolved[i + 1].p) i++
  const a = resolved[i]
  const b = resolved[i + 1]
  const u = Math.min(1, Math.max(0, (t - a.p) / (b.p - a.p)))
  const s = u * u * (3 - 2 * u)
  for (const n of NAMES) out[n] = a.v[n] + (b.v[n] - a.v[n]) * (LINEAR.has(n) ? u : s)
  return out
}

export const emptyParams = (): Params => sample(0, {} as Params)
