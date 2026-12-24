---
name: build-sk-fragrance-platform
description: Master product requirements, luxury UI/UX design system, storefront architecture, and full-stack admin dashboard specifications for SK Fragrance. Use this file as the single source of truth for AI-driven development.
---

# SK Fragrance — Complete Website & Admin System Blueprint (`S&K.md`)

**How to use:** Provide this file to your AI architect/developer alongside your codebase. Instruct the AI to read this blueprint completely and implement the public storefront (`/`) and internal admin dashboard (`/admin`) strictly within this brand direction, technical architecture, and quality standard.

---

## 1. Working Brief & Core Objective

Act as a **Senior Product Designer and Full-Stack Engineer**. Build a stylish, luxury, high-converting, mobile-first e-commerce storefront and secure internal admin dashboard for **SK Fragrance**.

| Input | Specification |
| :--- | :--- |
| **Business & Audience** | Niche luxury perfumery brand (**SK Fragrance**) targeting fragrance buyers seeking long-lasting perfumes, attars, and future lifestyle scents. |
| **Primary Conversion Action** | Dual-Sync Order Flow: Save customer order to the database first, then immediately redirect to Admin's WhatsApp with a cleanly formatted receipt message for instant confirmation and customer queries. |
| **Brand Identity** | Bespoke niche perfumery aesthetic: deep obsidian charcoal, warm alabaster, champagne gold borders, editorial serif headings, and crisp product photography. |
| **Future-Proof Scope** | Owner must be able to effortlessly add 2–3 (or more) new perfumes and new product categories in the future, swap Hero/Shoot images, and manage live offers without touching code. |
| **Technical Stack** | **Next.js (App Router) + React + Tailwind CSS** (unified repo for Storefront `/` and Admin `/admin`), **MongoDB (Mongoose)** or **Supabase (PostgreSQL)**, **Cloudinary** (image hosting with automatic WebP optimization), and **JWT/NextAuth** (`isAdmin` guard). |

---

## 2. Visual System & Luxury Brand Identity

### 2.1 Color System (Role-Based Tokens)
Reuse these exact color roles consistently across the storefront and admin panel. Verify foreground/background contrast before applying gold accents to small text.

| Role | Hex Value | Typical Usage |
| :--- | :--- | :--- |
| **Primary Dark Surface** | `#111013` | Hero gradient overlays, dark luxury sections, Admin Sidebar, Pre-footer strip |
| **Primary Light Background** | `#FAF8F5` | Main storefront canvas and clean product grids |
| **Raised Card / Admin Surface** | `#F2EFE9` | Product cards, Cart drawer, Checkout modal, Admin workspace (reduces eye strain) |
| **Primary Text** | `#18171A` | Headings and primary body copy on light surfaces |
| **Secondary Text** | `#5C5852` | Fragrance notes, descriptions, metadata, subtle captions |
| **Light Text (On Dark)** | `#FAF8F5` | Text on `#111013` dark sections, marquee strips, and primary dark buttons |
| **Brand Accent & Borders** | `#C5A059` | Fine `1px` borders, active category pills, promo highlights, selected bottle sizes |
| **Primary CTA Action** | `#18171A` / `#C5A059` | High-contrast buttons (`Quick Order`, `Place Order via WhatsApp`) |
| **Discount / Destructive** | `#8B1E24` | Storefront discount badges (`SAVE 20%`) and Admin delete confirmations |

### 2.2 Typography & Spacing Scale
* **Storefront Display Headings:** `Playfair Display` or `Cormorant Garamond` (luxury editorial serif) using fluid `clamp()` sizing (e.g., `clamp(2rem, 4vw, 3.75rem)`).
* **Storefront Body & UI:** `Montserrat` or `Plus Jakarta Sans` (clean geometric sans-serif).
* **Admin Dashboard Typography:** `Inter` **exclusively** — drop serif fonts in `/admin` to maximize readability in dense data tables and forms.
* **Mobile Form Readability:** Minimum `16px` input font size on mobile to prevent unwanted browser auto-zoom.
* **Spacing & Radii Scale:** Consistent `8, 12, 16, 24, 32, 48, 64px` spacing rhythm; restrained `6px–12px` border radii with subtle `1px solid rgba(197, 160, 89, 0.25)` borders.

---

## 3. Storefront Architecture (Top-to-Bottom Customer Flow)

### 3.1 Minimal Luxury Sticky Header
* **Left:** SK Fragrance monogram/logo.
* **Center:** Quick anchor links (`Collection`, `Categories`, `Lookbook`, `Offers`).
* **Right:** Cart Trigger Icon with live item count badge + direct WhatsApp support icon.
* **Behavior:** Transparent over the Hero top, transitioning to frosted `#FAF8F5/95` backdrop blur on scroll. Mobile menu uses an accessible drawer with `Escape` and backdrop dismissal.

