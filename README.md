# keyform®

**Hardware for human expression.**

KEYFORM is a mechanical keyboard and desk accessories storefront built as a frontend engineering assessment for **Quickeee** (Software Development Intern). It focuses on clean industrial design, strict single-source-of-truth pricing, predictable client-side state, and accessible interactions across desktop and mobile.

> **Live Demo:** https://keyform-phi.vercel.app/

---

## Screenshots

![KEYFORM Desktop Hero](docs/screenshots/hero-desktop.png)

| Catalogue (`/` — Hover Spotlight) | Shopping Bag (`/bag`) |
| :---: | :---: |
| ![KEYFORM Product Catalogue](docs/screenshots/catalogue-desktop.png) | ![KEYFORM Shopping Bag](docs/screenshots/bag-desktop.png) |

| Coupons & Offers (`/coupons`) | Checkout (`/checkout`) |
| :---: | :---: |
| ![KEYFORM Coupons](docs/screenshots/coupons-desktop.png) | ![KEYFORM Checkout](docs/screenshots/checkout-desktop.png) |

| Order Confirmation (`/success`) | Mobile View (`390×844`) |
| :---: | :---: |
| ![KEYFORM Order Confirmation](docs/screenshots/success-desktop.png) | <img src="docs/screenshots/catalogue-mobile.png" alt="KEYFORM Mobile Catalogue" width="260" /> |

---

## Quick Start

```bash
npm install
npm run dev      # Start local Vite dev server
npm test         # Run Vitest unit tests
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
```

Requires Node.js 18+. No backend, API keys, or environment variables are needed.

---

## Technology Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | React 18 + Vite 6 | Lightweight SPA with fast builds and zero framework bloat |
| Language | JavaScript (ESM) | Straightforward, easy to read and review |
| Styling | Plain CSS (`src/styles.css`) | Direct control over custom design tokens, borders, keycap bevels, and responsive grid |
| Routing | React Router v6 | Clean client-side routing across all five screens with SPA fallback via `vercel.json` |
| State | Context API + `useReducer` + `localStorage` | Predictable, auditable shopping state without Redux overhead |
| Icons | `lucide-react` | Crisp 1.75px stroke line icons matching the editorial hardware look |
| Testing | Vitest | Fast unit testing for pure pricing, coupon, and payment validation logic |

No component libraries, Tailwind, TypeScript, PDF generators, or backend services were added.

---

## Five-Screen Shopping Flow

1. **Catalogue (`/`)** — Asymmetric editorial hero, 12 products across Keyboards, Keycaps, Switches, and Accessories, search (name, SKU, brand, specs, variants), category keycap tabs, price filter panel, sorting (Featured, Price low–high, Price high–low, Highest discount), skeleton loading state, slide-over wishlist drawer, desktop variant popover, and mobile variant bottom sheet.
2. **Shopping Bag (`/bag`)** — Editable color/option selectors (changing a variant to match an existing bag item merges them), quantity stepper, remove with Undo banner, move to wishlist, segmented keycap-inspired free-delivery meter, automatic coupon invalidation notice, sticky desktop order summary, compact mobile sticky checkout bar, and empty-bag technical illustration.
3. **Coupons (`/coupons`)** — Ticket-inspired Available and Unavailable sections, dynamic `BEST ELIGIBLE OFFER` ranking sorted first, exact savings, unlock amounts, manual code entry (case-insensitive, trimmed), inline errors for invalid/expired/ineligible codes, copy code, and expandable terms.
4. **Checkout (`/checkout`)** — Fictional saved delivery address, address picker and add/edit modal dialog, delivery slots with estimated date, sticky order summary reusing `PriceSummary`, and four accessible radio-based mocked payment methods (UPI, Card, Net banking, Cash on delivery).
5. **Order Confirmation (`/success`)** — Signal-orange mechanical `ENTER / 2.25U` keycap graphic with keypress animation (reduced-motion safe), COD vs online payment status copy, industrial dashed receipt panel, refresh persistence, self-contained HTML receipt download, and Web Share / clipboard summary fallback.

