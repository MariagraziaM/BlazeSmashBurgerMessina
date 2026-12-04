/**
 * Dati del punto vendita. Tutti i valori sono stati verificati su fonti
 * pubbliche (vedi docs/FONTI.md). Prima della pubblicazione il proprietario
 * deve confermare i campi elencati in docs/DA-CONFERMARE.md.
 */

export interface DeliveryPartner {
  id: 'justeat' | 'deliveroo' | 'glovo'
  name: string
  url: string
  /** Colore di marca usato solo come accento al passaggio del mouse */
  color: string
  ink: string
}

export interface OpeningSlot {
  days: string
  hours: string
}

export const site = {
  brand: 'Blaze',
  fullName: 'Blaze – Premium Smash Burger',
  localName: 'Blaze SmashBurger Messina',
  slogan: 'LET’S SMASH!',
  founded: 2018,
  franchisingSince: 2024,

  address: {
    street: 'Via Ettore Lombardo Pellegrino 34',
    postalCode: '98123',
    city: 'Messina',
    region: 'ME',
    country: 'IT',
  },
  geo: { lat: 38.184711, lng: 15.555817 },
  plusCode: '5HM4+V8 Messina',

  phone: {
    display: '090 369 4931',
    international: '+39 090 369 4931',
    href: 'tel:+390903694931',
  },

  maps: {
    place:
      'https://www.google.com/maps/search/?api=1&query=Blaze+SmashBurger+Messina+Via+Ettore+Lombardo+Pellegrino+34',
    directions: 'https://www.google.com/maps/dir/?api=1&destination=38.184711,15.555817',
  },

  services: ['Asporto', 'Consegna a domicilio'],

  delivery: [
    {
      id: 'justeat',
      name: 'Just Eat',
      url: 'https://www.justeat.it/restaurants-blaze-premium-smash-burger-messina/menu',
      color: '#FF8000',
      ink: '#111111',
    },
    {
      id: 'deliveroo',
      name: 'Deliveroo',
      url: 'https://deliveroo.it/it/menu/messina/messina-centro/blaze-smashburger-messina-via-ettore-lombardo-pellegrino-34',
      color: '#00CCBC',
      ink: '#111111',
    },
    {
      id: 'glovo',
      name: 'Glovo',
      url: 'https://glovoapp.com/it/it/messina/stores/blaze-smash-burger-mes',
      color: '#FFC244',
      ink: '#111111',
    },
  ] satisfies DeliveryPartner[],

  /**
   * Profili social del punto vendita: nessun profilo ufficiale di Messina è
   * stato verificato. Aggiungere qui gli URL confermati dal proprietario e
   * verranno mostrati nel footer.
   */
  social: [] as { label: 'Instagram' | 'Facebook' | 'TikTok'; url: string }[],

  /**
   * Orari: disponibili solo dalle piattaforme di consegna, quindi nascosti
   * finché il proprietario non li conferma (vedi docs/DA-CONFERMARE.md).
   */
  showOpeningHours: false,
  openingHours: [
    { days: 'Martedì – Sabato', hours: '11:00 – 15:00 · 18:00 – 23:00' },
    { days: 'Domenica e lunedì', hours: '18:00 – 23:00' },
  ] satisfies OpeningSlot[],

  /** Mostra i prezzi (rilevati sulle piattaforme di consegna) nel menu */
  showPrices: true,
} as const

export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'capitolo-3', label: 'Lo Smash' },
  { id: 'locale', label: 'Il Locale' },
] as const

export const fullAddress = `${site.address.street}, ${site.address.postalCode} ${site.address.city}`