### 3.2 Dynamic Hero Section (Admin-Controlled)
* **Layout:** Full-bleed responsive showcase (`85vh` desktop, `75vh` mobile) featuring high-resolution fragrance bottle photography.
* **Editable Fields (from `/admin`):**
  * Background Image (with subtle dark radial/linear gradient scrim so typography remains crisp).
  * Eyebrow Tagline (e.g., `"SIGNATURE EXTRAIT DE PARFUM"`).
  * Main Headline & Sub-headline.
  * Primary CTA Button (smoothly scrolls to `#collection`).
* **Performance Rule:** Set `fetchPriority="high"` and explicit aspect dimensions on the Hero image to eliminate Cumulative Layout Shift (CLS).

### 3.3 Infinite Moving Categories Marquee
* **Placement:** Directly beneath the Hero section as a sleek horizontal ticker (`#111013` background, `#C5A059` / `#FAF8F5` uppercase tracked text).
* **Dynamic Content:** Pulls active categories dynamically from the database:
  `• OUD & WOODY • FLORAL & FRESH • UNISEX COLLECTION • ATTAR & OILS • GIFT SETS •`
* **Interaction:** Smooth GPU-accelerated `transform: translateX` loop; pauses on hover; clicking any category smoothly scrolls to the Product Catalog and activates that category filter. Respects `prefers-reduced-motion`.

### 3.4 Non-Intrusive Side Slide-in Offer Pop-up
* **Placement:** Bottom-right floating card on desktop (`320px` width); compact bottom-floating pill on mobile so it never obstructs browsing.
* **Content:** Displays active promotional offer badge (e.g., `LIMITED OFFER`), headline (`Flat 15% Off + Free Delivery`), optional product/gift thumbnail, CTA button, and a clean minimize/close (`×`) button.
* **Smart State:** Remembers dismissal per session (`sessionStorage`) so closed popups do not annoy returning clicks during the same visit.
* **Admin Control:** Toggle `ON/OFF`, edit offer text, badge, and thumbnail directly from `/admin`.

### 3.5 Pro-Level Product Catalog & Cards (`#collection`)
* **Future-Proof Category Filter Tabs:** `All`, `Perfumes`, `Attars`, plus any new categories added by the owner in the future (e.g., `Body Mists`, `Gift Boxes`).
* **Responsive Grid:** `repeat(auto-fit, minmax(min(100%, 280px), 1fr))` supporting 3 products today and 30+ products tomorrow without layout breaks.
* **Product Card Anatomy:**
  1. **Media Box (`4:5` Aspect Ratio):** Crisp bottle shot (`object-fit: cover`) with smooth `1.04x` hover zoom and automatic swap to secondary lifestyle/packaging image on desktop hover.
  2. **Smart Top Badges:** Admin-controlled tags (`SAVE 15%`, `BESTSELLER`, `NEW ARRIVAL`, or `OUT OF STOCK`).
  3. **Title & Scent Profile:** Perfume name + concise 3-note pill row (e.g., `Saffron • Oud • Amber`) so visitors immediately grasp the scent family.
  4. **Interactive Size Selector:** Clickable pills (`50ml`, `100ml`, etc.) that dynamically update the card's displayed price and discount in real time.
  5. **Pricing Row:** Strike-through original price (`Rs. 4,500`) alongside bold discounted price (`Rs. 3,800`).
  6. **Dual Conversion Actions (`48px` touch height):**
     * **`Add to Cart`** (Secondary luxury outline button — adds selected size & quantity to Slide-out Cart Drawer).
     * **`Quick Order`** (Primary solid dark/gold button — opens Checkout Modal pre-loaded with this item for 1-click speed).

### 3.6 Pro-Tip #1 & #2: Smart Cart Drawer + Dual-Sync WhatsApp & DB Order Engine
* **Pro-Tip #1 — Gamified Lucky Draw Progress Bar (Inside Cart Drawer):**
  * Dynamically tracks total perfumes in the cart against the Admin-configured threshold (default: `3` items):
    * *0–2 items:* `"Add [X] more perfume(s) to unlock entry into our Lucky Draw!"` with a gold progress bar.
    * *3+ items:* `"🎉 Unlocked! Your order qualifies for the Lucky Draw prize!"`
* **Checkout Form (Slide-out Drawer or Quick Order Modal):**
  * Fields: **Customer Full Name**, **Phone / WhatsApp Number** (inline validation), **City**, **Full Delivery Address**, and **Optional Note**.
  * Live Order Summary showing selected bottle sizes (`50ml`/`100ml`), itemized prices, delivery charges (or Free Delivery if threshold met), and Final COD Total.
* **Pro-Tip #2 — Dual-Sync Submission Execution (Zero Lost Leads):**
  When the customer clicks **"Confirm Order on WhatsApp"**:
  1. **Step 1 — Database Persistence First:** Call `POST /api/orders` to save the order into MongoDB/Supabase (`status: "Pending"`) and receive a generated `orderNumber` (e.g., `#SK-1042`). Even if the user closes WhatsApp without pressing "Send", the owner still sees the complete lead and phone number in `/admin`.
  2. **Step 2 — Formatted WhatsApp Redirect:** Immediately open `https://wa.me/<ADMIN_WHATSAPP>?text=<URL_ENCODED_MESSAGE>` with a clean, structured receipt:
     ```text
     *NEW ORDER — SK FRAGRANCE* ✨
     *Order ID:* #SK-1042
     *Customer:* Ali Raza (0300-1234567)
     *City:* Lahore
     *Address:* House 12, Block G, Johar Town
     ---------------------------
     1. Royal Oud Intense (100ml) x 1 — Rs. 4,600
     2. Velvet Rose (50ml) x 2 — Rs. 5,000
     ---------------------------
     *Lucky Draw Eligible:* Yes (3+ Items) 🎉
     *Delivery:* Free
     *Total Payable (COD):* Rs. 9,600
     _Please confirm my order!_
     ```

