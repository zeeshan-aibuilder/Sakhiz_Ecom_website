import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { products as baseCatalogProducts } from "../data/catalog.js";
import { uploadImageToCloudinary } from "../lib/cloudinary.js";
import {
  categoryThemeOptions,
  defaultBrandSettings,
  defaultOfferSettings,
  paletteOptions,
  useAppearance,
} from "../store/AppearanceContext.jsx";

const themeOptions = [
  {
    id: "light",
    name: "Light / ivory",
    description: "Airy surfaces with warm champagne details.",
  },
  {
    id: "dark",
    name: "Dark / burgundy",
    description: "Deep burgundy surfaces with warm metal details.",
  },
];

const themeLabels = {
  obsidian: "Obsidian",
  burgundy: "Burgundy",
  sand: "Sand",
  olive: "Olive",
};

const paletteLabels = {
  heritage: "Warm editorial",
  olive: "Quiet olive",
  oxblood: "Soft oxblood",
};

function ProductOfferEditor({ product, onSave, storageError }) {
  const [price, setPrice] = useState(String(product.price));
  const [salePrice, setSalePrice] = useState(
    product.salePrice === null || product.salePrice === undefined ? "" : String(product.salePrice),
  );
  const [salesLabel, setSalesLabel] = useState(product.salesLabel ?? "");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setPrice(String(product.price));
    setSalePrice(
      product.salePrice === null || product.salePrice === undefined
        ? ""
        : String(product.salePrice),
    );
    setSalesLabel(product.salesLabel ?? "");
  }, [product]);

  function submitOffer(event) {
    event.preventDefault();
    const regularPrice = Number(price);
    const nextSalePrice = salePrice.trim() === "" ? null : Number(salePrice);

    if (!Number.isFinite(regularPrice) || regularPrice <= 0) {
      setMessage("Enter a regular price greater than zero.");
      return;
    }
    if (
      nextSalePrice !== null &&
      (!Number.isFinite(nextSalePrice) || nextSalePrice <= 0 || nextSalePrice >= regularPrice)
    ) {
      setMessage("Sale price must be lower than the regular price.");
      return;
    }

    onSave(product.id, {
      price: regularPrice,
      salePrice: nextSalePrice,
      salesLabel,
    });
    setMessage("Saved & synced live.");
  }

  function resetOffer() {
    const original = baseCatalogProducts.find((item) => item.id === product.id);
    if (original) {
      onSave(product.id, {
        price: original.price,
        salePrice: original.salePrice ?? null,
        salesLabel: original.salesLabel ?? "",
      });
      setPrice(String(original.price));
      setSalePrice(original.salePrice === null ? "" : String(original.salePrice));
      setSalesLabel(original.salesLabel ?? "");
      setMessage("Default values restored.");
    } else {
      onSave(product.id, { salePrice: null, salesLabel: "" });
      setSalePrice("");
      setSalesLabel("");
      setMessage("Offer badge & sale cleared.");
    }
  }

  return (
    <details className="admin-product-edit">
      <summary>
        <span>{product.name}</span>
        <small>
          {salesLabel || "No offer label"} {"\u00B7"} Rs.{" "}
          {(salePrice || price || "\u2014").toLocaleString()}
        </small>
      </summary>
      <form className="admin-product-fields" onSubmit={submitOffer}>
        <label>
          Product label
          <input
            type="text"
            maxLength={32}
            value={salesLabel}
            onChange={(event) => setSalesLabel(event.target.value)}
            placeholder="e.g. Limited offer"
          />
        </label>
        <label>
          Regular price (Rs.)
          <input
            type="number"
            min="1"
            step="1"
            required
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          />
        </label>
        <label>
          Sale price (Rs.)
          <input
            type="number"
            min="1"
            step="1"
            value={salePrice}
            onChange={(event) => setSalePrice(event.target.value)}
            placeholder="Leave blank for no sale"
          />
        </label>
        <div className="admin-product-actions">
          <button className="button button-dark" type="submit">
            Save offer
          </button>
          <button className="admin-reset-button" type="button" onClick={resetOffer}>
            Reset values
          </button>
          {(storageError || message) && <span role="status">{storageError || message}</span>}
        </div>
      </form>
    </details>
  );
}

