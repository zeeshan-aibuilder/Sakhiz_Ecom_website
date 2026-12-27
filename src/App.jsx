import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import CheckoutDialog from "./components/CheckoutDialog.jsx";
import OfferSideCard from "./components/OfferSideCard.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import SiteHeader from "./components/SiteHeader.jsx";
import { journalEntries } from "./data/journal.js";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage.jsx";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage.jsx";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage.jsx";
import AdminProductsPage from "./pages/admin/AdminProductsPage.jsx";
import AdminPromotionsPage from "./pages/admin/AdminPromotionsPage.jsx";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage.jsx";
import AdminAppearancePage from "./pages/AdminAppearancePage.jsx";
import HomePage from "./pages/HomePage.jsx";
import JournalArticlePage from "./pages/JournalArticlePage.jsx";
import JournalPage from "./pages/JournalPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import ShopPage from "./pages/ShopPage.jsx";
import StoryPage from "./pages/StoryPage.jsx";
import SupportPage from "./pages/SupportPage.jsx";
import { AppearanceProvider, useAppearance } from "./store/AppearanceContext.jsx";
import { StoreProvider } from "./store/StoreContext.jsx";

const categorySeoNames = {
  fragrance: "Perfumes & Fragrances",
  attar: "Attars",
  discovery: "Perfume Discovery Sets",
  gifting: "Gifts",
  watches: "Watches",
  eyewear: "Eyewear",
  wallets: "Wallets",
  bracelets: "Bracelets",
  shoes: "Shoes",
};

function getCategorySeoName(category) {
  return categorySeoNames[category.id] ?? category.name;
}

