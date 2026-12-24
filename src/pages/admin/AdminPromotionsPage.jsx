import { useMemo, useState } from "react";
import Icon from "../../components/Icon.jsx";
import { products } from "../../data/catalog.js";
import {
  defaultBrandSettings,
  defaultOfferSettings,
  useAppearance,
} from "../../store/AppearanceContext.jsx";

export default function AdminPromotionsPage() {
  const {
    offerSettings,
    setOfferSettings,
    brandSettings,
    setBrandSettings,
    getProduct,
    storageError,
  } = useAppearance();

  const [offerDraft, setOfferDraft] = useState(offerSettings);
  const [announcementDraft, setAnnouncementDraft] = useState(brandSettings.announcementText);
  const [message, setMessage] = useState("");

  const previewProduct = useMemo(() => {
    if (!offerDraft.productId) return null;
    const raw = products.find((p) => p.id === offerDraft.productId);
    return raw ? getProduct(raw) : null;
  }, [offerDraft.productId, getProduct]);

  function handleProductSelect(nextId) {
    const prod = products.find((p) => p.id === nextId);
    setOfferDraft((d) => ({
      ...d,
      productId: nextId,
      ctaLink: prod ? `/products/${prod.slug}` : "/shop",
      ctaText: prod ? "View Fragrance" : "Explore Offer",
    }));
  }

  function handleSaveAll(event) {
    event.preventDefault();
    setOfferSettings(offerDraft);
    setBrandSettings({ announcementText: announcementDraft });
    setMessage("Promotions updated live on storefront.");
  }

  return (
    <div className="admin-view">
      <header className="admin-view-header">
        <div>
          <p className="eyebrow">Growth & Conversions</p>
          <h1>Offers & <em>Pop-ups.</em></h1>
          <p className="admin-view-subtitle">
            Control the floating sparkle offer card, link it to any product, and edit top announcement text.
          </p>
        </div>
        {(storageError || message) && (
          <span className="admin-toast-badge" role="status">
            {storageError || message}
          </span>
        )}
      </header>

      <div className="admin-two-col-wide">
        <form className="admin-card admin-form-card" onSubmit={handleSaveAll}>
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">Slide-in Widget</p>
              <h2>Sparkle Side Offer Card</h2>
            </div>
            <span className="admin-status-pill is-gold">
              {offerDraft.isActive ? "Active" : "Hidden"}
            </span>
          </div>

          <div className="admin-form-grid-2">
            <label>
              Pop-up Status
              <select
                value={offerDraft.isActive ? "on" : "off"}
                onChange={(e) =>
                  setOfferDraft((d) => ({ ...d, isActive: e.target.value === "on" }))
                }
              >
                <option value="on">Active (Visible to visitors)</option>
                <option value="off">Hidden (Turned off)</option>
              </select>
            </label>

            <label>
              Connected Product (Click Destination)
              <select
                value={offerDraft.productId}
                onChange={(e) => handleProductSelect(e.target.value)}
              >
                <option value="">None (Custom link)</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {"\u2014"} Rs. {(p.salePrice ?? p.price).toLocaleString()}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Badge Tag
              <input
                type="text"
                maxLength={28}
                value={offerDraft.badge}
                onChange={(e) => setOfferDraft((d) => ({ ...d, badge: e.target.value }))}
              />
            </label>

            <label>
              Offer Headline
              <input
                type="text"
                maxLength={60}
                required
                value={offerDraft.title}
                onChange={(e) => setOfferDraft((d) => ({ ...d, title: e.target.value }))}
              />
            </label>

            <label className="admin-span-2">
              Offer Description
              <input
                type="text"
                maxLength={160}
                value={offerDraft.description}
                onChange={(e) => setOfferDraft((d) => ({ ...d, description: e.target.value }))}
              />
            </label>

            <label>
              Button Text
              <input
                type="text"
                maxLength={30}
                value={offerDraft.ctaText}
                onChange={(e) => setOfferDraft((d) => ({ ...d, ctaText: e.target.value }))}
              />
            </label>

            <label>
              Custom Image Path (Optional)
              <input
                type="text"
                maxLength={300}
                value={offerDraft.imageUrl}
                onChange={(e) => setOfferDraft((d) => ({ ...d, imageUrl: e.target.value }))}
                placeholder="Blank = uses connected product photo"
              />
            </label>

            <label className="admin-span-2">
              Top Announcement Strip Text
              <input
                type="text"
                maxLength={100}
                required
                value={announcementDraft}
                onChange={(e) => setAnnouncementDraft(e.target.value)}
              />
            </label>
          </div>

          <div className="admin-drawer-actions">
            <button type="submit" className="button button-dark">Publish Offers</button>
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => {
                setOfferSettings(defaultOfferSettings);
                setBrandSettings({ announcementText: defaultBrandSettings.announcementText });
                setOfferDraft(defaultOfferSettings);
                setAnnouncementDraft(defaultBrandSettings.announcementText);
                setMessage("Default promotions restored.");
              }}
            >
              Reset Defaults
            </button>
          </div>
        </form>

        <aside className="admin-card">
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">Live Preview</p>
              <h2>Visitor View</h2>
            </div>
          </div>

          <div className="admin-offer-preview-box">
            <div className="admin-mini-offer">
              {(offerDraft.imageUrl || previewProduct?.image) && (
                <img
                  src={offerDraft.imageUrl || previewProduct?.image}
                  alt=""
                  className="admin-mini-offer-img"
                />
              )}
              <div>
                <span className="side-offer-badge">
                  <i aria-hidden="true" /> {offerDraft.badge || "OFFER"}
                </span>
                <h3>{offerDraft.title || "Offer Headline"}</h3>
                <p>{offerDraft.description}</p>
                {previewProduct && (
                  <div className="admin-mini-product-tag">
                    Links to: <strong>{previewProduct.name}</strong>
                  </div>
                )}
                <span className="side-offer-cta">
                  <span>{offerDraft.ctaText || "Explore"}</span>
                  <Icon name="arrow" size={13} />
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
