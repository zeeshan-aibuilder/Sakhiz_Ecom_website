import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import { getPricing } from "../data/catalog.js";
import { useAppearance } from "../store/AppearanceContext.jsx";
import { useStore } from "../store/StoreContext.jsx";

export default function ProductPage() {
  const { slug } = useParams();
  const { addToCart, formatPrice } = useStore();
  const { allCategories, allProducts } = useAppearance();

  const product = allProducts.find((item) => item.slug === slug);
  const [variantId, setVariantId] = useState(product?.variants[0]?.id);

  useEffect(() => {
    setVariantId(product?.variants[0]?.id);
  }, [product?.id]);

  if (!product) {
    return (
      <main className="not-found-page section-shell">
        <p className="eyebrow">A missing note</p>
        <h1>
          We couldn't find
          <br />
          <em>that piece.</em>
        </h1>
        <Link className="button button-dark" to="/shop">
          Return to the collection <Icon name="arrow" size={16} />
        </Link>
      </main>
    );
  }

  const category = allCategories.find((item) => item.id === product.categoryId);
  const selectedVariant =
    product.variants.find((variant) => variant.id === variantId) ?? product.variants[0];
  const pricing = getPricing(product, selectedVariant);
  const soldOut = product.stockStatus === "out-of-stock";
  const relatedProducts = allProducts
    .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
    .concat(
      allProducts.filter((item) => item.id !== product.id && item.categoryId !== product.categoryId),
    )
    .slice(0, 3);

  return (
    <main className="product-page section-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to={category ? `/shop/${category.slug}` : "/shop"}>
          {category?.name ?? "Shop"}
        </Link>
        <span>/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail">
        <div className="product-detail-image">
          {(soldOut || product.salesLabel) && (
            <span className="detail-sales-label">
              {soldOut ? "Out of stock" : product.salesLabel}
            </span>
          )}
          {!soldOut && pricing.discountPercent > 0 && (
            <span className="detail-discount">-{pricing.discountPercent}%</span>
          )}
          <img loading="lazy" decoding="async" src={product.image} alt={`${product.name} ${category?.shortName ?? "product"}`} />
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow">{category?.name ?? "Collection"}</p>
          <h1>
            {product.name}
            <em>.</em>
          </h1>
          <p className="detail-subtitle">{product.subtitle}</p>
          <div className="detail-rating">
            <span aria-hidden="true">â˜…â˜…â˜…â˜…â˜…</span>
            <strong>{product.rating}</strong>
            <span>{product.reviewCount} notes</span>
          </div>
          <p className="detail-description">{product.description}</p>

          <div className="detail-price-row">
            {pricing.salePrice && <del>{formatPrice(pricing.price)}</del>}
            <strong>{formatPrice(pricing.currentPrice)}</strong>
            {pricing.discountPercent > 0 && <span>Save {pricing.discountPercent}%</span>}
          </div>

          <div className="detail-variant-block">
            <span className="detail-label">
              Choose {product.variantGroupName || "your option"}
            </span>
            <div className="detail-variants" role="group" aria-label={`Choose a ${product.name} option`}>
              {product.variants.map((variant) => (
                <button
                  type="button"
                  key={variant.id}
                  className={
                    selectedVariant.id === variant.id
                      ? "detail-variant selected"
                      : "detail-variant"
                  }
                  aria-pressed={selectedVariant.id === variant.id}
                  onClick={() => setVariantId(variant.id)}
                >
                  <span>{variant.label}</span>
                  <strong>{formatPrice(getPricing(product, variant).currentPrice)}</strong>
                </button>
              ))}
            </div>
          </div>

          <button
            className="button button-dark detail-add-button"
            type="button"
            disabled={soldOut}
            onClick={() => addToCart(product, selectedVariant)}
          >
            {soldOut ? (
              "Currently unavailable"
            ) : (
              <>
                Add to bag <Icon name="arrow" size={17} />
              </>
            )}
          </button>
          <p className="demo-caption">
            Place an instant Cash on Delivery order or confirm directly on WhatsApp.
          </p>

          {product.highlights?.length > 0 && (
            <div className="detail-note-grid">
              {product.highlights.map((highlight, index) => (
                <span key={highlight}>
                  <small>0{index + 1}</small>
                  {highlight}
                </span>
              ))}
            </div>
          )}

          <div className="product-accordions">
            <details open>
              <summary>
                About this composition <span>+</span>
              </summary>
              <p>{product.description}</p>
            </details>
            {product.details?.length > 0 && (
              <details>
                <summary>
                  Details &amp; care <span>+</span>
                </summary>
                <ul>
                  {product.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </details>
            )}
            <details>
              <summary>
                Delivery &amp; presentation <span>+</span>
              </summary>
              <p>
                Carefully wrapped for gifting. Delivery details can be confirmed automatically or via WhatsApp.
              </p>
            </details>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="related-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Keep exploring</p>
              <h2>
                You may also <em>love.</em>
              </h2>
            </div>
            <Link className="text-link" to="/shop">
              Shop all <Icon name="arrow" size={16} />
            </Link>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </main>
  );
}

