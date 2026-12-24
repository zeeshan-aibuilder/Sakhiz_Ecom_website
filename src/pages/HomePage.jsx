import { useState } from "react";
import { Link } from "react-router-dom";
import CategoryBubbleRail from "../components/CategoryBubbleRail.jsx";
import HeroCarousel from "../components/HeroCarousel.jsx";
import Icon from "../components/Icon.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import { useAppearance } from "../store/AppearanceContext.jsx";

export default function HomePage() {
  const { allCategories, allProducts } = useAppearance();
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");

  const productGroups = allCategories
    .map((category) => ({
      category,
      products: allProducts.filter((product) => product.categoryId === category.id),
    }))
    .filter((group) => group.products.length > 0);

  const visibleGroups =
    selectedCategoryId === "all"
      ? productGroups
      : productGroups.filter((group) => group.category.id === selectedCategoryId);

  const totalProducts = productGroups.reduce((total, group) => total + group.products.length, 0);

  return (
    <>
      <HeroCarousel />
      <CategoryBubbleRail />

      <section
        className="collection home-collection section-shell"
        id="landing-products"
        aria-labelledby="featured-heading"
      >
        <div className="section-heading reveal is-visible">
          <div>
            <p className="eyebrow">The Sakhiz collection</p>
            <h2 id="featured-heading">
              Find your <em>everyday.</em>
            </h2>
          </div>
          <p className="section-intro">
            Browse by category, or take your time with everything we have chosen.
          </p>
        </div>

        <div
          className="home-category-filters"
          role="group"
          aria-label="Filter homepage products by category"
        >
          <button
            type="button"
            className={
              selectedCategoryId === "all"
                ? "home-category-filter is-active"
                : "home-category-filter"
            }
            aria-pressed={selectedCategoryId === "all"}
            onClick={() => setSelectedCategoryId("all")}
          >
            All products <span>{totalProducts}</span>
          </button>
          {productGroups.map(({ category, products: categoryProducts }) => (
            <button
              type="button"
              className={
                selectedCategoryId === category.id
                  ? "home-category-filter is-active"
                  : "home-category-filter"
              }
              aria-pressed={selectedCategoryId === category.id}
              key={category.id}
              onClick={() => setSelectedCategoryId(category.id)}
            >
              {category.shortName} <span>{categoryProducts.length}</span>
            </button>
          ))}
        </div>

        <div className="home-category-groups" aria-live="polite">
          {visibleGroups.map(({ category, products: categoryProducts }) => (
            <section
              className="home-category-group"
              key={category.id}
              aria-labelledby={`home-category-${category.id}`}
            >
              <div className="home-category-heading">
                <div>
                  <p className="eyebrow">{category.descriptor}</p>
                  <h3 id={`home-category-${category.id}`}>{category.name}</h3>
                </div>
                <Link className="home-category-link" to={`/shop/${category.slug}`}>
                  View collection <Icon name="arrow" size={15} />
                </Link>
              </div>
              <ProductGrid products={categoryProducts} className="home-product-grid" />
            </section>
          ))}
        </div>

        <div className="section-cta">
          <Link className="button button-outline" to="/shop">
            Shop all products <Icon name="arrow" size={16} />
          </Link>
        </div>
      </section>

      <section className="story-section home-story" id="story-preview">
        <div className="story-image reveal">
          <img
            src="/images/hero-still-life.svg"
            alt="A still life from the Sakhiz collection, composed in warm, sculptural light"
            loading="lazy"
          />
          <span className="image-stamp">
            MADE TO
            <br />
            MEAN MORE
          </span>
        </div>
        <div className="story-copy reveal">
          <p className="eyebrow">A little more personal</p>
          <h2>
            The little things
            <br />
            <em>that feel like you.</em>
          </h2>
          <p>
            The watch you reach for every morning. A scent that brings someone
            back. The small details that quietly become part of your story.
            We bring together pieces worth keeping close.
          </p>
          <Link className="text-link" to="/story">
            A little more about us <Icon name="arrow" size={16} />
          </Link>
          <span className="story-signoff">
            With care, <em>SK</em>
          </span>
        </div>
      </section>

      <section className="editorial-callout section-shell">
        <div className="editorial-callout-copy reveal">
          <p className="eyebrow">The journal</p>
          <h2>
            Small notes on
            <br />
            <em>style &amp; feeling.</em>
          </h2>
          <p>Materials, rituals, and the moments that stay with us.</p>
          <Link className="text-link" to="/journal">
            Read our journal <Icon name="arrow" size={16} />
          </Link>
        </div>
        <Link className="editorial-callout-image reveal" to="/journal">
          <img
            src="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=85"
            alt="Golden flowers in natural light"
            loading="lazy"
          />
          <span>
            NOTES FROM THE SAKHIZ Store <Icon name="arrow" size={16} />
          </span>
        </Link>
      </section>

      <section className="promise-strip" aria-label="Our promises">
        <div className="promise-item">
          <span>01</span>
          <p>
            Thoughtful
            <br />
            materials
          </p>
        </div>
        <i />
        <div className="promise-item">
          <span>02</span>
          <p>
            Made to
            <br />
            last longer
          </p>
        </div>
        <i />
        <div className="promise-item">
          <span>03</span>
          <p>
            Wrapped with
            <br />
            intention
          </p>
        </div>
        <i />
        <div className="promise-item">
          <span>04</span>
          <p>
            A personal
            <br />
            touch
          </p>
        </div>
      </section>
    </>
  );
}