export default function AdminAppearancePage() {
  const {
    theme,
    setTheme,
    palette,
    setPalette,
    categoryThemes,
    setCategoryTheme,
    brandSettings,
    setBrandSettings,
    offerSettings,
    setOfferSettings,
    heroSlides,
    setHeroSlides,
    allCategories,
    allProducts,
    updateProductFull,
    resetStorefrontSettings,
    storageError,
  } = useAppearance();

  const [brandDraft, setBrandDraft] = useState(brandSettings);
  const [brandMessage, setBrandMessage] = useState("");
  const [offerDraft, setOfferDraft] = useState(offerSettings);
  const [offerMessage, setOfferMessage] = useState("");
  const [slidesDraft, setSlidesDraft] = useState(heroSlides);
  const [slidesMessage, setSlidesMessage] = useState("");
  const [uploadingSlideIdx, setUploadingSlideIdx] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingOfferImg, setUploadingOfferImg] = useState(false);

  const logoInputRef = useRef(null);
  const offerImgInputRef = useRef(null);

  // Keep local drafts hydrated if Supabase sync updates context after mount
  useEffect(() => {
    setBrandDraft(brandSettings);
  }, [brandSettings]);

  useEffect(() => {
    setOfferDraft(offerSettings);
  }, [offerSettings]);

  useEffect(() => {
    setSlidesDraft(heroSlides);
  }, [heroSlides]);

  function handleOfferProductChange(nextProductId) {
    const selectedProduct = allProducts.find((item) => item.id === nextProductId);
    setOfferDraft((draft) => ({
      ...draft,
      productId: nextProductId,
      ctaLink: selectedProduct ? `/products/${selectedProduct.slug}` : "/shop",
      ctaText: selectedProduct ? "View Piece" : "Explore Offer",
    }));
  }

  function saveBrandSettings(event) {
    event.preventDefault();
    setBrandSettings(brandDraft);
    setBrandMessage("Announcement bar & brand settings saved live!");
  }

  function saveOfferSettings(event) {
    event.preventDefault();
    setOfferSettings(offerDraft);
    setOfferMessage(
      offerDraft.isActive
        ? "Side offer saved & live on storefront."
        : "Side offer turned off.",
    );
  }

  async function handleLogoUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const cdnUrl = await uploadImageToCloudinary(file, "sk-store/brand");
      setBrandDraft((draft) => ({ ...draft, logoPath: cdnUrl }));
      setBrandMessage("Logo uploaded! Click 'Save storefront settings' to publish.");
    } catch (err) {
      setBrandMessage(err.message || "Could not upload logo.");
    } finally {
      setUploadingLogo(false);
      event.target.value = "";
    }
  }

  async function handleOfferImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingOfferImg(true);
    try {
      const cdnUrl = await uploadImageToCloudinary(file, "sk-store/offers");
      setOfferDraft((draft) => ({ ...draft, imageUrl: cdnUrl }));
      setOfferMessage("Offer image uploaded! Click 'Save side offer' to publish.");
    } catch (err) {
      setOfferMessage(err.message || "Could not upload offer image.");
    } finally {
      setUploadingOfferImg(false);
      event.target.value = "";
    }
  }

  function updateSlideField(index, field, value) {
    setSlidesDraft((prev) =>
      prev.map((slide, idx) => (idx === index ? { ...slide, [field]: value } : slide)),
    );
  }

  async function handleSlideImageUpload(index, event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingSlideIdx(index);
    try {
      const cdnUrl = await uploadImageToCloudinary(file, "sk-store/hero");
      updateSlideField(index, "image", cdnUrl);
      setSlidesMessage(`Slide 0${index + 1} photo uploaded! Click 'Publish Hero Slides' to go live.`);
    } catch (err) {
      setSlidesMessage(err.message || "Hero slide image upload failed.");
    } finally {
      setUploadingSlideIdx(null);
      event.target.value = "";
    }
  }

  function addNewHeroSlide() {
    setSlidesDraft((prev) => [
      ...prev,
      {
        id: `slide-${Date.now().toString(36)}`,
        eyebrow: "New Release",
        title: "Crafted to",
        emphasis: "linger.",
        copy: "Small-batch creations chosen with care for every ritual.",
        image: "/images/hero-still-life.svg",
        imageAlt: "Sakhiz featured campaign",
        productName: "Signature Reserve",
        productType: "Extrait de Parfum",
      },
    ]);
  }

  function removeHeroSlide(index) {
    if (slidesDraft.length <= 1) return;
    setSlidesDraft((prev) => prev.filter((_, idx) => idx !== index));
  }

  function saveAllHeroSlides(event) {
    event.preventDefault();
    setHeroSlides(slidesDraft);
    setSlidesMessage("Hero slides published! Rotating every 3 seconds on storefront.");
  }

  return (
    <main className="admin-page section-shell">
      <div className="admin-page-heading">
        <Link className="admin-back-link" to="/">
          <Icon name="arrow" size={15} /> Back to storefront
        </Link>
        <p className="eyebrow">Store controls / brand &amp; appearance</p>
        <h1>
          Set the store{"\u2019"}s <em>mood.</em>
        </h1>
        <p>
          Control the top announcement bar, 3-second rotating hero slides, side offers, and
          collection themes — synced live to your storefront.
        </p>
      </div>

      {/* 1. HERO CAROUSEL SLIDES STUDIO (3-SECOND ROTATION) */}
      <section className="storefront-settings-panel" aria-labelledby="hero-slides-heading">
        <div className="appearance-panel-heading">
          <div>
            <p className="eyebrow">Homepage Hero / 3-Second Auto-Loop</p>
            <h2 id="hero-slides-heading">Hero Campaign Slides ({slidesDraft.length})</h2>
          </div>
          <button type="button" className="admin-btn-sm" onClick={addNewHeroSlide}>
            + Add Hero Slide
          </button>
        </div>
        <p className="category-style-intro">
          Upload photos via Cloudinary or paste image URLs. Slides automatically rotate every{" "}
          <strong>3 seconds</strong> in a continuous loop on the home page.
        </p>

        <form onSubmit={saveAllHeroSlides}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {slidesDraft.map((slide, idx) => (
              <div
                key={slide.id}
                style={{
                  padding: 16,
                  borderRadius: 14,
                  border: "1px solid var(--line, rgba(180,142,104,0.28))",
                  background: "var(--surface, rgba(255,255,255,0.03))",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 12,
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <img
                      src={slide.image}
                      alt=""
                      style={{
                        width: 46,
                        height: 34,
                        borderRadius: 7,
                        objectFit: "cover",
                        border: "1px solid rgba(180,142,104,0.3)",
                      }}
                    />
                    <strong>Slide 0{idx + 1}</strong>
                  </div>
                  {slidesDraft.length > 1 && (
                    <button
                      type="button"
                      className="admin-btn-danger"
                      onClick={() => removeHeroSlide(idx)}
                    >
                      Remove Slide
                    </button>
                  )}
                </div>

                <div className="admin-form-grid-3">
                  <label>
                    Eyebrow Tag
                    <input
                      type="text"
                      maxLength={50}
                      value={slide.eyebrow}
                      onChange={(e) => updateSlideField(idx, "eyebrow", e.target.value)}
                    />
                  </label>
                  <label>
                    Main Headline
                    <input
                      type="text"
                      maxLength={60}
                      value={slide.title}
                      onChange={(e) => updateSlideField(idx, "title", e.target.value)}
                    />
                  </label>
                  <label>
                    Italic Accent Word
                    <input
                      type="text"
                      maxLength={50}
                      value={slide.emphasis}
                      onChange={(e) => updateSlideField(idx, "emphasis", e.target.value)}
                    />
                  </label>
                  <label className="admin-span-2">
                    Slide Description
                    <input
                      type="text"
                      maxLength={200}
                      value={slide.copy}
                      onChange={(e) => updateSlideField(idx, "copy", e.target.value)}
                    />
                  </label>
                  <label>
                    Upload Slide Image (Cloudinary)
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingSlideIdx === idx}
                      onChange={(e) => handleSlideImageUpload(idx, e)}
                    />
                    <small>
                      {uploadingSlideIdx === idx
                        ? "Uploading to Cloudinary..."
                        : "Or paste URL in field below"}
                    </small>
                  </label>
                  <label>
                    Slide Image URL / Path
                    <input
                      type="text"
                      value={slide.image}
                      onChange={(e) => updateSlideField(idx, "image", e.target.value)}
                      placeholder="https://res.cloudinary.com/..."
                    />
                  </label>
                  <label>
                    Bottom Caption Title
                    <input
                      type="text"
                      maxLength={50}
                      value={slide.productName}
                      onChange={(e) => updateSlideField(idx, "productName", e.target.value)}
                    />
                  </label>
                  <label>
                    Bottom Caption Subtitle
                    <input
                      type="text"
                      maxLength={50}
                      value={slide.productType}
                      onChange={(e) => updateSlideField(idx, "productType", e.target.value)}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="storefront-settings-actions" style={{ marginTop: 16 }}>
            <button className="button button-dark" type="submit">
              Publish Hero Slides
            </button>
            {(storageError || slidesMessage) && (
              <span role="status">{storageError || slidesMessage}</span>
            )}
          </div>
        </form>
      </section>

      {/* 2. ANNOUNCEMENT BAR & BRAND HEADER */}
      <section className="storefront-settings-panel" aria-labelledby="store-settings-heading">
        <div className="appearance-panel-heading">
          <div>
            <p className="eyebrow">Storefront setup</p>
            <h2 id="store-settings-heading">Announcement Bar &amp; Brand Identity</h2>
          </div>
          <span className="local-setting-label">Live Sync</span>
        </div>
        <form className="storefront-settings-form" onSubmit={saveBrandSettings}>
          <label>
            Top Announcement Bar Message
            <input
              type="text"
              maxLength={120}
              required
              value={brandDraft.announcementText}
              onChange={(event) =>
                setBrandDraft((draft) => ({ ...draft, announcementText: event.target.value }))
              }
            />
          </label>
          <label>
            Announcement Right Link Label
            <input
              type="text"
              maxLength={60}
              value={brandDraft.announcementCta ?? ""}
              onChange={(event) =>
                setBrandDraft((draft) => ({ ...draft, announcementCta: event.target.value }))
              }
              placeholder="A little something, beautifully chosen"
            />
          </label>
          <label>
            Logo Image (Cloudinary Upload or Path)
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleLogoUpload}
              />
              <button
                type="button"
                className="admin-btn-sm"
                disabled={uploadingLogo}
                onClick={() => logoInputRef.current?.click()}
              >
                {uploadingLogo ? "Uploading..." : "Upload Logo"}
              </button>
              <input
                type="text"
                maxLength={300}
                value={brandDraft.logoPath}
                onChange={(event) =>
                  setBrandDraft((draft) => ({ ...draft, logoPath: event.target.value }))
                }
                placeholder="/images/sakhiz.jpeg"
              />
            </div>
          </label>
          <label>
            Hero Button Label
            <input
              type="text"
              maxLength={36}
              required
              value={brandDraft.heroCtaText}
              onChange={(event) =>
                setBrandDraft((draft) => ({ ...draft, heroCtaText: event.target.value }))
              }
            />
          </label>
          <label>
            Store Palette
            <select value={palette} onChange={(event) => setPalette(event.target.value)}>
              {paletteOptions.map((option) => (
                <option value={option} key={option}>
                  {paletteLabels[option]}
                </option>
              ))}
            </select>
            <small>
              Each palette includes paired text and button colors tuned for both light and dark
              themes.
            </small>
          </label>
          <div className="storefront-settings-actions">
            <button className="button button-dark" type="submit">
              Save storefront settings
            </button>
            <button
              className="admin-reset-button"
              type="button"
              onClick={() => {
                resetStorefrontSettings();
                setBrandDraft(defaultBrandSettings);
                setOfferDraft(defaultOfferSettings);
                setBrandMessage("All storefront and offer settings restored to defaults.");
              }}
            >
              Reset all settings
            </button>
            {(storageError || brandMessage) && (
              <span role="status">{storageError || brandMessage}</span>
            )}
          </div>
        </form>
      </section>

      {/* 3. STOREFRONT THEME */}
      <section className="appearance-panel" aria-labelledby="appearance-heading">
        <div className="appearance-panel-heading">
          <div>
            <p className="eyebrow">Visual identity</p>
            <h2 id="appearance-heading">Storefront theme</h2>
          </div>
          <span className="local-setting-label">Active live</span>
        </div>

        <div className="theme-choice-grid" role="group" aria-label="Choose storefront theme">
          {themeOptions.map((option) => (
            <button
              className={`theme-choice ${theme === option.id ? "is-selected" : ""}`}
              key={option.id}
              type="button"
              aria-pressed={theme === option.id}
              onClick={() => setTheme(option.id)}
            >
              <span className={`theme-preview theme-preview-${option.id}`} aria-hidden="true">
                <span className="theme-preview-top">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="theme-preview-hero">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="theme-preview-cards">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <span className="theme-choice-copy">
                <span>
                  <strong>{option.name}</strong>
                  <small>{option.description}</small>
                </span>
                <span className="theme-choice-check">
                  {theme === option.id && <Icon name="check" size={14} />}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. SIDE OFFER POP-UP */}
      <section className="storefront-settings-panel" aria-labelledby="side-offer-heading">
        <div className="appearance-panel-heading">
          <div>
            <p className="eyebrow">Promotions / slide-in card</p>
            <h2 id="side-offer-heading">Side offer pop-up</h2>
          </div>
          <span className="local-setting-label">{offerDraft.isActive ? "Active" : "Off"}</span>
        </div>
        <p className="category-style-intro">
          Connect any product below — its photo, price, and direct product link will appear inside
          the floating sparkle offer card automatically.
        </p>
        <form className="storefront-settings-form" onSubmit={saveOfferSettings}>
          <label>
            Pop-up visibility
            <select
              value={offerDraft.isActive ? "on" : "off"}
              onChange={(event) =>
                setOfferDraft((draft) => ({ ...draft, isActive: event.target.value === "on" }))
              }
            >
              <option value="on">Active (Show on storefront)</option>
              <option value="off">Hidden (Turned off)</option>
            </select>
          </label>
          <label>
            Connected product (Click destination)
            <select
              value={offerDraft.productId}
              onChange={(event) => handleOfferProductChange(event.target.value)}
            >
              <option value="">None (Use custom link below)</option>
              {allProducts.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — Rs. {(item.salePrice ?? item.price).toLocaleString()}
                </option>
              ))}
            </select>
            <small>
              Selecting a product links the entire card to that product page and displays its
              image.
            </small>
          </label>
          <label>
            Badge tag
            <input
              type="text"
              maxLength={28}
              value={offerDraft.badge}
              onChange={(event) =>
                setOfferDraft((draft) => ({ ...draft, badge: event.target.value }))
              }
              placeholder="LIMITED OFFER"
            />
          </label>
          <label>
            Offer headline
            <input
              type="text"
              maxLength={60}
              required
              value={offerDraft.title}
              onChange={(event) =>
                setOfferDraft((draft) => ({ ...draft, title: event.target.value }))
              }
              placeholder="Flat 15% Off First Order"
            />
          </label>
          <label>
            Offer description
            <input
              type="text"
              maxLength={160}
              value={offerDraft.description}
              onChange={(event) =>
                setOfferDraft((draft) => ({ ...draft, description: event.target.value }))
              }
              placeholder="Order any 2 items today and enjoy complimentary luxury gift wrapping."
            />
          </label>
          <label>
            Button text
            <input
              type="text"
              maxLength={30}
              value={offerDraft.ctaText}
              onChange={(event) =>
                setOfferDraft((draft) => ({ ...draft, ctaText: event.target.value }))
              }
              placeholder="View Piece"
            />
          </label>
          <label>
            Fallback link (if no product selected)
            <input
              type="text"
              maxLength={200}
              value={offerDraft.ctaLink}
              disabled={Boolean(offerDraft.productId)}
              onChange={(event) =>
                setOfferDraft((draft) => ({ ...draft, ctaLink: event.target.value }))
              }
              placeholder="/shop"
            />
          </label>
          <label>
            Custom image override (Cloudinary Upload or URL)
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                ref={offerImgInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleOfferImageUpload}
              />
              <button
                type="button"
                className="admin-btn-sm"
                disabled={uploadingOfferImg}
                onClick={() => offerImgInputRef.current?.click()}
              >
                {uploadingOfferImg ? "Uploading..." : "Upload Image"}
              </button>
              <input
                type="text"
                maxLength={300}
                value={offerDraft.imageUrl}
                onChange={(event) =>
                  setOfferDraft((draft) => ({ ...draft, imageUrl: event.target.value }))
                }
                placeholder="Leave blank to use connected product image"
              />
            </div>
          </label>
          <div className="storefront-settings-actions">
            <button className="button button-dark" type="submit">
              Save side offer
            </button>
            <button
              className="admin-reset-button"
              type="button"
              onClick={() => {
                setOfferSettings(defaultOfferSettings);
                setOfferDraft(defaultOfferSettings);
                setOfferMessage("Default side offer restored.");
              }}
            >
              Reset side offer
            </button>
            {(storageError || offerMessage) && (
              <span role="status">{storageError || offerMessage}</span>
            )}
          </div>
        </form>
      </section>

      {/* 5. QUICK PRODUCT LABELS & PRICING (ALL LIVE CATEGORIES & PRODUCTS) */}
      <section className="product-offers-panel" aria-labelledby="product-offers-heading">
        <div className="appearance-panel-heading">
          <div>
            <p className="eyebrow">Merchandising / offers</p>
            <h2 id="product-offers-heading">Manage product labels and prices.</h2>
          </div>
          <span className="local-setting-label">{allProducts.length} live products</span>
        </div>
        <p className="category-style-intro">
          Edit the visible offer label, regular price, and sale price across all store categories.
          Discount percentage is calculated automatically.
        </p>
        <div className="admin-product-categories">
          {allCategories.map((category) => {
            const categoryProducts = allProducts.filter(
              (product) => product.categoryId === category.id,
            );
            if (!categoryProducts.length) return null;
            return (
              <details className="admin-product-category" key={category.id}>
                <summary>
                  {category.name}
                  <span>{categoryProducts.length} products</span>
                </summary>
                <div>
                  {categoryProducts.map((product) => (
                    <ProductOfferEditor
                      product={product}
                      onSave={updateProductFull}
                      storageError={storageError}
                      key={product.id}
                    />
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {/* 6. COLLECTION PAGE VISUAL MOODS (ALL LIVE CATEGORIES) */}
      <section className="category-style-panel" aria-labelledby="category-style-heading">
        <div className="appearance-panel-heading">
          <div>
            <p className="eyebrow">Collections / visual direction</p>
            <h2 id="category-style-heading">Give each category its own mood.</h2>
          </div>
          <span className="local-setting-label">Per category</span>
        </div>
        <p className="category-style-intro">
          Choose a presentation palette for each category page. Its imagery, products, and copy
          remain connected to that category.
        </p>
        <div className="category-style-list">
          {allCategories.map((category) => {
            const selectedTheme = categoryThemes[category.id] ?? category.presentationTheme;
            return (
              <article className="category-style-row" key={category.id}>
                <img src={category.image} alt="" loading="lazy" />
                <div className="category-style-copy">
                  <strong>{category.name}</strong>
                  <small>{category.shopDescription}</small>
                </div>
                <label className="category-theme-select">
                  <span className="sr-only">Choose {category.name} page theme</span>
                  <select
                    value={selectedTheme}
                    onChange={(event) => setCategoryTheme(category.id, event.target.value)}
                  >
                    {categoryThemeOptions.map((option) => (
                      <option value={option} key={option}>
                        {themeLabels[option]}
                      </option>
                    ))}
                  </select>
                </label>
                <span
                  className={`category-theme-swatch swatch-${selectedTheme}`}
                  aria-hidden="true"
                />
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
