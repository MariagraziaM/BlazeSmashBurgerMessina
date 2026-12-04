import * as THREE from 'three'
import { fbm3, mulberry32 } from './noise'

type Draw = (ctx: CanvasRenderingContext2D, size: number) => void

function canvasTexture(size: number, draw: Draw, srgb: boolean, repeat?: [number, number]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  draw(ctx, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  if (repeat) tex.repeat.set(repeat[0], repeat[1])
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/** Scrive pixel da una funzione (x,y) → [r,g,b] 0..255 */
function pixels(size: number, fn: (u: number, v: number) => [number, number, number]): Draw {
  return (ctx) => {
    const img = ctx.createImageData(size, size)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const [r, g, b] = fn(x / size, y / size)
        const i = (y * size + x) * 4
        img.data[i] = r
        img.data[i + 1] = g
        img.data[i + 2] = b
        img.data[i + 3] = 255
      }
    }
    ctx.putImageData(img, 0, 0)
  }
}

const mixc = (a: number[], b: number[], t: number): [number, number, number] => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

/** Rumore tileable approssimato: campiona il rumore su un toro 4D ridotto a 3D (cilindro). */
const tile = (u: number, v: number, f: number, seed: number, oct = 4) => {
  const a = u * Math.PI * 2
  return fbm3(Math.cos(a) * f, Math.sin(a) * f, v * f * 1.7, oct, seed)
}

export function makeBunTextures(size: number) {
  const map = canvasTexture(
    size,
    pixels(size, (u, v) => {
      const n = tile(u, v, 3.2, 3)
      const fine = tile(u, v, 14, 9, 3)
      const toast = 0.35 + 0.65 * (0.55 * n + 0.45 * fine)
      return mixc([236, 170, 78], [150, 78, 24], Math.min(1, toast * 1.15))
    }),
    true,
  )
  const bump = canvasTexture(size, pixels(size, (u, v) => {
    const n = 90 + 150 * tile(u, v, 18, 21, 4)
    return [n, n, n]
  }), false)
  return { map, bump }
}

export function makeCrumbTexture(size: number) {
  return canvasTexture(
    size,
    pixels(size, (u, v) => {
      const n = tile(u, v, 9, 5, 3)
      return mixc([222, 168, 92], [190, 128, 58], n)
    }),
    true,
  )
}

export function makeBaconTexture(size: number) {
  const rnd = mulberry32(7)
  return canvasTexture(
    size,
    (ctx, s) => {
      const bands = 7
      for (let i = 0; i < bands; i++) {
        const y0 = (i / bands) * s
        const h = s / bands
        const fat = i % 2 === 0
        ctx.fillStyle = fat ? '#e9c9a4' : '#a02d1d'
        ctx.fillRect(0, y0, s, h + 1)
      }
      const img = ctx.getImageData(0, 0, s, s)
      for (let y = 0; y < s; y++) {
        for (let x = 0; x < s; x++) {
          const n = fbm3(x / 38, y / 90, 1.3, 4, 33)
          const k = 0.62 + n * 0.62
          const i = (y * s + x) * 4
          img.data[i] = Math.min(255, img.data[i] * k + rnd() * 8)
          img.data[i + 1] = Math.min(255, img.data[i + 1] * k)
          img.data[i + 2] = Math.min(255, img.data[i + 2] * k)
        }
      }
      ctx.putImageData(img, 0, 0)
      // bordi scuri, rosolatura
      ctx.fillStyle = 'rgb(60 20 8 / 0.45)'
      ctx.fillRect(0, 0, s, s * 0.04)
      ctx.fillRect(0, s * 0.96, s, s * 0.04)
    },
    true,
  )
}

export function makePattyBump(size: number) {
  return canvasTexture(size, pixels(size, (u, v) => {
    const n = 40 + 215 * tile(u, v, 10, 42, 5)
    return [n, n, n]
  }), false)
}

export function makePorkTexture(size: number) {
  return canvasTexture(
    size,
    pixels(size, (u, v) => {
      const n = tile(u, v, 6, 51, 4)
      const strands = 0.5 + 0.5 * Math.sin((u * 18 + n * 6) * Math.PI)
      return mixc([74, 34, 14], [156, 82, 36], n * 0.7 + strands * 0.3)
    }),
    true,
  )
}

/** Acciaio spazzolato per la piastra (mappa colore e rugosità). */
export function makeSteelTextures(size: number) {
  const rough = canvasTexture(
    size,
    pixels(size, (u, v) => {
      const streak = fbm3(u * 3, v * 140, 0.5, 4, 77)
      const smudge = fbm3(u * 5, v * 5, 4.2, 3, 12)
      const r = 150 + streak * 50 + smudge * 40
      return [r, r, r]
    }),
    false,
    [3, 3],
  )
  const color = canvasTexture(
    size,
    pixels(size, (u, v) => {
      const streak = fbm3(u * 3, v * 140, 0.5, 4, 77)
      const smudge = fbm3(u * 5, v * 5, 4.2, 3, 12)
      const c = 34 + streak * 6 + smudge * 8
      return [c * 0.96, c, c * 1.08]
    }),
    true,
    [3, 3],
  )
  return { color, rough }
}

/** Sprite morbido per il vapore */
export function makeSteelSprite(): THREE.CanvasTexture {
  return canvasTexture(
    64,
    (ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
      g.addColorStop(0, 'rgba(255,255,255,0.55)')
      g.addColorStop(0.45, 'rgba(255,255,255,0.18)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, s, s)
    },
    true,
  )
}
