import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAppearance } from "../store/AppearanceContext.jsx";
import { useStore } from "../store/StoreContext.jsx";
import Icon from "./Icon.jsx";

const navItems = [
  { to: "/", label: "Home", exact: true },
  { to: "/shop", label: "Shop" },
  { to: "/story", label: "Our Story" },
  { to: "/journal", label: "Journal" },
  { to: "/support", label: "Support" },
];

export default function SiteHeader() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchRef = useRef(null);
  const searchTriggerRef = useRef(null);
  const closeDrawerRef = useRef(null);
  const menuTriggerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const { cartCount, openCart, formatPrice } = useStore();
  const { theme, setTheme, brandSettings, storeConfig, allCategories, allProducts } =
    useAppearance();

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const matchingProducts = normalizedSearch
    ? allProducts
        .filter((product) => {
          const cat = allCategories.find((c) => c.id === product.categoryId);
          return `${product.name} ${product.subtitle} ${cat?.name ?? ""}`
            .toLowerCase()
            .includes(normalizedSearch);
        })
        .slice(0, 4)
    : [];

  const matchingCategories = normalizedSearch
    ? allCategories
        .filter((category) => category.name.toLowerCase().includes(normalizedSearch))
        .slice(0, 2)
    : [];

  useEffect(() => {
    function updateScrollState() {
      setIsScrolled(window.scrollY > 14);
    }
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setSearchOpen(false);
    setMegaOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setMegaOpen(false);
        if (searchOpen) {
          setSearchOpen(false);
          searchTriggerRef.current?.focus();
        }
        if (drawerOpen) {
          setDrawerOpen(false);
          menuTriggerRef.current?.focus();
        }
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [drawerOpen, searchOpen]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeDrawerRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [drawerOpen]);

  function submitSearch(event) {
    event.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
    setSearchOpen(false);
    setDrawerOpen(false);
    setSearchTerm("");
  }

  function goToSuggestion(path) {
    navigate(path);
    setSearchOpen(false);
    setDrawerOpen(false);
    setSearchTerm("");
  }

  function closeNavigation() {
    setDrawerOpen(false);
    menuTriggerRef.current?.focus();
  }

  function toggleSearch() {
    setSearchOpen((open) => {
      if (!open) window.setTimeout(() => searchRef.current?.focus(), 140);
      return !open;
    });
    setDrawerOpen(false);
    setMegaOpen(false);
  }

  const storeWord = (storeConfig?.storeName || "Sakhiz").trim().toUpperCase() || "SAKHIZ";

  return (
    <>
      {/* TOP ANNOUNCEMENT RIBBON */}
      <div className="announcement pro-announcement">
        <div className="announcement-inner">
          <span className="announcement-pill">
            <i aria-hidden="true" />
            <span>{brandSettings.announcementText}</span>
          </span>
          <Link to="/shop" className="announcement-cta-link">
            <span>{brandSettings.announcementCta || "A little something, beautifully chosen"}</span>
            <Icon name="arrow" size={13} />
          </Link>
        </div>
      </div>

      {/* PRO EDITORIAL GLASS HEADER (DESKTOP + MOBILE) */}
      <header
        className={`site-header pro-header ${isScrolled ? "is-scrolled" : ""} ${
          drawerOpen ? "menu-open" : ""
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        {/* LEFT: MONOGRAM CREST + WORDMARK */}
        <Link
          className="wordmark pro-wordmark"
          to="/"
          aria-label={`${storeConfig?.storeName || "Sakhiz"} home`}
        >
          <span className="pro-crest-ring">
            <img
              className="brand-logo-image"
              src={brandSettings.logoPath || "/images/sakhiz.jpeg"}
              alt=""
              aria-hidden="true"
            />
          </span>
          <span className="pro-wordmark-stack">
            <span className="wordmark-name">{storeWord}</span>
            <small className="pro-wordmark-sub">Store</small>
          </span>
        </Link>

        {/* CENTER: FLOATING ARCHITECTURAL DESKTOP NAV DOCK */}
        <nav className="main-nav pro-main-nav" aria-label="Main navigation">
          {navItems.slice(0, 2).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) => `pro-nav-link ${isActive ? "is-active" : ""}`}
            >
              <span>{item.label}</span>
            </NavLink>
          ))}

          <div className="pro-nav-dropdown-wrap" onMouseEnter={() => setMegaOpen(true)}>
            <button
              type="button"
              className={`pro-nav-link pro-dropdown-trigger ${megaOpen ? "is-open" : ""}`}
              aria-expanded={megaOpen}
              onClick={() => setMegaOpen((v) => !v)}
            >
              <span>Collections</span>
              <span className="pro-chevron" aria-hidden="true">
                {"\u25BE"}
              </span>
            </button>
          </div>

          {navItems.slice(2).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `pro-nav-link ${isActive ? "is-active" : ""}`}
            >
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* RIGHT: SEARCH, DESKTOP THEME ORB, BAG PILL & MOBILE ARCHITECTURAL MENU */}
        <div className="header-actions pro-header-actions">
          <form
            className={`header-search pro-search ${searchOpen ? "is-open" : ""}`}
            onSubmit={submitSearch}
          >
            <input
              ref={searchRef}
              type="search"
              aria-label="Search products"
              placeholder="Search scents, watches, gifts..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-expanded={searchOpen && Boolean(normalizedSearch)}
              aria-controls="header-search-suggestions"
              tabIndex={searchOpen ? 0 : -1}
            />
            {searchOpen && (
              <button className="search-submit" type="submit" aria-label="Submit search">
                <Icon name="arrow" size={16} />
              </button>
            )}
            {searchOpen && normalizedSearch && (
              <div
                className="search-suggestions pro-search-suggestions"
                id="header-search-suggestions"
                role="region"
                aria-label="Search suggestions"
              >
                {matchingProducts.map((product) => {
                  const cat = allCategories.find((c) => c.id === product.categoryId);
                  return (
                    <button
                      type="button"
                      className="search-suggestion pro-suggestion-item"
                      key={product.id}
                      onClick={() => goToSuggestion(`/products/${product.slug}`)}
                    >
                      <img src={product.image} alt="" className="pro-suggestion-thumb" />
                      <span>
                        <strong>{product.name}</strong>
                        <small>
                          {cat?.shortName ?? "Collection"} {"\u00B7"}{" "}
                          {formatPrice(product.salePrice ?? product.price)}
                        </small>
                      </span>
                      <Icon name="arrow" size={14} />
                    </button>
                  );
                })}
                {matchingCategories.map((category) => (
                  <button
                    type="button"
                    className="search-suggestion"
                    key={category.id}
                    onClick={() => goToSuggestion(`/shop/${category.slug}`)}
                  >
                    <span>
                      Explore {category.name}
                      <small>Collection</small>
                    </span>
                    <Icon name="arrow" size={14} />
                  </button>
                ))}
                {!matchingProducts.length && !matchingCategories.length && (
                  <p className="search-no-results">
                    No exact matches. Press Enter to search all pieces.
                  </p>
                )}
              </div>
            )}
          </form>

          <button
            className="icon-button pro-action-orb search-trigger"
            type="button"
            ref={searchTriggerRef}
            aria-label={searchOpen ? "Close search" : "Search products"}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
          >
            <Icon name={searchOpen ? "close" : "search"} size={17} />
          </button>

          {/* Desktop-Only Theme Orb (Hidden on Mobile Top Bar) */}
          <button
            className="icon-button pro-action-orb theme-toggle nav-theme-toggle"
            type="button"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            aria-pressed={theme === "dark"}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            <Icon name={theme === "light" ? "moon" : "sun"} size={17} />
          </button>

          <button
            className="cart-trigger pro-bag-pill"
            type="button"
            onClick={openCart}
            aria-label={`Open bag, ${cartCount} items`}
          >
            <Icon name="bag" size={16} />
            <span className="cart-label">Bag</span>
            <span className="cart-count">{cartCount}</span>
          </button>

          {/* Stylish Mobile Architectural 2-Line Menu Trigger */}
          <button
            className={`icon-button menu-trigger pro-burger-btn ${drawerOpen ? "is-open" : ""}`}
            type="button"
            ref={menuTriggerRef}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            aria-controls="site-navigation-drawer"
            onClick={() => {
              setDrawerOpen((open) => !open);
              setSearchOpen(false);
            }}
          >
            <span className="pro-burger-lines" aria-hidden="true">
              <i />
              <i />
            </span>
          </button>
        </div>

        {/* DESKTOP COLLECTIONS MEGA-PANEL */}
        {megaOpen && (
          <div className="pro-mega-panel" role="region" aria-label="Store collections">
            <div className="pro-mega-inner">
              <div className="pro-mega-intro">
                <p className="eyebrow">Curated Editions</p>
                <h3>
                  Browse by <em>Collection.</em>
                </h3>
                <p>
                  Explore {allCategories.length} curated categories and {allProducts.length}{" "}
                  signature pieces.
                </p>
                <Link to="/shop" className="text-link" onClick={() => setMegaOpen(false)}>
                  View all pieces <Icon name="arrow" size={15} />
                </Link>
              </div>

              <div className="pro-mega-grid">
                {allCategories.slice(0, 6).map((cat) => {
                  const count = allProducts.filter((p) => p.categoryId === cat.id).length;
                  return (
                    <Link
                      key={cat.id}
                      to={`/shop/${cat.slug}`}
                      className="pro-mega-card"
                      onClick={() => setMegaOpen(false)}
                    >
                      <img src={cat.image} alt="" loading="lazy" />
                      <div>
                        <strong>{cat.name}</strong>
                        <span>{cat.descriptor}</span>
                        <small>
                          {count} {count === 1 ? "piece" : "pieces"}
                        </small>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* MOBILE DRAWER BACKDROP */}
      <button
        className={`drawer-backdrop ${drawerOpen ? "is-open" : ""}`}
        type="button"
        tabIndex={drawerOpen ? 0 : -1}
        aria-label="Close navigation menu"
        onClick={closeNavigation}
      />

      {/* PRO LUXURY MOBILE SLIDE-OVER DRAWER */}
      <aside
        className={`navigation-drawer pro-mobile-drawer ${drawerOpen ? "is-open" : ""}`}
        id="site-navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Store navigation"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-heading pro-drawer-top">
          <div className="pro-drawer-brand">
            <span className="pro-crest-ring">
              <img
                className="brand-logo-image"
                src={brandSettings.logoPath || "/images/sakhiz.jpeg"}
                alt=""
                aria-hidden="true"
              />
            </span>
            <div>
              <p className="eyebrow">Sakhiz Store</p>
              <h2>
                Find your <em>kind of good.</em>
              </h2>
            </div>
          </div>
          <button
            ref={closeDrawerRef}
            className="icon-button drawer-close pro-action-orb"
            type="button"
            aria-label="Close navigation menu"
            onClick={closeNavigation}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Instant Search Inside Mobile Sidebar */}
        <form className="pro-drawer-search" onSubmit={submitSearch}>
          <Icon name="search" size={15} />
          <input
            type="search"
            placeholder="Search pieces or collections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search store"
          />
          {searchTerm.trim() && (
            <button type="submit" aria-label="Go">
              <Icon name="arrow" size={14} />
            </button>
          )}
        </form>

        <nav className="drawer-main-links pro-drawer-links" aria-label="Main navigation">
          {navItems.map((item, index) => (
            <NavLink
              to={item.to}
              end={item.exact}
              key={item.to}
              className={({ isActive }) => (isActive ? "is-active" : "")}
              onClick={closeNavigation}
            >
              <span className="pro-drawer-num">0{index + 1}</span>
              <span className="pro-drawer-label">{item.label}</span>
              <Icon name="arrow" size={16} />
            </NavLink>
          ))}
        </nav>

        <div className="drawer-categories pro-drawer-cats">
          <p className="eyebrow">Curated Collections</p>
          <div className="pro-drawer-cat-grid">
            {allCategories.map((category) => (
              <Link
                to={`/shop/${category.slug}`}
                key={category.id}
                className="pro-drawer-cat-pill"
                onClick={closeNavigation}
              >
                <img src={category.image} alt="" loading="lazy" />
                <span>{category.shortName}</span>
                <Icon name="arrow" size={12} />
              </Link>
            ))}
          </div>
        </div>

        {/* Theme Switch Strictly Inside Mobile Sidebar Footer */}
        <div className="drawer-bottom pro-drawer-footer">
          <Link className="drawer-settings-link" to="/admin" onClick={closeNavigation}>
            Admin console <Icon name="arrow" size={14} />
          </Link>
          <button
            className="drawer-theme-control"
            type="button"
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            <Icon name={theme === "light" ? "moon" : "sun"} size={16} />
            <span>{theme === "light" ? "Light Mode" : "Dark Mode"}</span>
            <span className={`theme-switch ${theme === "dark" ? "is-dark" : ""}`}>
              <i />
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
