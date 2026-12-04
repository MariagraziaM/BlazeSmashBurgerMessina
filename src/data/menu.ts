import { menuImages, type ImageAsset } from './images'

/**
 * Menu di Blaze Messina.
 *
 * Fonte principale: scheda Just Eat del locale (rilevazione dicembre 2026),
 * incrociata con Deliveroo e Glovo. I prezzi sono quelli praticati sulle
 * piattaforme di consegna: in negozio possono essere diversi.
 * Non sono indicati allergeni: vanno richiesti al personale.
 */

export type CategoryId =
  | 'smash'
  | 'chicken'
  | 'vegetarian'
  | 'hotdog'
  | 'fritti'
  | 'dolci'
  | 'bevande'
  | 'birre'

export interface Category {
  id: CategoryId
  label: string
  /** Breve riga editoriale mostrata sopra la lista */
  kicker: string
}

export interface Variant {
  label: string
  price: number
}

export interface Product {
  id: string
  /** Numerazione del menu ufficiale, se presente */
  number?: string
  name: string
  category: CategoryId
  ingredients?: string[]
  note?: string
  variants: Variant[]
  image?: ImageAsset
}

export const categories: Category[] = [
  { id: 'smash', label: 'Smash Burger', kicker: 'Angus Picanha, schiacciato sulla piastra rovente.' },
  { id: 'chicken', label: 'Chicken', kicker: 'Pollo, croccantezza e salse della casa.' },
  { id: 'vegetarian', label: 'Vegetarian', kicker: 'Il bun Blaze, senza carne.' },
  { id: 'hotdog', label: 'Hot Dog', kicker: 'Wurstel, cheddar e tanta attitudine.' },
  { id: 'fritti', label: 'Fritti', kicker: 'Il contorno che non si condivide.' },
  { id: 'dolci', label: 'Dolci', kicker: 'Per chiudere in bellezza.' },
  { id: 'bevande', label: 'Bevande', kicker: 'Soft drink, tè e acqua.' },
  { id: 'birre', label: 'Birre', kicker: 'Dalle lager internazionali alla Birra dello Stretto.' },
]

/** Varianti standard dei burger: singolo, double e triple, anche in menù */
const burgerVariants = (single: number, double: number, triple: number, menuDelta = 5): Variant[] => [
  { label: 'Singolo', price: single },
  { label: 'Double', price: double },
  { label: 'Triple', price: triple },
  { label: 'Menù singolo', price: single + menuDelta },
  { label: 'Menù double', price: double + menuDelta },
  { label: 'Menù triple', price: triple + menuDelta },
]

const single = (price: number): Variant[] => [{ label: 'Prezzo', price }]

