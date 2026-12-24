# SK Store — Frontend-Only Storefront Requirements

## 1. Purpose

Build a polished, animated, mobile-first, multi-page storefront for SK Store.
Fragrance is one current category, alongside watches, eyewear, wallets,
bracelets, and shoes. The product and category model must remain generic enough
to support additional product types later. This document narrows the original
full-stack blueprint to a complete frontend prototype that runs locally without
a server.

## 2. Scope and boundaries

### Included

- Responsive home, shop/category, product detail, story, journal/article, and
  support pages with direct URLs and shared navigation.
- A data-driven catalog that supports categories, products, variants, base and
  sale pricing, discount badges, and merchandising labels.
- Product search, category filters, sorting, product detail, and add-to-cart actions.
- A 3–5 slide hero carousel with smooth transitions, manual controls, and
  prominent shopping/story calls to action.
- An always-moving, interactive category bubble rail below the hero.
- A cart drawer with quantity controls, item removal, subtotal, and a checkout
  preview.
- A checkout form that opens a prefilled WhatsApp share link in the browser.
- A local-only appearance settings page to choose the light/dark storefront
  theme and color palette, configure the announcement, optional logo path, hero
  CTA, category presentation presets, and sample-product prices/offer labels;
  persist these settings in the current browser.
- A homepage catalog with category filters; the all-products view groups items
  under category headings, and a selected filter shows only that category.
- Compact product cards with optional offer labels, regular/sale prices, and a
  calculated discount, without long option/specification blocks.
- Editorial brand/story sections, promotional messaging, and a complete footer.
- Client-side interactions, clear demo-state messaging, and responsive motion.

### Explicitly excluded

- Backend or API integration, database writes, or authentication.
- Full product/category creation and editing, authentication, and backend
  settings APIs. The browser-only admin can edit sample product merchandising
  and prices but cannot add products/categories or edit product media/content.
- Password, email, or account creation flows.
- Payment processing, inventory synchronization, or real order confirmation.
- Claims that a cart, customer detail, or order has been saved or transmitted.
- Image upload and a shared content-management or live offer-management system.
- Shared or server-synced product and appearance settings; appearance
  preferences are local to the current browser and are not protected by
  authentication.

The local admin is a demonstrator, not a production admin console. It can change
the overall theme and palette, announcement text, optional logo path, hero CTA,
category-page presets, and sample product price/offer label. It cannot create
products/categories, edit product media or content, or sync settings to a
backend. The optional logo file is expected at `public/images/logo.png`.

The checkout must explain that order details are not saved by this demo. WhatsApp
is a user-initiated external handoff only; no WhatsApp API or automatic message
delivery is used. Do not invent a business phone number. Use a share link that
lets the customer choose a recipient.

The local catalog should be data-driven: category records have stable IDs/slugs,
labels, descriptions, imagery, and display order; product records refer to a
category ID and support name, description, images, highlights, options/variants,
base price, optional sale price, sales label, stock state, and merchandising
flags. Discount percentage is derived from the effective variant price to avoid
conflicting values. A variant may explicitly set its sale price to `null` to
disable a product-level sale. Future category/product management should be
possible by replacing the local data source with an admin/API source, not by
hard-coding new sections.

## 3. Product and UX requirements

1. **Brand header:** Show the SK Store wordmark, Shop / Story / Journal /
   Support links, an animated expanding search field with matching product and
   category suggestions, a theme toggle, and a cart trigger with a live count.
   The right-side navigation drawer must be usable by keyboard and touch and
   support Escape and backdrop dismissal.
2. **Hero:** Show 3–5 configurable campaign slides with smooth transitions,
   manual previous/next and dot controls, short copy, and prominent Shop and
   Story CTAs. Pause while interacted with and respect reduced-motion settings.
3. **Category rail:** Show category image bubbles and labels under the hero;
   animate continuously from left to right in a seamless reversed cycle, pause
   on hover/focus, and link each bubble to its category page.
4. **Shop and product detail:** Use compact cards with product image, category,
   name, optional offer label, regular/sale price, and calculated discount.
   Keep detailed description, highlights, ratings, variant selection, and
   stock availability on the product detail page. Provide filter/search/sort
   controls and meaningful empty states. Category pages show their own campaign
   image, introduction, and selected visual preset.
5. **Homepage catalog:** Provide category filter controls. "All products" shows
   the full sample catalog grouped into category sections; choosing a category
   filters to that section. Story/editorial content follows the product
   sections.
