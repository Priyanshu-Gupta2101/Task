// Fictional catalogue data for the Velmora storefront demo.
import { COLORWAYS, frontView, budsView, standView, cableView, speakerView, caseView } from './art.js';

export const CURRENCY = 'USD';
export const FREE_SHIPPING_THRESHOLD = 300;
export const MAX_QTY = 5;

export const PRODUCT = {
  id: 'arc-one',
  name: 'Arc One',
  tagline: 'Wireless noise-cancelling headphones',
  basePrice: 349,
  compareAt: 429,
  rating: 4.7,
  reviewCount: 1284,
  colors: ['onyx', 'sandstone', 'sage', 'midnight', 'clay'],
  editions: [
    { id: 'standard', name: 'Standard', delta: 0, note: 'Headphones, soft pouch, USB-C cable' },
    { id: 'travel', name: 'Travel Kit', delta: 40, note: 'Adds hard-shell case + flight adapter' },
    { id: 'studio', name: 'Studio Bundle', delta: 90, note: 'Adds aluminium stand + braided 3.5 mm cable' },
  ],
};

// Stock per colour/edition. 0 = sold out.
export const STOCK = {
  onyx: { standard: 42, travel: 18, studio: 6 },
  sandstone: { standard: 27, travel: 3, studio: 11 },
  sage: { standard: 14, travel: 9, studio: 0 },
  midnight: { standard: 0, travel: 7, studio: 2 },
  clay: { standard: 0, travel: 0, studio: 0 },
};

export const colorInStock = (color) => Object.values(STOCK[color]).some((n) => n > 0);

export function variantSku(color, edition) {
  return `${PRODUCT.id}:${color}:${edition}`;
}

/** Accessories and related products (also purchasable from the rail). */
export const RELATED = [
  { id: 'arc-buds', name: 'Arc Buds', blurb: 'True wireless · ANC', price: 199, compareAt: 0, rating: 4.6, color: 'sandstone', art: budsView },
  { id: 'halo-stand', name: 'Halo Stand', blurb: 'Machined aluminium', price: 79, compareAt: 99, rating: 4.8, color: 'onyx', art: standView },
  { id: 'pebble', name: 'Pebble Speaker', blurb: 'Portable · 24 h', price: 149, compareAt: 0, rating: 4.5, color: 'sage', art: speakerView },
  { id: 'braided-cable', name: 'Braided Cable', blurb: '3.5 mm · 1.8 m', price: 29, compareAt: 0, rating: 4.4, color: 'midnight', art: cableView },
  { id: 'travel-case', name: 'Travel Case', blurb: 'Fits Arc One folded', price: 49, compareAt: 0, rating: 4.7, color: 'midnight', art: (c, l) => caseView(c, l, { withPhones: false }) },
  { id: 'arc-one-sand', name: 'Arc One', blurb: 'Sandstone edition', price: 349, compareAt: 429, rating: 4.7, color: 'sandstone', art: frontView, isMain: true },
];

/** Resolve any cart SKU into display data. */
export function resolveSku(sku) {
  const [id, color, edition] = sku.split(':');
  if (id === PRODUCT.id) {
    const ed = PRODUCT.editions.find((e) => e.id === edition);
    const cw = COLORWAYS[color];
    if (!ed || !cw) return null;
    return {
      sku, name: PRODUCT.name, variant: `${cw.name} · ${ed.name}`,
      price: PRODUCT.basePrice + ed.delta, color,
      stock: STOCK[color][edition],
      image: (label) => frontView(cw, label),
    };
  }
  const r = RELATED.find((x) => x.id === id);
  if (!r) return null;
  return { sku, name: r.name, variant: r.blurb, price: r.price, color: r.color, stock: 20, image: (label) => r.art(COLORWAYS[r.color], label) };
}

export const RATING_BREAKDOWN = { 5: 1010, 4: 180, 3: 52, 2: 24, 1: 18 };

export const REVIEWS = [
  { id: 1, name: 'Maya R.', location: 'Portland, OR', rating: 5, date: '2026-12-02', title: 'The quietest flight I’ve had', body: 'Wore these on a 14-hour flight and forgot the engines existed. The headband pressure is gentle enough that I slept in them. Battery was still at 70% when we landed.', verified: true, color: 'Sandstone', helpful: 48 },
  { id: 2, name: 'Daniel K.', location: 'Toronto, ON', rating: 5, date: '2026-11-21', title: 'Warm, detailed, not fatiguing', body: 'Coming from studio monitors I expected a bass-heavy consumer tuning. Instead the mids are clean and the treble is smooth. The EQ in the app is a nice bonus but I left it flat.', verified: true, color: 'Onyx', helpful: 31 },
  { id: 3, name: 'Priya S.', location: 'Austin, TX', rating: 4, date: '2026-11-09', title: 'Gorgeous, slightly heavy for running', body: 'Build quality is exceptional and the Sage colour is even nicer in person. Knocked off a star because they are not made for workouts, which is fair, they never claimed to be.', verified: true, color: 'Sage', helpful: 22 },
  { id: 4, name: 'Tom W.', location: 'London, UK', rating: 5, date: '2026-10-30', title: 'Multipoint that actually works', body: 'Switches between my laptop and phone instantly. Calls sound clear on the other end even on a busy street.', verified: false, color: 'Midnight', helpful: 17 },
  { id: 5, name: 'Lena M.', location: 'Berlin, DE', rating: 3, date: '2026-10-18', title: 'Great sound, touch controls take practice', body: 'Audio and ANC are excellent. I kept pausing music by accident when adjusting the fit during the first week. Turning off “tap to pause” in the app fixed it.', verified: true, color: 'Onyx', helpful: 12 },
  { id: 6, name: 'Chris A.', location: 'Denver, CO', rating: 5, date: '2026-10-04', title: 'Worth the upgrade', body: 'The travel kit case is properly rigid and the flight adapter is a thoughtful touch. Everything about the unboxing feels premium.', verified: true, color: 'Sandstone', helpful: 9 },
  { id: 7, name: 'Hana T.', location: 'Osaka, JP', rating: 4, date: '2026-09-22', title: 'Comfortable for long sessions', body: 'I wear glasses and there is no pinching after 4–5 hours. Would love a slightly smaller fold for my bag.', verified: true, color: 'Midnight', helpful: 6 },
  { id: 8, name: 'Owen P.', location: 'Dublin, IE', rating: 2, date: '2026-09-10', title: 'Left cup crackled — support was great', body: 'Mine developed a crackle after two weeks. Velmora sent a replacement before I even shipped the old pair back. Replacement has been flawless.', verified: true, color: 'Onyx', helpful: 14 },
  { id: 9, name: 'Sofia L.', location: 'Madrid, ES', rating: 5, date: '2026-08-28', title: 'Design object and daily driver', body: 'They look beautiful on the stand on my desk, and the sound stage is wider than any closed-back headphones I have owned.', verified: false, color: 'Sage', helpful: 4 },
];
