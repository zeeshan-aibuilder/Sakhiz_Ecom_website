import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import { getPricing } from "../data/catalog.js";
import { useAppearance } from "../store/AppearanceContext.jsx";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "discount", label: "Biggest offer" },
];

export default function ShopPage() {
  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categoryThemes, allCategories, allProducts } = useAppearance();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery));
  const [sortBy, setSortBy] = useState("featured");
  const [sortOpen, setSortOpen] = useState(false);
  const searchInputRef = useRef(null);
  const sortControlRef = useRef(null);

  const selectedCategory = allCategories.find((category) => category.slug === categorySlug);

  useEffect(() => {
    const paramQuery = searchParams.get("q") ?? "";
    setQuery(paramQuery);
    if (paramQuery) setSearchOpen(true);
  }, [searchParams]);

  useEffect(() => {
    if (!sortOpen) return undefined;

    function closeSortOnOutsideClick(event) {
      if (!sortControlRef.current?.contains(event.target)) {
        setSortOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeSortOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeSortOnOutsideClick);
  }, [sortOpen]);

  const visibleProducts = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    const result = allProducts.filter((product) => {
      const cat = allCategories.find((c) => c.id === product.categoryId);
      const matchesCategory =
        !selectedCategory || product.categoryId === selectedCategory.id;
      const matchesSearch =
        !searchTerm ||
        [product.name, cat?.name, product.subtitle, ...(product.highlights ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm);
      return matchesCategory && matchesSearch;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "price-low") return (a.salePrice ?? a.price) - (b.salePrice ?? b.price);
      if (sortBy === "price-high") return (b.salePrice ?? b.price) - (a.salePrice ?? a.price);
      if (sortBy === "discount") {
        return getPricing(b).discountPercent - getPricing(a).discountPercent;
      }
      return Number(b.featured) - Number(a.featured);
    });
  }, [query, selectedCategory, sortBy, allProducts, allCategories]);

  function updateQuery(value) {
    setQuery(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set("q", value);
    else nextParams.delete("q");
    setSearchParams(nextParams, { replace: true });
  }

  function handleOpenSearch() {
    setSearchOpen(true);
    window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  }

  function handleCloseSearch() {
    updateQuery("");
    setSearchOpen(false);
  }

  const heading = selectedCategory?.name ?? "The collection";
  const categoryTheme = selectedCategory
    ? categoryThemes[selectedCategory.id] ?? selectedCategory.presentationTheme
    : undefined;

  if (categorySlug && !selectedCategory) {
    return (
      <main className="not-found-page section-shell">
        <p className="eyebrow">A category not found</p>
        <h1>
          This collection
          <br />
          <em>isn't here.</em>
        </h1>
        <Link className="button button-dark" to="/shop">
          Browse all pieces <Icon name="arrow" size={16} />
        </Link>
      </main>
    );
  }

  return (
    <main className="shop-page section-shell" data-category-theme={categoryTheme}>
      {selectedCategory && (
        <section
          className="category-shop-hero"
          style={{ "--category-cover": `url("${selectedCategory.coverImage}")` }}
          aria-label={`${selectedCategory.name} collection`}
        >
          <div className="category-shop-hero-copy">
            <p className="eyebrow">{selectedCategory.shopEyebrow}</p>
            <h1>
              {selectedCategory.name}
              <em>, considered.</em>
            </h1>
            <p>{selectedCategory.shopDescription}</p>
          </div>
          <span className="category-shop-count">
            {visibleProducts.length} {visibleProducts.length === 1 ? "piece" : "pieces"} to discover
          </span>
        </section>
      )}
      {!selectedCategory && (
        <div className="page-intro reveal is-visible">
          <p className="eyebrow">Find something that feels like you</p>
          <h1>
            {heading}
            <em> {"\u2014"} all, considered.</em>
          </h1>
          <p>
            Thoughtfully chosen pieces for rituals, gifting, and everything in between.
          </p>
        </div>
      )}

      <nav className="shop-category-nav" aria-label="Product categories">
        <Link className={!selectedCategory ? "category-button active" : "category-button"} to="/shop">
          All pieces
        </Link>
        {allCategories.map((category) => (
          <Link
            className={
              selectedCategory?.id === category.id ? "category-button active" : "category-button"
            }
            key={category.id}
            to={`/shop/${category.slug}`}
          >
            {category.shortName}
          </Link>
        ))}
      </nav>

      <div className="shop-toolbar">
        <div className={searchOpen ? "shop-search is-open" : "shop-search"}>
          <button
            type="button"
            className="shop-search-trigger"
            aria-label="Search products"
            aria-expanded={searchOpen}
            onClick={handleOpenSearch}
          >
            <Icon name="search" size={18} />
          </button>
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            onBlur={() => {
              if (!query.trim()) setSearchOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") handleCloseSearch();
            }}
            placeholder="Search by name, note, or feeling"
            aria-label="Search products"
            tabIndex={searchOpen ? 0 : -1}
          />
          {searchOpen && (
            <button
              type="button"
              className="shop-search-close"
              aria-label="Close search"
              onMouseDown={(event) => event.preventDefault()}
              onClick={handleCloseSearch}
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>

        <div
          className={`sort-control${sortOpen ? " is-open" : ""}`}
          ref={sortControlRef}
          onKeyDown={(event) => {
            if (event.key === "Escape" && sortOpen) {
              setSortOpen(false);
              sortControlRef.current?.querySelector(".sort-trigger")?.focus();
            }
          }}
        >
          <button
            type="button"
            className="sort-trigger"
            aria-haspopup="menu"
            aria-expanded={sortOpen}
            aria-controls="shop-sort-menu"
            onClick={() => setSortOpen((open) => !open)}
          >
            <span>Sort by</span>
            <strong>{sortOptions.find((option) => option.value === sortBy)?.label}</strong>
          </button>
          {sortOpen && (
            <div className="sort-menu" id="shop-sort-menu" role="menu" aria-label="Sort products">
              {sortOptions.map((option) => (
                <button
                  type="button"
                  className={`sort-option${sortBy === option.value ? " is-selected" : ""}`}
                  role="menuitemradio"
                  aria-checked={sortBy === option.value}
                  key={option.value}
                  onClick={() => {
                    setSortBy(option.value);
                    setSortOpen(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="shop-result-row">
        <span>
          {visibleProducts.length} considered {visibleProducts.length === 1 ? "piece" : "pieces"}
        </span>
        {selectedCategory && (
          <Link to="/shop" className="text-link">
            Clear category <Icon name="close" size={14} />
          </Link>
        )}
      </div>

      {visibleProducts.length ? (
        <ProductGrid products={visibleProducts} />
      ) : (
        <div className="empty-results">
          <p className="eyebrow">Nothing here, just yet</p>
          <p>Try a different search, or return to the full collection.</p>
          <Link className="text-link" to="/shop">
            Browse everything <Icon name="arrow" size={15} />
          </Link>
        </div>
      )}
    </main>
  );
}