---

## Project Structure

```text
keyform/
├── public/
│   ├── favicon.svg
│   └── products/          # Optimized local studio product imagery (12 files)
├── src/
│   ├── components/
│   │   ├── Layout.jsx
│   │   ├── PaymentMethods.jsx
│   │   ├── PriceSummary.jsx
│   │   ├── ProductCard.jsx
│   │   └── VariantPicker.jsx
│   ├── context/
│   │   └── ShopContext.jsx
│   ├── data/
│   │   ├── coupons.js
│   │   └── products.js
│   ├── pages/
│   │   ├── Bag.jsx
│   │   ├── Catalogue.jsx
│   │   ├── Checkout.jsx
│   │   ├── Coupons.jsx
│   │   └── Success.jsx
│   ├── utils/
│   │   ├── pricing.js
│   │   └── validation.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── tests/
│   ├── pricing.test.js
│   └── validation.test.js
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

---

## Pricing & State Architecture

- **Single pricing engine (`src/utils/pricing.js`)**: Pure functions compute total MRP, selling-price subtotal, product discount, coupon discount, delivery fee, final payable, total savings, amount needed for free delivery, and COD eligibility. Bag, Coupons, Checkout, and Success all read from this same logic.
- **Business rules**:
  - Free delivery strictly above **₹999** (₹49 fee at ₹999 or below; ₹0 when empty).
  - Delivery and coupon eligibility use the selling-price subtotal **before** coupons.
  - Only one coupon can be applied at a time; percentage discounts round to whole rupees and respect caps; coupon discounts never exceed subtotal.
  - Cash on Delivery is eligible strictly below **₹5,000** final payable.
  - Indian currency formatting (`₹12,499`) throughout.
- **Minimal persistence (`src/context/ShopContext.jsx`)**:
  - Only raw `{ bag, wishlist, appliedCouponCode }` is saved to `localStorage` (`keyform_shop_state_v1`) — **no derived totals** are duplicated in state or storage.
  - Invalid/corrupted JSON, unknown product IDs, bad variants, and expired persisted coupons are sanitized safely on load.
  - Separate keys store fictional addresses (`keyform_addresses_v1`), the latest safe order snapshot (`keyform_last_order_v1`) for `/success` refresh resilience, and optionally the last-used payment method ID (`keyform_last_payment_method_v1`) — **never card numbers, CVVs, or UPI IDs**.

---

## Design Direction & Rationale

- **Industrial editorial identity**: Warm archival paper (`#F2F0E9`), elevated crisp paper (`#FAF9F6`), deep carbon ink (`#171717`), hairline borders (`#D6D3CA`), muted olive-grey metadata (`#68665F`), forest green savings (`#286344`), and sparing signal orange (`#E64D24`) reserved for primary actions and hardware callouts.
- **Typography**: `Space Grotesk` for display/headings, `Inter` for body and controls, and `IBM Plex Mono` (`tabular-nums`) for SKUs, specs, and pricing.
- **Tactile hardware cues**: Keycap-bevel category tabs and buttons with subtle press translation, ticket-stub coupons with dashed perforations, invoice-style order summaries, and a mechanical Enter-key confirmation graphic instead of a generic green checkmark.
- **Calm checkout**: Checkout strips away marketing chrome and separates delivery, payment, and summary cleanly so focus stays on accuracy and trust.

---

## Payment Simulation Instructions

This storefront performs **no real payments** and sends **no data** to any server. Enter **dummy test details only**:

- **UPI**: Pick a quick app (`Google Pay`, `PhonePe`, `Paytm`) or enter any valid-format dummy UPI ID (e.g. `aarav@okicici`).
  - **Failure recovery demo**: Enter **`fail@upi`** to trigger a predictable simulated payment decline. Your bag stays intact, and you can retry or switch payment methods.
