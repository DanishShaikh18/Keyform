export const HERO_IMAGE = '/products/prod_kf75_tactile.jpg';

export const CATEGORIES = ['All', 'Keyboards', 'Keycaps', 'Switches', 'Accessories'];

export const PRICE_RANGES = [
  { id: 'all', label: 'All prices' },
  { id: 'under-2000', label: 'Under ₹2,000' },
  { id: '2000-6000', label: '₹2,000 – ₹6,000' },
  { id: 'above-6000', label: 'Above ₹6,000' },
];

export const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: Low to high' },
  { id: 'price-desc', label: 'Price: High to low' },
  { id: 'discount-desc', label: 'Highest discount' },
];

export const PRODUCTS = [
  {
    id: 'KF-KB01',
    brand: 'keyform®',
    name: 'KEYFORM 75 Tactile',
    category: 'Keyboards',
    spec: '75% layout · Gasket mount · Hot-swap',
    description:
      'CNC-machined 6063-T6 aluminum 75% mechanical keyboard with silicone gasket mounting, hot-swap PCB, and 6.5° ergonomic typing angle.',
    price: 12499,
    mrp: 14999,
    images: ['/products/prod_kf75_tactile.jpg'],
    colors: [
      { name: 'Cream / Carbon', hex: '#E8E5DC' },
      { name: 'Monolith Black', hex: '#171717' },
      { name: 'Signal Orange', hex: '#E64D24' },
    ],
    optionLabel: 'SWITCH TYPE',
    options: ['Tactile 55g', 'Linear 45g', 'Silent 48g'],
  },
  {
    id: 'KF-KB02',
    brand: 'keyform®',
    name: 'KEYFORM 65 Mono',
    category: 'Keyboards',
    spec: '65% wireless · Carbon aluminum',
    description:
      'Compact 65% wireless instrument finished in matte carbon anodization with tri-mode connectivity and sound-dampened plate foam.',
    price: 10499,
    mrp: 12499,
    images: ['/products/prod_kf65_mono.jpg'],
    colors: [
      { name: 'Monolith Black', hex: '#171717' },
      { name: 'Cream / Carbon', hex: '#E8E5DC' },
    ],
    optionLabel: 'SWITCH TYPE',
    options: ['Linear 45g', 'Tactile 55g'],
  },
  {
    id: 'KF-KB03',
    brand: 'keyform®',
    name: 'KEYFORM 80 Studio',
    category: 'Keyboards',
    spec: '80% TKL · Retro beige PBT',
    description:
      'Tenkeyless studio reference board pairing classic warm beige dye-sublimated PBT keycaps with a rigid aluminum internal weight.',
    price: 11999,
    mrp: 13999,
    images: ['/products/prod_kf80_studio.jpg'],
    colors: [
      { name: 'Retro Beige', hex: '#E8E5DC' },
      { name: 'Slate Grey', hex: '#68665F' },
    ],
    optionLabel: 'SWITCH TYPE',
    options: ['Tactile 55g', 'Linear 45g'],
  },
  {
    id: 'KF-KB04',
    brand: 'keyform®',
    name: 'KEYFORM 40 Macro',
    category: 'Keyboards',
    spec: '4×4 programmable · Brass encoder',
    description:
      'Programmable 16-key macropad with a knurled solid brass rotary encoder for timeline scrubbing, audio levels, and studio shortcuts.',
    price: 4999,
    mrp: 5999,
    images: ['/products/prod_kf40_macro.jpg'],
    colors: [
      { name: 'Anodized Silver', hex: '#D6D3CA' },
      { name: 'Carbon Black', hex: '#171717' },
    ],
    optionLabel: 'SWITCH TYPE',
    options: ['Tactile 55g', 'Linear 45g'],
  },
  {
    id: 'KF-KC01',
    brand: 'keyform®',
    name: 'Swiss Cream PBT Set',
    category: 'Keycaps',
    spec: 'Cherry profile · 142 keys · Dye-sub',
    description:
      'Thick 1.6mm PBT keycap set featuring warm archival cream alphas, crisp legends, and interchangeable accent modifiers.',
    price: 3499,
    mrp: 4299,
    images: ['/products/prod_keycap_swiss.jpg'],
    colors: [
      { name: 'Cream + Orange', hex: '#E64D24' },
      { name: 'Cream + Carbon', hex: '#171717' },
    ],
    optionLabel: 'KIT',
    options: ['Base 142-Key', 'Base + Numpad'],
  },
  {
    id: 'KF-KC02',
    brand: 'keyform®',
    name: 'Industrial Carbon Set',
    category: 'Keycaps',
    spec: 'OEM profile · Matte charcoal PBT',
    description:
      'Low-glare textured PBT keycaps moulded in deep charcoal with subtle high-contrast sub-legends engineered to resist shine.',
    price: 2999,
    mrp: 3499,
    images: ['/products/prod_keycap_industrial.jpg'],
    colors: [
      { name: 'Charcoal', hex: '#171717' },
      { name: 'Warm Grey', hex: '#68665F' },
    ],
    optionLabel: 'KIT',
    options: ['Base 108-Key', 'Full 136-Key'],
  },
  {
    id: 'KF-SW01',
    brand: 'keyform®',
    name: 'Tactile Orange Switches',
    category: 'Switches',
    spec: '55g bottom-out · Factory lubed',
    description:
      'Crisp, rounded tactile bump switches with long-pole stems and light factory lubrication for a clean, resonant typing profile.',
    price: 1299,
    mrp: 1599,
    images: ['/products/prod_switch_tactile.jpg'],
    colors: [
      { name: 'Orange Stem', hex: '#E64D24' },
      { name: 'Clear Housing', hex: '#FAF9F6' },
    ],
    optionLabel: 'PACK SIZE',
    options: ['36 Switches', '72 Switches'],
  },
  {
    id: 'KF-SW02',
    brand: 'keyform®',
    name: 'Linear Graphite Switches',
    category: 'Switches',
    spec: '45g actuation · POM stem',
    description:
      'Ultra-smooth linear mechanical switches engineered with self-lubricating POM stems and dual-stage stainless steel springs.',
    price: 1199,
    mrp: 1499,
    images: ['/products/prod_switch_linear.jpg'],
    colors: [
      { name: 'Graphite', hex: '#68665F' },
      { name: 'Cream Stem', hex: '#E8E5DC' },
    ],
    optionLabel: 'PACK SIZE',
    options: ['36 Switches', '72 Switches'],
  },
  {
    id: 'KF-AC01',
    brand: 'keyform®',
    name: 'Merino Grid Desk Mat',
    category: 'Accessories',
    spec: '900×400mm · 4mm wool felt',
    description:
      'Dense 4mm Merino wool felt desk surface with anti-slip backing and subtle drafting-grid markings to anchor keyboard acoustics.',
    price: 2199,
    mrp: 2699,
    images: ['/products/prod_deskmat_grid.jpg'],
    colors: [
      { name: 'Charcoal Felt', hex: '#171717' },
      { name: 'Warm Stone', hex: '#D6D3CA' },
    ],
    optionLabel: 'DIMENSIONS',
    options: ['900×400mm', '700×300mm'],
  },
  {
    id: 'KF-AC02',
    brand: 'keyform®',
    name: 'Coiled LEMO USB-C Cable',
    category: 'Accessories',
    spec: 'Braided carbon · Quick-detach',
    description:
      'Double-sleeved techflex USB-C coiled cable fitted with a precision push-pull metallic quick-detach connector.',
    price: 1999,
    mrp: 2399,
    images: ['/products/prod_cable_coiled.jpg'],
    colors: [
      { name: 'Carbon / Orange', hex: '#E64D24' },
      { name: 'Monochrome', hex: '#171717' },
    ],
    optionLabel: 'LENGTH',
    options: ['1.5m Standard', '2.0m Studio'],
  },
  {
    id: 'KF-AC03',
    brand: 'keyform®',
    name: 'Smoked Walnut Wrist Rest',
    category: 'Accessories',
    spec: 'CNC beveled timber · Matte oil',
    description:
      'Kiln-dried solid walnut wrist rest milled to match a 6.5° typing slope and hand-finished with zero-sheen natural matte oil.',
    price: 1499,
    mrp: 1899,
    images: ['/products/prod_wristrest_walnut.jpg'],
    colors: [
      { name: 'Smoked Walnut', hex: '#474742' },
      { name: 'Natural Ash', hex: '#D6D3CA' },
    ],
    optionLabel: 'LAYOUT FIT',
    options: ['65% Compact', '75% / TKL'],
  },
  {
    id: 'KF-AC04',
    brand: 'keyform®',
    name: 'CNC Puller & Brush Kit',
    category: 'Accessories',
    spec: 'Knurled steel · Switch & keycap',
    description:
      'Essential bench maintenance kit featuring a wire keycap puller, hardened stainless switch puller, and anti-static dusting brush.',
    price: 399,
    mrp: 499,
    images: ['/products/prod_puller_kit.jpg'],
    colors: [
      { name: 'Raw Steel', hex: '#D6D3CA' },
      { name: 'Black Oxide', hex: '#171717' },
    ],
    optionLabel: 'EDITION',
    options: ['Standard Kit', 'With Case'],
  },
];

export const PRODUCT_MAP = Object.fromEntries(PRODUCTS.map((product) => [product.id, product]));

export function getDefaultVariant(product) {
  return {
    color: product.colors[0].name,
    option: product.options[0],
  };
}