6. **Variants:** Let shoppers choose available sizes/sets/options. The selected
   option and effective sale price must be reflected in the card, product page,
   cart, and checkout preview.
7. **Cart:** Support adding the same product/size more than once, increasing or
   decreasing quantity, removing individual lines, and an empty-cart state.
   Keep totals derived from current cart contents.
8. **Checkout preview:** Collect only the details needed to compose an order
   message (name, phone, city, and delivery address). Do not ask for email or
   password. Validate required fields in the browser, show an order summary, and
   open an encoded WhatsApp share link after submission. Clearly say no order is
   stored by this frontend.
9. **Brand content:** Include dedicated Story, Journal/article, and Support
   pages, shipping/trust points, an offer strip, and useful footer links.
10. **Responsive polish:** Treat mobile as the primary layout: one-hand controls,
   readable product cards, horizontally browsable category filters, and no
   accidental horizontal page overflow.
11. **Feedback:** Buttons and controls must respond visibly. Use labels or
   accessible names, hover/focus states, and clear disabled states where needed.

## 4. Visual direction

- Provide both a light ivory appearance and a dark appearance with readable text
  and restrained, admin-selectable heritage, olive, and oxblood accent palettes.
  Keep an editorial serif paired with a clean sans.
- Use modern commerce conventions: a restrained utility bar, a glassy sticky
  navigation, generous whitespace, oversized editorial type, immersive campaign
  imagery, polished product cards, and a clear path from discovery to cart.
- Keep the experience contemporary rather than overly ornamental: restrained
  borders, subtle shadows, deliberate asymmetry, and only a few accent moments.
- Use a consistent responsive spacing/type scale and maintain readable contrast.
- Use original or authorized product/editorial artwork with stable aspect ratios
  and graceful fallbacks; do not make essential product information depend on
  images loading.

## 5. Motion and accessibility

- Add restrained entrance, hover, drawer, and marquee animations that support
  the content rather than delay access to it.
- Respect `prefers-reduced-motion`; essential content must remain visible when
  motion is disabled.
- Use semantic landmarks, heading order, visible keyboard focus, descriptive
  image alternatives, labelled form controls, and accessible dialog/drawer
  semantics.
- Provide Escape and backdrop dismissal for overlays, and prevent decorative
  animation from creating horizontal page overflow.
- A closed drawer must not leave its links keyboard-focusable. Keep browser
  storage errors visible instead of implying that unsaved settings persisted.

## 6. Technical requirements

- Use a maintainable multi-page React frontend with client-side routes and no
  backend dependency.
- Keep category, product, and campaign content in separate local data modules
  with fields that can later be managed from an admin/API.
- Keep category identity separate from product display data; render category
  names from the category collection using the product's category ID.
- Use client-side state only. Refreshing may reset the demo cart; never imply
  durable or server-side persistence.
- Persist demo storefront settings, category presets, and sample product
  merchandising overrides locally in the browser; do not imply server sync.
- Avoid collecting or logging unnecessary personal data.
- Ensure layout works at mobile, tablet, and desktop viewport widths.
- Keep browser console free of application errors and verify the production
  build.
- Start locally with `npm install` followed by `npm run dev`; verify release
  output with `npm run build`.

## 7. Acceptance criteria

- The project starts with its documented package-manager command and builds
  successfully.
- Each main page and category/product detail has a working direct URL; the
  shared header/footer navigation works across routes.
- Hero cycles through 3–5 slides and supports manual controls; category bubbles
  move left-to-right and navigate to the correct category.
- Search, category filters, and sorting work together; compact cards show
  category labels, optional offer labels, regular/sale prices, and discount
  where applicable.
- The homepage filters by category; All products groups the complete catalog
  by category, with story/editorial sections below the product groups.
- Selecting an option updates the displayed price; adding items updates cart
  count, quantities, and totals correctly.
- Quantity changes, line removal, empty cart, checkout validation, and WhatsApp
  message encoding work without an API.
- Mobile navigation, search, category bubbles, shop filters, product detail,
  cart, and checkout remain usable without horizontal overflow.
- Reduced-motion preferences disable nonessential movement.
- No password/email login, backend integration, database, payment, full
  product/category CRUD admin, or false order-persistence claim is present.
- The local admin can change themes, palette, announcement, logo path, hero CTA,
  category presets, and sample product prices/offer labels. These remain after
  refresh in the same browser without implying server storage.
- The footer ends with the "Created by arbiforge.com" credit.