function makeMetaDescription(value) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= 160) return text;
  const shortened = text.slice(0, 159);
  const wordBoundary = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, wordBoundary > 120 ? wordBoundary : 159).trimEnd()}…`;
}

function updateMetaTag(selector, attribute, key, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.append(tag);
  }
  tag.setAttribute("content", content);
}

function RouteMetadata() {
  const { pathname, search } = useLocation();
  const { allCategories, allProducts } = useAppearance();

  useEffect(() => {
    const segments = pathname.split("/").filter(Boolean);
    const category = allCategories.find((item) => item.slug === segments[1]);
    const product = allProducts.find((item) => item.slug === segments[1]);
    const journalEntry = journalEntries.find((item) => item.slug === segments[1]);
    let title = "Perfumes, Attars & Accessories | Sakhiz";
    let description =
      "Shop perfumes, attars, watches, wallets and accessories at Sakhiz. Discover curated fragrances, everyday essentials and gift ideas.";
    let image = "/images/sakhiz.jpeg";
    let pageType = "website";
    let shouldIndex = true;

    if (segments[0] === "admin") {
      const adminTitles = {
        products: "Products | Sakhiz Console",
        categories: "Collections | Sakhiz Console",
        orders: "Orders | Sakhiz Console",
        promotions: "Offers & Pop-up | Sakhiz Console",
        appearance: "Brand & Theme | Sakhiz Console",
        settings: "Store Settings | Sakhiz Console",
      };
      title = adminTitles[segments[1]] ?? "Dashboard | Sakhiz Console";
      description = "Private Sakhiz store administration.";
      shouldIndex = false;
    } else if (segments[0] === "shop") {
      if (segments[1] && category) {
        const categoryName = getCategorySeoName(category);
        title = `${categoryName} | Sakhiz`;
        description = `Shop ${categoryName.toLowerCase()} at Sakhiz. ${
          category.shopDescription || category.descriptor || category.name
        }`;
        image = category.coverImage || category.image || image;
      } else if (segments[1]) {
        title = "Collection not found | Sakhiz";
        description = "This collection is unavailable. Browse all Sakhiz products instead.";
        shouldIndex = false;
      } else {
        title = "Shop Perfumes, Attars & Accessories | Sakhiz";
        description =
          "Browse perfumes, attars, watches, wallets and accessories at Sakhiz. Find a new fragrance, an everyday essential or a thoughtful gift.";
      }
      if (new URLSearchParams(search).has("q")) shouldIndex = false;
    } else if (segments[0] === "products") {
      if (product) {
        const productCategory = allCategories.find((item) => item.id === product.categoryId);
        const categoryName = productCategory ? getCategorySeoName(productCategory) : "Products";
        title = `${product.name} | ${categoryName} | Sakhiz`;
        description = makeMetaDescription(
          `Shop ${product.name} at Sakhiz. ${
            product.description || `Explore this item in our ${categoryName.toLowerCase()} collection.`
          }`,
        );
        image = product.image || image;
      } else {
        title = "Product not found | Sakhiz";
        description = "This product is unavailable. Browse the Sakhiz collection to find something else.";
        shouldIndex = false;
      }
    } else if (segments[0] === "story" || segments[0] === "about") {
      title = "About Sakhiz | Our Story";
      description =
        "Learn about Sakhiz and our approach to considered fragrances, accessories and everyday pieces.";
    } else if (segments[0] === "journal") {
      if (segments[1] && journalEntry) {
        title = `${journalEntry.title.replace(/[.!?]+$/, "")} | Sakhiz Journal`;
        description = makeMetaDescription(
          `${journalEntry.intro} ${journalEntry.paragraphs[0] ?? ""}`,
        );
        image = journalEntry.image || image;
        pageType = "article";
      } else if (segments[1]) {
        title = "Journal story not found | Sakhiz";
        description = "This journal story is unavailable. Explore the Sakhiz journal.";
        shouldIndex = false;
      } else {
        title = "Fragrance & Style Journal | Sakhiz";
        description =
          "Read Sakhiz notes on fragrance, materials, personal style and small everyday rituals.";
      }
    } else if (segments[0] === "support") {
      title = "Contact & Customer Support | Sakhiz";
      description =
        "Get help with Sakhiz products, orders, delivery and gifting. Contact our team for customer support.";
    } else if (segments.length > 0) {
      title = "Page not found | Sakhiz";
      description = "This page could not be found. Browse the Sakhiz collection instead.";
      shouldIndex = false;
    }

    document.title = title;
    updateMetaTag('meta[name="description"]', "name", "description", makeMetaDescription(description));
    updateMetaTag('meta[name="robots"]', "name", "robots", shouldIndex ? "index,follow,max-image-preview:large" : "noindex,follow");
    updateMetaTag('meta[property="og:title"]', "property", "og:title", title);
    updateMetaTag('meta[property="og:description"]', "property", "og:description", makeMetaDescription(description));
    updateMetaTag('meta[property="og:type"]', "property", "og:type", pageType);
    updateMetaTag(
      'meta[property="og:image"]',
      "property",
      "og:image",
      image.startsWith("data:") ? new URL("/images/sakhiz.jpeg", window.location.origin).href : new URL(image, window.location.origin).href,
    );
    updateMetaTag('meta[name="twitter:title"]', "name", "twitter:title", title);
    updateMetaTag('meta[name="twitter:description"]', "name", "twitter:description", makeMetaDescription(description));
  }, [pathname, search, allCategories, allProducts]);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });

    const targetSelector = [
      "img",
      ".scroll-reveal",
      ".reveal",
      ".eyebrow",
      "h1",
      "h2",
      "h3",
      "p",
      ".hero-actions",
      ".category-bubble",
      ".promise-item",
      ".product-card",
      ".journal-card",
      ".shop-category-nav",
      ".shop-toolbar",
      ".shop-result-row",
      ".footer-column",
      ".footer-note",
      ".footer-bottom",
      ".support-card",
      ".story-values article",
      ".article-copy > *",
    ].join(", ");

    const excludedSelector = [
      ".admin-console",
      ".pro-header",
      ".pro-hero-carousel",
      ".side-offer-card",
      ".pro-mobile-drawer",
      ".drawer-backdrop",
      ".cart-drawer",
      ".checkout-layer",
      ".checkout-modal",
      ".checkout-dialog",
      "[aria-hidden='true']",
    ].join(", ");

    let delayIndex = 0;

    function getRevealType(el) {
      if (el.matches(".eyebrow")) return "eyebrow";
      if (el.matches("h1, h2, h3")) return "heading";
      if (
        el.matches(
          ".product-card, .category-bubble, .promise-item, .journal-card, .support-card, .story-values article",
        )
      ) {
        return "card";
      }
      return "text";
    }

    function triggerReveal(el) {
      if (el.dataset.revealTriggered) return;
      el.dataset.revealTriggered = "1";

      const runPaintFlush = () => {
        void el.offsetWidth;
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            el.classList.add("is-visible");
          });
        });
      };

      if (el.matches("img") && !el.complete) {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          runPaintFlush();
        };
        el.addEventListener("load", finish, { once: true });
        el.addEventListener("error", finish, { once: true });
        window.setTimeout(finish, 900);
        return;
      }

      runPaintFlush();
    }

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  triggerReveal(entry.target);
                  observer.unobserve(entry.target);
                }
              });
            },
            { threshold: 0.05, rootMargin: "0px 0px -10px 0px" },
          )
        : null;

    function prepareTarget(element) {
      if (element.closest(excludedSelector)) return;

      if (
        element.matches("h3, p, .eyebrow") &&
        element.closest(".product-card, .journal-card, .promise-item, .category-bubble, .support-card")
      ) {
        return;
      }

      if (!element.dataset.revealReady) {
        element.dataset.revealReady = "1";
        element.style.setProperty("--scroll-delay", `${(delayIndex % 5) * 70}ms`);
        delayIndex += 1;

        if (element.matches("img")) {
          element.classList.add("img-reveal");
        } else {
          if (!element.dataset.reveal) {
            element.dataset.reveal = getRevealType(element);
          }
          element.classList.add("scroll-reveal");
        }
      }

      if (!observer) {
        triggerReveal(element);
        return;
      }

      const bounds = element.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight * 0.96) {
        triggerReveal(element);
      } else {
        observer.observe(element);
      }
    }

    function scanTargets(root) {
      if (root instanceof Element && root.matches(targetSelector)) {
        prepareTarget(root);
      }
      root.querySelectorAll(targetSelector).forEach(prepareTarget);
    }

    function revealInViewportOnScroll() {
      document
        .querySelectorAll(".scroll-reveal:not(.is-visible), .reveal:not(.is-visible), .img-reveal:not(.is-visible)")
        .forEach((el) => {
          const bounds = el.getBoundingClientRect();
          if (bounds.bottom > 0 && bounds.top < window.innerHeight * 0.96) {
            triggerReveal(el);
            observer?.unobserve(el);
          }
        });
    }

    const timer = window.setTimeout(() => {
      scanTargets(document);
      revealInViewportOnScroll();
    }, 40);

    window.addEventListener("scroll", revealInViewportOnScroll, { passive: true });
    window.addEventListener("resize", revealInViewportOnScroll, { passive: true });

    const mutations =
      "MutationObserver" in window
        ? new MutationObserver((records) => {
            records.forEach((record) => {
              record.addedNodes.forEach((node) => {
                if (node instanceof Element) scanTargets(node);
              });
            });
          })
        : null;

    mutations?.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", revealInViewportOnScroll);
      window.removeEventListener("resize", revealInViewportOnScroll);
      observer?.disconnect();
      mutations?.disconnect();
    };
  }, [pathname]);

  return null;
}

function Storefront() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <>
      <RouteMetadata />
      <ScrollToTop />
      {!isAdminRoute && <SiteHeader />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/:categorySlug" element={<ShopPage />} />
        <Route path="/products/:slug" element={<ProductPage />} />
        <Route path="/story" element={<StoryPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/journal/:slug" element={<JournalArticlePage />} />
        <Route path="/support" element={<SupportPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="promotions" element={<AdminPromotionsPage />} />
          <Route path="appearance" element={<AdminAppearancePage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        <Route path="/about" element={<Navigate to="/story" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {!isAdminRoute && <SiteFooter />}
      {!isAdminRoute && <OfferSideCard />}
      {!isAdminRoute && <CartDrawer />}
      {!isAdminRoute && <CheckoutDialog />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppearanceProvider>
        <StoreProvider>
          <Storefront />
        </StoreProvider>
      </AppearanceProvider>
    </BrowserRouter>
  );
}
