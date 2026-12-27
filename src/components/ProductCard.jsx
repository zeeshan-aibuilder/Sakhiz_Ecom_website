import { Link } from "react-router-dom";
import { getPricing } from "../data/catalog.js";
import { useAppearance } from "../store/AppearanceContext.jsx";
import { useStore } from "../store/StoreContext.jsx";
import Icon from "./Icon.jsx";

export default function ProductCard({ product: sourceProduct, index = 0 }) {
  const { getProduct, allCategories } = useAppearance();
  const product = getProduct(sourceProduct);
  const { addToCart, formatPrice } = useStore();
  const variant = product.variants[0];
  const pricing = getPricing(product, variant);
  const category = allCategories.find((c) => c.id === product.categoryId);
  const soldOut = product.stockStatus === "out-of-stock";

  return (
    <article
      className="product-card reveal is-visible"
      style={{ "--reveal-delay": `${Math.min(index, 4) * 55}ms` }}
    >
      <div className="product-image-wrap">
        <Link
          className="product-image-link"
          to={`/products/${product.slug}`}
          aria-label={`View ${product.name}`}
        >
          <img
            className="product-image"
            src={product.image}
            alt={`${product.name} ${category?.shortName ?? "product"}`}
            loading="lazy"
          />
        </Link>
        <div className="product-badges">
          {(soldOut || product.salesLabel) && (
            <span className="product-label">{soldOut ? "Out of stock" : product.salesLabel}</span>
          )}
          {!soldOut && pricing.discountPercent > 0 && (
            <span className="discount-label">-{pricing.discountPercent}%</span>
          )}
        </div>
        {!soldOut && (
          <button
            className="quick-add"
            type="button"
            onClick={() => addToCart(product, variant)}
            aria-label={`Add ${product.name}, ${variant.label}, to bag`}
          >
            <Icon name="plus" size={17} />
          </button>
        )}
      </div>
      <div className="product-info">
        <span className="product-category">{category?.shortName ?? "Collection"}</span>
        <h3 className="product-name">
          <Link to={`/products/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="product-card-price" aria-label="Product price">
          {pricing.salePrice && <del>{formatPrice(pricing.price)}</del>}
          <strong>{formatPrice(pricing.currentPrice)}</strong>
        </div>
      </div>
    </article>
  );
}