- **Card**: Use the fictional masked saved card (`Visa •••• 4242` with any 3-digit CVV), or click **Use demo card** to populate `4111 1111 1111 1111` (valid Luhn Visa test card, expiry `08/29`, CVV `123`). Visa, Mastercard, and RuPay prefixes are detected automatically.
- **Net banking**: Pick one of the 6 quick-pick Indian banks or select from the full mock list.
- **Cash on delivery**: Available only when final payable is strictly below ₹5,000; automatically disabled at ₹5,000 and above.

---

## Automated Tests

Run with `npm test` (`vitest run`).

Current results: **2 test files passed, 29 tests passed**.

- **`tests/pricing.test.js` (14 tests)**: Empty bag, quantities, product discounts, ₹999/₹1,000 delivery boundary, pre-coupon delivery eligibility, flat & percentage coupons, rounding & caps, min-order boundaries, expired/invalid/case-insensitive codes, best-offer ranking and ordering, expired-coupon handling inside `calculatePricing`, subtotal cap, COD at ₹4,999/₹5,000, and INR formatting.
- **`tests/validation.test.js` (15 tests)**: Valid/invalid UPI IDs, `fail@upi`, card grouping, Visa/Mastercard/RuPay detection, Luhn checksums, expiry formatting and expired/invalid months, CVV, saved vs new card, mobile/PIN/address validation, method-scoped validity, COD boundaries, immutable order snapshots without credentials, COD `"Due on delivery"` snapshots, and HTML receipt escaping.

---

## Key Engineering Decisions & Trade-offs

- **Clearing the bag on order completion (not on "Continue shopping")**: `completeOrder()` immediately clears the purchased bag and applied coupon when creating the immutable snapshot. This prevents resubmitting a completed order via browser Back navigation and ensures revisiting an old `/success` page never clears a newly built bag.
- **Native HTML Blob receipts**: Generating a self-contained, escaped printable HTML receipt avoids adding a heavy PDF library while remaining readable, printable to PDF via any browser, and safe against XSS.
- **Pure-CSS responsive design system**: Keeps the final JS/CSS bundle small (`~49 kB` CSS, `~287 kB` JS uncompressed) with exact fidelity to the approved Stitch designs.
- **Optimized local assets**: The duplicate hero PNG was removed and all 12 product photos were resized and compressed locally (reducing `public/products/` from `8.45 MB` to `0.63 MB`, a **92.6%** reduction) with zero added runtime dependencies.

---

## Known Limitations

- **Single image per product**: Hover/swipe multi-angle logic is built into `ProductCard`, but each product currently ships with one verified studio image rather than fabricated mismatched angles, so carousel dots and frame counters are hidden on single-image cards.
- **Frontend-only persistence**: Orders, addresses, and wishlist live in `localStorage` and are browser-local. Only the latest order snapshot is kept (no full order history).
- **Simulated payments only**: No real UPI verification, bank redirects, or payment gateway integration.
- **Receipt download/share**: Browser download behavior and Web Share API support vary by OS/browser (clipboard copy fallback is provided when Web Share is unavailable).

---

## What I Would Improve With More Time

- Add authentic multi-angle studio photography (top-down, side profile, detail crop) per product so hover/swipe carousels showcase real hardware perspectives.
- Add product detail routes (`/product/:id`) with switch force-curve specs and layout diagrams.
- Add React Testing Library / Playwright E2E tests in CI covering DOM interactions, focus trapping, and receipt downloads automatically.
- Add a backend order service with server-side pricing validation and real payment gateway webhooks for production deployment.

---

## Acknowledgements & Transparency

- **Design system & layout references**: Approved desktop and mobile designs were created with **Google Stitch** (stored locally under `references/` and excluded from Git).
- **AI-assisted development**: Code scaffolding, CSS implementation, QA checks, and test drafting were completed with AI coding assistance and reviewed/tested directly in the repository.
- **Product imagery**: `prod_kf75_tactile.jpg` and `prod_puller_kit.jpg` come from the exported Stitch reference assets; the other 10 product URLs in the Stitch export returned Google Sign-In redirects when fetched offline, so cohesive matching studio product renders were generated locally and optimized into `public/products/`.
