/**
 * Registro immagini. Ogni voce punta a varianti AVIF + WebP generate da
 * scripts/build-assets.py in /public/images. Provenienza e diritti di ogni
 * file: docs/ASSET-LICENZE.md.
 */
export interface ImageAsset {
  /** Percorso senza suffisso di larghezza ed estensione */
  base: string
  /** Larghezze disponibili (px) */
  widths: number[]
  /** Dimensioni intrinseche della variante più grande */
  width: number
  height: number
  alt: string
}

const img = (base: string, widths: number[], width: number, height: number, alt: string): ImageAsset => ({
  base,
  widths,
  width,
  height,
  alt,
})

export const brandImages = {
  hero: img('/images/brand/hero', [800, 1280, 1920], 1920, 980, 'Smash burger Blaze con doppia carne, cheddar fuso e bacon, avvolto nella carta LET’S SMASH'),
  heroPortrait: img('/images/brand/hero-portrait', [480, 700], 700, 830, 'Smash burger Blaze con cheddar fuso davanti all’insegna luminosa LET’S SMASH'),
  crust: img('/images/brand/crosta', [600, 1000], 1000, 460, 'Dettaglio della crosta caramellata di uno smash burger Blaze'),
  assembly: img('/images/brand/assemblaggio', [480, 675], 675, 450, 'Smash burger Blaze assemblati e pronti per il servizio'),
  counter: img('/images/brand/bancone-lets-smash', [480, 700], 700, 497, 'Bancone con insegna luminosa LET’S SMASH in un locale Blaze'),
} as const

const menuImg = (slug: string, alt: string) =>
  img(`/images/menu/${slug}`, [400, 800, 1024], 1024, 768, alt)

export const menuImages = {
  blazeSmashed: menuImg('blaze-smashed', 'Blaze Smashed Burger'),
  oklahoma: menuImg('oklahoma', 'Oklahoma Burger'),
  wassupDude: menuImg('wassup-dude', 'Wassup Dude Smashed Burger'),
  crazyHoly: menuImg('crazy-holy', 'Crazy Holy Smashed Burger'),
  original: menuImg('original', 'Original Smashed Burger'),
  classic: menuImg('classic', 'Classic Smashed Burger'),
  atomic: menuImg('atomic', 'Atomic Smashed Burger'),
  oklahoma2: menuImg('oklahoma-2', 'Oklahoma 2.0 Burger'),
  bigVegetarian: menuImg('big-vegetarian', 'The Big Vegetarian Burger'),
  crispyChicken: menuImg('crispy-chicken', 'Crispy Chicken Burger'),
  spicySmash: menuImg('spicy-smash', 'Spicy Smash Burger'),
  bigFrank: menuImg('big-frank', 'Big Frank Burger'),
  fries: img('/images/menu/fries', [400, 800], 800, 600, 'Patatine fritte'),
} as const

export function srcSet(asset: ImageAsset, format: 'avif' | 'webp'): string {
  return asset.widths.map((w) => `${asset.base}-${w}.${format} ${w}w`).join(', ')
}

export function fallbackSrc(asset: ImageAsset): string {
  return `${asset.base}-${asset.widths[asset.widths.length - 1]}.webp`
}