const rawProducts: Product[] = [
  // ——— SMASH BURGER ———
  {
    id: 'blaze-smashed',
    number: '01',
    name: 'Blaze Smashed',
    category: 'smash',
    ingredients: ['Bun classic', 'Angus Picanha', 'Cheddar', 'Bacon', 'Pulled pork', 'Salsa barbecue', 'Salsa Blaze'],
    variants: burgerVariants(11.9, 15.9, 18.9),
    image: menuImages.blazeSmashed,
  },
  {
    id: 'oklahoma',
    number: '02',
    name: 'Oklahoma',
    category: 'smash',
    ingredients: ['Bun classic', 'Doppio Angus Picanha smashato con cipolla bianca', 'Doppio cheddar', 'Cetriolini', 'Salsa Oklahoma'],
    variants: [
      { label: 'Double', price: 15.9 },
      { label: 'Triple', price: 18.9 },
      { label: 'Menù double', price: 20.9 },
      { label: 'Menù triple', price: 23.9 },
    ],
    image: menuImages.oklahoma,
  },
  {
    id: 'wassup-dude',
    number: '03',
    name: 'Wassup Dude',
    category: 'smash',
    ingredients: ['Bun classic', 'Angus Picanha', 'Cheddar', 'Maionese al tartufo', 'Bacon', 'Cipolla croccante'],
    variants: [
      { label: 'Singolo', price: 12.9 },
      { label: 'Double', price: 16.9 },
      { label: 'Triple', price: 20.9 },
      { label: 'Menù singolo', price: 17.9 },
      { label: 'Menù double', price: 21.9 },
      { label: 'Menù triple', price: 25.9 },
    ],
    image: menuImages.wassupDude,
  },
  {
    id: 'crazy-holy',
    number: '04',
    name: 'Crazy Holy',
    category: 'smash',
    ingredients: ['Bun classic', 'Angus Picanha', 'Cheddar', 'Bacon', 'Pomodorini', 'Lattuga', 'Salsa Blaze'],
    variants: [
      { label: 'Singolo', price: 10.9 },
      { label: 'Double', price: 14.9 },
      { label: 'Triple', price: 17.9 },
      { label: 'Menù singolo', price: 15.9 },
      { label: 'Menù double', price: 19.9 },
      { label: 'Menù triple', price: 21.9 },
    ],
    image: menuImages.crazyHoly,
  },
  {
    id: 'original-smashed',
    number: '05',
    name: 'Original Smashed',
    category: 'smash',
    ingredients: ['Bun classic', 'Angus Picanha', 'Bacon', 'Cheddar', 'Cipolla', 'Cetriolini', 'Ketchup', 'Senape'],
    variants: [
      { label: 'Singolo', price: 10.9 },
      { label: 'Double', price: 14.9 },
      { label: 'Triple', price: 17.9 },
      { label: 'Menù singolo', price: 15.9 },
      { label: 'Menù double', price: 19.9 },
      { label: 'Menù triple', price: 21.9 },
    ],
    image: menuImages.original,
  },
  {
    id: 'classic-smashed',
    number: '06',
    name: 'Classic Smashed',
    category: 'smash',
    ingredients: ['Bun classic', 'Angus Picanha', 'Cheddar', 'Bacon', 'Salsa Blaze'],
    variants: [
      { label: 'Singolo', price: 9.9 },
      { label: 'Double', price: 13.9 },
      { label: 'Triple', price: 16.9 },
      { label: 'Menù singolo', price: 14.9 },
      { label: 'Menù double', price: 18.9 },
      { label: 'Menù triple', price: 21.9 },
    ],
    image: menuImages.classic,
  },
  {
    id: 'atomic-smashed',
    number: '07',
    name: 'Atomic Smashed',
    category: 'smash',
    ingredients: ['Bun classic', 'Angus Picanha', 'Doppio bacon', 'Doppio cheddar', 'Maionese Blaze', 'Cipolla croccante'],
    variants: burgerVariants(11.9, 15.9, 18.9),
    image: menuImages.atomic,
  },
  {
    id: 'oklahoma-2',
    number: '08',
    name: 'Oklahoma 2.0',
    category: 'smash',
    ingredients: ['Bun classic', 'Doppio Angus Picanha', 'Provolone', 'Cipolla caramellata', 'Jalapeños', 'Salsa Oklahoma'],
    variants: [
      { label: 'Double', price: 15.9 },
      { label: 'Triple', price: 19.9 },
      { label: 'Menù double', price: 20.9 },
      { label: 'Menù triple', price: 24.9 },
    ],
    image: menuImages.oklahoma2,
  },
  {
    id: 'spicy-smash',
    number: '12',
    name: 'Spicy Smash',
    category: 'smash',
    ingredients: ['Bun classic', 'Angus Picanha', 'Doppio bacon', 'Doppio cheddar', 'Maionese ai jalapeños', 'Tabasco'],
    variants: burgerVariants(11.9, 15.9, 18.9),
    image: menuImages.spicySmash,
  },
  {
    id: 'big-frank',
    name: 'Big Frank',
    category: 'smash',
    ingredients: ['Bun classic', 'Doppio Angus Picanha', 'Doppio bacon', 'Doppio cheddar', 'Lattuga', 'Cipolla bianca', 'Cetriolini', 'Salsa Frank'],
    variants: [
      { label: 'Double', price: 13.9 },
      { label: 'Menù double', price: 18.9 },
    ],
    image: menuImages.bigFrank,
  },

  // ——— CHICKEN ———
  {
    id: 'chicken-blaze',
    number: '09',
    name: 'Chicken Blaze',
    category: 'chicken',
    ingredients: ['Bun classic', 'Burger di pollo', 'Bacon', 'Guacamole', 'Provolone', 'Rucola', 'Pomodoro'],
    variants: [
      { label: 'Singolo', price: 11.9 },
      { label: 'Double', price: 15.9 },
      { label: 'Triple', price: 18.9 },
      { label: 'Menù singolo', price: 16.9 },
      { label: 'Menù double', price: 20.9 },
      { label: 'Menù triple', price: 22.9 },
    ],
  },
  {
    id: 'crispy-chicken',
    number: '11',
    name: 'Crispy Chicken',
    category: 'chicken',
    ingredients: ['Bun classic', 'Pollo impanato nei corn flakes e fritto', 'Bacon', 'Cheddar', 'Lattuga', 'Salsa crispy'],
    variants: burgerVariants(11.9, 15.9, 18.9),
    image: menuImages.crispyChicken,
  },

  // ——— VEGETARIAN ———
  {
    id: 'big-vegetarian',
    number: '10',
    name: 'The Big Vegetarian',
    category: 'vegetarian',
    ingredients: ['Bun classic', 'Burger vegetariano', 'Verdure grigliate: zucchine e carote', 'Salsa teriyaki', 'Maionese vegan'],
    variants: [
      { label: 'Singolo', price: 11.9 },
      { label: 'Menù singolo', price: 16.9 },
    ],
    image: menuImages.bigVegetarian,
  },

  // ——— HOT DOG ———
  {
    id: 'classic-dog',
    number: '01',
    name: 'Classic Dog',
    category: 'hotdog',
    ingredients: ['Wurstel', 'Cheddar', 'Cipolla croccante', 'Ketchup'],
    variants: [
      { label: 'Singolo', price: 5.9 },
      { label: 'Menù', price: 10.9 },
    ],
  },
  {
    id: 'spicy-dog',
    number: '02',
    name: 'Spicy Dog',
    category: 'hotdog',
    ingredients: ['Wurstel', 'Cheddar', 'Cipolla croccante', 'Maionese ai jalapeños'],
    variants: [
      { label: 'Singolo', price: 6.9 },
      { label: 'Menù', price: 11.9 },
    ],
  },
  {
    id: 'hey-dude-dog',
    number: '03',
    name: 'Hey Dude Dog',
    category: 'hotdog',
    ingredients: ['Wurstel', 'Cipolla caramellata', 'Cheddar', 'Bacon'],
    variants: [
      { label: 'Singolo', price: 7.9 },
      { label: 'Menù', price: 12.9 },
    ],
  },
  {
    id: 'holy-pork-dog',
    number: '04',
    name: 'Holy Pork Dog',
    category: 'hotdog',
    ingredients: ['Wurstel', 'Pulled pork', 'Salsa barbecue', 'Cheddar', 'Bacon'],
    variants: [
      { label: 'Singolo', price: 8.9 },
      { label: 'Menù', price: 13.9 },
    ],
  },

  // ——— FRITTI ———
  { id: 'patatine-fritte', name: 'Patatine fritte', category: 'fritti', variants: single(4), image: menuImages.fries },
  { id: 'patatine-americane', name: 'Patatine americane', category: 'fritti', variants: single(5.5) },
  { id: 'nuggets', name: 'Home Made Nuggets Blaze', category: 'fritti', note: '4 pezzi', variants: single(5) },

  // ——— DOLCI ———
  { id: 'milkshake', name: 'Milkshake', category: 'dolci', ingredients: ['Burro di arachidi', 'Oreo'], variants: single(4.9) },

  // ——— BEVANDE ———
  { id: 'acqua-naturale', name: 'Acqua naturale', category: 'bevande', note: '50 cl', variants: single(1.2) },
  { id: 'acqua-frizzante', name: 'Acqua frizzante', category: 'bevande', note: '50 cl', variants: single(1.2) },
  { id: 'coca-cola', name: 'Coca-Cola', category: 'bevande', note: 'Lattina 33 cl', variants: single(2.5) },
  { id: 'coca-cola-zero', name: 'Coca-Cola Zero Zuccheri', category: 'bevande', note: 'Lattina 33 cl', variants: single(2.5) },
  { id: 'fanta', name: 'Fanta', category: 'bevande', note: 'Lattina 33 cl', variants: single(2.5) },
  { id: 'sprite', name: 'Sprite', category: 'bevande', note: 'Lattina 33 cl', variants: single(2.5) },
  { id: 'chinotto', name: 'Chinotto Polara', category: 'bevande', note: '27,5 cl', variants: single(2.5) },
  { id: 'te-pesca', name: 'Tè San Benedetto alla pesca', category: 'bevande', note: '33 cl', variants: single(2.5) },
  { id: 'te-limone', name: 'Tè San Benedetto al limone', category: 'bevande', note: '33 cl', variants: single(2.5) },

  // ——— BIRRE ———
  { id: 'messina', name: 'Birra Messina', category: 'birre', note: '33 cl', variants: single(2.5) },
  { id: 'stretto-premium', name: 'Birra dello Stretto Premium', category: 'birre', note: '33 cl', variants: single(3) },
  { id: 'stretto-non-filtrata', name: 'Birra dello Stretto Non Filtrata', category: 'birre', note: '33 cl', variants: single(4) },
  { id: 'stretto-rossa', name: 'Birra dello Stretto La Rossa', category: 'birre', note: '33 cl', variants: single(5) },
  { id: 'heineken', name: 'Heineken', category: 'birre', note: '33 cl', variants: single(3) },
  { id: 'becks', name: 'Beck’s', category: 'birre', note: '33 cl', variants: single(3) },
  { id: 'corona', name: 'Corona', category: 'birre', note: '33 cl', variants: single(3.5) },
  { id: 'ceres', name: 'Ceres', category: 'birre', note: '33 cl', variants: single(4) },
  { id: 'tennents', name: 'Tennent’s', category: 'birre', note: '33 cl', variants: single(4) },
]

