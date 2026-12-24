# SK Store Architecture

## Overview

This is a React/Vite, client-rendered storefront with no backend integration.
SK Store currently demonstrates fragrance, watches, eyewear, wallets, bracelets,
and shoes. Page sections read from category and product data instead of
embedding individual products into layouts. The current cart is in memory only.
Checkout prepares a customer-controlled WhatsApp share link; it does not save
or transmit an order.

## Routes

| Route | Page |
| --- | --- |
| `/` | Home: hero carousel, category rail, category-filtered product groups, editorial sections |
| `/shop` | All products with search and sorting |
| `/shop/:categorySlug` | Products filtered by category |
| `/products/:slug` | Product details, variants, pricing, and add-to-cart |
| `/story` | Brand story |
| `/about` | Redirects to `/story` |
| `/journal` | Editorial index |
| `/journal/:slug` | Editorial article |
| `/support` | Delivery and support information |
| `/admin/appearance` | Local-only global theme and per-category visual preset controls |
| `/admin` | Redirects to `/admin/appearance` |
| `*` | Not-found page |

`src/App.jsx` owns route declarations, shared site chrome, route-specific page
titles, scroll-to-top behavior, and reveal-on-scroll observation.

`src/store/AppearanceContext.jsx` owns the global theme and palette, category
visual presets, announcement text, optional logo path, hero CTA, and sample
product merchandising overrides. It persists them in browser `localStorage`
under `sk-appearance-settings`. The public header toggle and
`/admin/appearance` settings page update the same preferences. Light ivory is
the default when no valid local preference exists. This demonstration page has
no authentication and is not a secure production admin console.

## Data and pricing model

`src/data/catalog.js` is the local source of truth for categories, products, and
the hero campaign. Category records include page imagery, copy, and a default
presentation preset. A product refers to its
category by `categoryId`; its category label is looked up from the category
collection, so renaming a category does not leave stale category names on
product records.

The current product shape includes:

- Identity and display: `id`, `slug`, `name`, `categoryId`, `subtitle`,
  `description`, `image`, `highlights`, and `details`.
- Merchandising and availability: optional `salesLabel`, `featured`, and
  `stockStatus`.
- Pricing: base `price`, optional `salePrice`, and one or more `variants`.
  Variants may override `price` and `salePrice`. An explicit variant
  `salePrice: null` means that variant is not on sale, even if the product has a
  sale price.
- Ratings and reviews for the sample product content.
- `audience` for optional merchandising segmentation in the sample catalog.

`getPricing(product, variant)` resolves the selected variant's effective
prices, applies a sale only when it is below the base price, and calculates the
discount percentage. The shop's offer sort and product cards use this same
helper. `formatPrice` formats the current sample prices as Pakistani rupees.

The local admin can override sample product regular/sale pricing and its
optional offer label; pricing overrides are resolved consistently for cards,
product details, and shop sorting. To connect a future admin or API, replace
the local data source while preserving these IDs and fields. Product/category
CRUD, image upload, authentication, inventory sync, and server persistence are
intentionally not implemented in this frontend milestone. For a multi-image
product gallery, extend the current `image` field to an image collection and
update the shared product media components rather than creating
category-specific layouts.

## UI and state flow

- `src/components/SiteHeader.jsx` and `SiteFooter.jsx` provide shared navigation,
  a right-side drawer with collection links and theme control, expanding
  autocomplete search, cart trigger, and footer links.
- `HeroCarousel.jsx` reads the campaign slides, supports timed and manual
  changes, and respects reduced-motion preferences.
- `CategoryBubbleRail.jsx` reads categories in reversed order and links to
  category routes while its duplicated visual track animates continuously from
  left to right.
- `HomePage.jsx` filters the catalog by category. The all-products view groups
  products into category sections; the story/editorial sections follow them.
- `ProductGrid.jsx` renders reusable compact `ProductCard.jsx` components.
  Cards provide category labels, optional offer/discount badges, regular/sale
  pricing, and a quick-add control. Product details retain full product
  information and variant selection.
- `src/store/StoreContext.jsx` owns the in-memory cart, drawer and checkout
  visibility, quantity updates, removals, and totals. `CartDrawer.jsx` presents
  the cart; `CheckoutDialog.jsx` builds the user-initiated share message.
- `src/pages/AdminAppearancePage.jsx` provides browser-local branding, palette,
  category presentation, and sample-product merchandising controls. It cannot
  create products/categories or edit product media/content.
- `Icon.jsx` centralizes the small inline SVG icon set.
- `src/pages/` contains the route-level home, shop, product, story, journal,
  article, support, and not-found views.
- `src/styles.css` contains the shared visual system, motion, responsive
  layouts, theme palettes, drawer, compact cards, category presentations, and
  left-to-right category marquee, with mobile as the primary viewport.
- `src/main.jsx`, `index.html`, and `vite.config.js` initialize the React app,
  provide document metadata/fonts, and configure Vite's automatic JSX runtime.

## Root project files

- `requirements1.md` — original project brief.
- `requirements2.md` — scoped frontend requirements and acceptance criteria.
- `ARCHITECTURE.md` — this architecture and extension guide.
- `tracker.md` — task status, validation, and file-by-file work log.
- `cmd.md` — Windows setup, run, build, and preview commands.
- `package.json` / `package-lock.json` — frontend dependencies and scripts.

## Local commands

Use the commands in `cmd.md` from the project root. Package scripts invoke Vite
through Node directly because the Windows project path contains `&`, which can
break npm's generated `.cmd` shim when launching the Vite executable.