### 3.7 Editorial Lookbook / Image Shoots Gallery (`#lookbook`)
* **Placement:** Below the Product Catalog to elevate brand storytelling and visual trust.
* **Layout:** Responsive Bento / Masonry photo grid showcasing aesthetic perfume bottle shoots, raw ingredients (oud wood, saffron, rose), and lifestyle photography.
* **Admin Control:** Owner can upload new shoot images, add optional hover captions, reorder, or delete photos anytime.

### 3.8 Pre-Footer Promotional Marquee (Dynamic Lucky Draw Strip)
* **Placement:** Positioned immediately above the Footer in `#111013` Charcoal with `#C5A059` Champagne Gold bold text.
* **Default Running Line:**
  > `✨ BUY ANY 3 PERFUMES & GET A CHANCE TO WIN [ADMIN-CONFIGURED PRIZE — e.g., LUXURY SIGNATURE GIFT BOX & SMART WATCH]! ✨`
* **Admin Control:** Owner can edit the announcement sentence, change the Prize Name, adjust minimum required items (default `3`), or toggle the bar `ON/OFF` in real time.

### 3.9 Luxury Footer
* **Content:** SK Fragrance logo & brand tagline, quick links (`Collection`, `Lookbook`, `WhatsApp Support`), direct "Chat on WhatsApp" button for general queries, social links (Instagram, TikTok, Facebook), and copyright.

---

## 4. Admin Dashboard Architecture (`/admin`)

### 4.1 Admin UX & Engineering Principles
* **Function over Form:** High-efficiency workspace (`#F2EFE9` background, `#111013` sidebar, `Inter` font).
* **Defensive Design:** Confirmation modals before deleting any product, category, or shoot image (`"Are you sure you want to delete Royal Oud Intense? This cannot be undone."`).
* **State Awareness:** Skeleton loaders during API fetches; auto-dismissing toast notifications (top-right, `4s`) for `Saved`, `Updated`, `Deleted`, or `Error` states.
* **Double Validation & Security:** Client-side image size check (`max 5MB`, JPG/PNG/WebP) + instant thumbnail preview; server-side input sanitization and JWT `isAdmin` middleware on every `POST`, `PUT`, `PATCH`, and `DELETE` route.

### 4.2 Core Admin Modules (5 Tabs)

| Admin Tab | Required Features & CRUD Capabilities |
| :--- | :--- |
| **1. Products & Categories** | • **Categories CRUD:** Add, rename, reorder, or delete categories (enables effortless future expansion beyond perfumes).<br>• **Products CRUD:** Create, edit, delete perfumes; toggle `Active` / `Draft` / `Out of Stock`.<br>• **Multi-Size Variants:** Add/edit bottle sizes (`50ml`, `100ml`, etc.) with individual Base Price and Discounted Price.<br>• **Scent Notes & Media:** Input Top, Heart, and Base notes + drag-and-drop primary & hover bottle images with instant preview. |
| **2. Storefront Visuals** | • **Hero Section Manager:** Upload new Hero background image, edit Eyebrow text, Headline, Sub-headline, and CTA button label.<br>• **Editorial Shoots Manager:** Grid view of lookbook photos; upload new shoot images, edit captions, set display order, or delete old shoots. |
| **3. Offers & Promo Bars** | • **Side Offer Popup Manager:** Toggle `ON/OFF`, edit badge text, offer title, description, and optional offer thumbnail.<br>• **Pre-Footer Lucky Draw Bar:** Toggle `ON/OFF`, edit running marquee text, set minimum perfume count (e.g., `3`), and update the **Prize Name**. |
| **4. Orders & Leads Log** | • View all orders captured prior to WhatsApp redirect (Order ID, Customer Name, Phone with 1-click Copy & direct WhatsApp chat link, City/Address, Items & Sizes, Total Bill, Lucky Draw badge, Timestamp).<br>• Filter orders by status and update status (`Pending` → `Confirmed` → `Dispatched` → `Delivered` / `Cancelled`). |
| **5. Store Settings** | • Update Admin WhatsApp receiver number (international format `923XXXXXXXXX`), standard delivery fee, free delivery minimum order threshold, and Admin login password. |

---

## 5. Database Schema Blueprint (Reference Contract)

### 5.1 `Category` Collection
```json
{
  "_id": "ObjectId",
  "name": "Oud & Woody",
  "slug": "oud-woody",
  "isActive": true,
  "sortOrder": 1
}