/** Burger in evidenza nello showcase editoriale */
export interface Signature {
  productId: string
  tagline: string
  /** Parola chiave mostrata in grande dietro al prodotto */
  word: string
}

/** Numerazione sequenziale per categoria, indipendente dall'ordine delle piattaforme di consegna. */
export const products: Product[] = (() => {
  const counters = new Map<CategoryId, number>()
  return rawProducts.map((p) => {
    if (!p.number) return p
    const n = (counters.get(p.category) ?? 0) + 1
    counters.set(p.category, n)
    return { ...p, number: String(n).padStart(2, '0') }
  })
})()

export const signatures: Signature[] = [
  { productId: 'blaze-smashed', word: 'BLAZE', tagline: 'Il burger che porta il nome di casa: pulled pork, bacon e doppia salsa.' },
  { productId: 'atomic-smashed', word: 'ATOMIC', tagline: 'Doppio cheddar, doppio bacon e cipolla croccante. Niente mezze misure.' },
  { productId: 'wassup-dude', word: 'DUDE', tagline: 'La maionese al tartufo incontra il bacon croccante.' },
  { productId: 'big-frank', word: 'FRANK', tagline: 'Doppia carne, doppio bacon, doppio cheddar e la salsa Frank.' },
  { productId: 'oklahoma-2', word: 'OKLA', tagline: 'Provolone, cipolla caramellata e jalapeños per chi cerca carattere.' },
  { productId: 'crispy-chicken', word: 'CRISPY', tagline: 'Pollo in panatura di corn flakes, bacon, cheddar e salsa crispy.' },
]

export const productById = (id: string): Product | undefined => products.find((p) => p.id === id)

export const minPrice = (p: Product): number => Math.min(...p.variants.map((v) => v.price))

const eur = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })
export const formatPrice = (n: number): string => eur.format(n)
