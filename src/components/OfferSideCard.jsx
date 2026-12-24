import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { products } from "../data/catalog.js";
import { useAppearance } from "../store/AppearanceContext.jsx";
import Icon from "./Icon.jsx";

const DEFAULT_OFFER = {
  isActive: true,
  productId: "",
  badge: "LIMITED OFFER",
  title: "Flat 15% Off First Order",
  description: "Order any 2 fragrances today and enjoy complimentary luxury gift wrapping.",
  ctaText: "Explore Offer",
  ctaLink: "/shop",
  imageUrl: "",
};

const SPARKLES = [
  { id: "sp-1", size: 14, top: "10px", left: "14px", delay: "0s" },
  { id: "sp-2", size: 9, top: "68px", left: "78px", delay: "0.9s" },
  { id: "sp-3", size: 12, top: "14px", right: "48px", delay: "1.6s" },
  { id: "sp-4", size: 8, bottom: "16px", left: "26px", delay: "2.2s" },
  { id: "sp-5", size: 11, bottom: "18px", right: "18px", delay: "1.2s" },
];

function SparkleStar({ size }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 0L14.4 9.6L24 12L14.4 14.4L12 24L9.6 14.4L0 12L9.6 9.6L12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function OfferSideCard() {
  const { pathname } = useLocation();
  const { offerSettings, getProduct } = useAppearance();
  const offer = useMemo(
    () => ({ ...DEFAULT_OFFER, ...(offerSettings ?? {}) }),
    [offerSettings],
  );

  const connectedProduct = useMemo(() => {
    if (!offer.productId) return null;
    const raw = allproducts.find((item) => item.id === offer.productId) || null;
    return raw ? getProduct(raw) : null;
  }, [offer.productId, getProduct]);

  const destinationUrl = connectedProduct
    ? `/products/${connectedProduct.slug}`
    : offer.ctaLink || "/shop";

  const productThumb =
    connectedProduct?.image || connectedProduct?.images?.[0] || "";
  const displayImage = offer.imageUrl || productThumb;

  const offerSignature = `${offer.productId}::${offer.badge}::${offer.title}::${offer.description}`;
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setDismissed(false);
  }, [offerSignature]);

  useEffect(() => {
    if (!offer.isActive || dismissed || pathname.startsWith("/admin")) {
      setVisible(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setVisible(true), 1100);
    return () => window.clearTimeout(timer);
  }, [offer.isActive, dismissed, pathname]);

  function handleDismiss(event) {
    event.preventDefault();
    event.stopPropagation();
    setVisible(false);
    setDismissed(true);
  }

  if (!offer.isActive || dismissed || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <aside
      className={visible ? "side-offer-card is-visible" : "side-offer-card"}
      aria-label="Special store offer"
      aria-live="polite"
    >
      <span className="side-offer-sheen" aria-hidden="true" />

      <div className="side-offer-sparkles" aria-hidden="true">
        {SPARKLES.map((sp) => (
          <span
            key={sp.id}
            className="side-offer-sparkle"
            style={{
              top: sp.top,
              bottom: sp.bottom,
              left: sp.left,
              right: sp.right,
              animationDelay: sp.delay,
            }}
          >
            <SparkleStar size={sp.size} />
          </span>
        ))}
      </div>

      <button
        type="button"
        className="side-offer-close"
        aria-label="Dismiss offer"
        onClick={handleDismiss}
      >
        <Icon name="close" size={13} />
      </button>

      <Link
        to={destinationUrl}
        className="side-offer-link-area"
        onClick={() => setDismissed(true)}
      >
        {displayImage && (
          <div className="side-offer-media">
            <img
              className="side-offer-thumb"
              src={displayImage}
              alt={connectedProduct ? connectedProduct.name : ""}
              loading="lazy"
            />
          </div>
        )}

        <div className="side-offer-copy">
          <div className="side-offer-top-meta">
            {offer.badge && (
              <span className="side-offer-badge">
                <i aria-hidden="true" /> {offer.badge}
              </span>
            )}
          </div>

          <h3>{offer.title}</h3>

          {offer.description && <p>{offer.description}</p>}

          {connectedProduct && (
            <div className="side-offer-product-pill">
              <span className="side-offer-product-name">
                {connectedProduct.name}
              </span>
              <span className="side-offer-product-price">
                {connectedProduct.salePrice ? (
                  <>
                    <del>Rs. {connectedProduct.price.toLocaleString()}</del>
                    <strong>Rs. {connectedProduct.salePrice.toLocaleString()}</strong>
                  </>
                ) : (
                  <strong>Rs. {connectedProduct.price.toLocaleString()}</strong>
                )}
              </span>
            </div>
          )}

          <span className="side-offer-cta">
            <span>{offer.ctaText || (connectedProduct ? "View Fragrance" : "Explore Offer")}</span>
            <Icon name="arrow" size={14} />
          </span>
        </div>
      </Link>
    </aside>
  );
}
