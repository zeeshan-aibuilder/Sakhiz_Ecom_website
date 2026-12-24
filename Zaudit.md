# SK Store Project Audit

**Date:** 2026-12-21  
**Scope:** Route metadata, admin access control, order/cloud persistence, project documentation, and production build.  
**Note:** This is a source review, not a penetration test. Supabase Row Level Security (RLS) policies could not be verified from this repository.

## Findings

### High — Admin access control is enforced only in the browser

`src/components/admin/AdminLayout.jsx` checks a passcode in client-side JavaScript, stores the passcode hash in `localStorage`, and marks the session unlocked through `sessionStorage` (approximately lines 7-11 and 115-149). The fallback passcode is also exposed in the lock-screen UI (approximately line 205). The `/admin` routes are client routes in `src/App.jsx` (approximately lines 129-136), while `src/lib/supabase.js` sends requests directly to Supabase REST using the public anon key.

**Impact:** This lock cannot protect production data or privileged operations. A visitor can inspect or modify browser state and call public REST endpoints directly. Data protection depends on server-side Supabase policies, which are not included here.

**Recommendation:** Use server-verified authentication and enforce least-privilege RLS for `store_state` and `store_orders`. Remove the publicly disclosed default passcode before production use.

### Medium — Order and cloud-sync failures can look successful

`src/lib/supabase.js` converts network and HTTP failures into `null` or `false` (approximately lines 16-150). Callers in `src/pages/admin/AdminOrdersPage.jsx` do not check results for status updates, deletes, or newly created orders (approximately lines 122-167). `src/components/CheckoutDialog.jsx` also starts the remote upsert without awaiting its result (approximately lines 10-20).

**Impact:** The UI can show an order as saved or updated when only local state changed, while the remote database remains stale or has no record.

**Recommendation:** Await remote writes, surface failures to the user, and make optimistic updates recoverable or explicitly label unsynced local data.

### Medium — Custom product/category pages can receive incorrect document titles

`src/App.jsx` resolves `/shop/:categorySlug` and `/products/:slug` titles from the static catalog (approximately lines 55-59). The rendered pages instead resolve records from `allCategories` and `allProducts` in `AppearanceContext` (see `src/pages/ShopPage.jsx` and `src/pages/ProductPage.jsx`), which include custom records.

**Impact:** A valid custom category or product can render correctly while its browser tab title incorrectly says “not found.”

**Recommendation:** Resolve route metadata from the same appearance-backed data used by the pages.

### Low — Architecture documentation does not match the current app

`ARCHITECTURE.md` describes `/admin` as redirecting to `/admin/appearance`, says there is no backend/order persistence, and references `src/styles.css` (approximately lines 5-10, 25-26, and the UI/state section). The current app has a dashboard at `/admin`, several admin child routes, optional Supabase persistence, and imports `src/css/Style.css` from `src/main.jsx`.

**Impact:** Setup and maintenance decisions based on the document may be incorrect.

**Recommendation:** Update the route table, persistence/authentication description, and stylesheet path when the architecture document is next maintained.

## Validation and limitations

- `npm run build` passes.
- Responsive browser checks at 320px and 390px showed no horizontal overflow; the hero ends flush against the category rail with rounded bottom corners. The mobile drawer opens and its theme control is visible.
- At 1200px, the desktop primary navigation remains visible and the mobile menu button remains hidden.
- No test or lint scripts are defined in `package.json`, and no project test files were found.
- The browser check could not resolve the configured Supabase host, so live writes were not verified. Supabase RLS and production deployment configuration were not reviewed.
