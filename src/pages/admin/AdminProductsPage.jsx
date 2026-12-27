import { uploadImageToCloudinary } from "../../lib/cloudinary.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Icon from "../../components/Icon.jsx";
import { getPricing } from "../../data/catalog.js";
import {
  HOME_PLACEMENT_OPTIONS,
  PLACEHOLDER_PRODUCT_IMAGE,
  useAppearance,
  VARIANT_TYPE_OPTIONS,
} from "../../store/AppearanceContext.jsx";
import { compressImageFile, slugify } from "../../utils/security.js";

function bakeFramedImage(imageSrc, { zoom = 1, offsetX = 0, offsetY = 0, fitMode = "cover" }) {
  return new Promise((resolve) => {
    const isUnchanged =
      zoom === 1 && offsetX === 0 && offsetY === 0 && fitMode === "cover";
    if (!imageSrc || isUnchanged) {
      resolve(imageSrc);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const outW = 800;
        const outH = 920;
        const canvas = document.createElement("canvas");
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext("2d");

        // Luxury dark studio backdrop for contain mode or panned edges
        ctx.fillStyle = "#1c1719";
        ctx.fillRect(0, 0, outW, outH);

        const baseScale =
          fitMode === "contain"
            ? Math.min(outW / img.width, outH / img.height)
            : Math.max(outW / img.width, outH / img.height);

        const drawW = img.width * baseScale * zoom;
        const drawH = img.height * baseScale * zoom;

        const panX = (offsetX / 100) * outW;
        const panY = (offsetY / 100) * outH;
        const drawX = (outW - drawW) / 2 + panX;
        const drawY = (outH - drawH) / 2 + panY;

        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      } catch {
        // Fallback if external URL blocks canvas export
        resolve(imageSrc);
      }
    };
    img.onerror = () => resolve(imageSrc);
    img.src = imageSrc;
  });
}

function createBlankProduct(defaultCategoryId = "fragrance") {
  return {
    id: "",
    name: "",
    slug: "",
    sku: `SK-${Math.floor(100 + Math.random() * 900)}`,
    categoryId: defaultCategoryId,
    stockStatus: "in-stock",
    homePlacement: "Signature Hero Spotlight",
    customHomePlacement: "",
    subtitle: "",
    description: "",
    image: "",
    imgZoom: 1,
    imgOffsetX: 0,
    imgOffsetY: 0,
    imgFitMode: "cover",
    salesLabel: "New arrival",
    price: "6500",
    salePrice: "",
    highlightsText: "Saffron, Oud, Amber",
    detailsText: "Extrait de parfum\nUnisex\nLong-lasting signature",
    variantType: "Size / Volume",
    customVariantType: "",
    variants: [{ id: "50-ml", label: "50 ml", price: "6500", salePrice: "" }],
  };
}

function mapProductToForm(product) {
  const existingPlacement =
    product.homePlacement ??
    (product.featured === false ? "Standard Catalog Only" : "Signature Hero Spotlight");
  const isPresetPlacement = HOME_PLACEMENT_OPTIONS.includes(existingPlacement);

  const existingVarType = product.variantGroupName ?? "Size / Volume";
  const isPresetVarType = VARIANT_TYPE_OPTIONS.includes(existingVarType);

  return {
    id: product.id,
    name: product.name ?? "",
    slug: product.slug ?? "",
    sku: product.sku ?? "",
    categoryId: product.categoryId ?? "fragrance",
    stockStatus: product.stockStatus ?? "in-stock",
    homePlacement: isPresetPlacement ? existingPlacement : "__custom__",
    customHomePlacement: isPresetPlacement ? "" : existingPlacement,
    subtitle: product.subtitle ?? "",
    description: product.description ?? "",
    image: product.image === PLACEHOLDER_PRODUCT_IMAGE ? "" : product.image ?? "",
    imgZoom: 1,
    imgOffsetX: 0,
    imgOffsetY: 0,
    imgFitMode: "cover",
    salesLabel: product.salesLabel ?? "",
    price: String(product.price ?? ""),
    salePrice: product.salePrice ? String(product.salePrice) : "",
    highlightsText: (product.highlights ?? []).join(", "),
    detailsText: (product.details ?? []).join("\n"),
    variantType: isPresetVarType ? existingVarType : "__custom__",
    customVariantType: isPresetVarType ? "" : existingVarType,
    variants: (product.variants?.length
      ? product.variants
      : [{ id: "standard", label: "50 ml", price: product.price, salePrice: product.salePrice }]
    ).map((v) => ({
      id: v.id,
      label: v.label,
      price: String(v.price ?? product.price ?? ""),
      salePrice: v.salePrice ? String(v.salePrice) : "",
    })),
  };
}

export default function AdminProductsPage() {
  const {
    allCategories,
    allProducts,
    addCategory,
    addProduct,
    updateProductFull,
    deleteProduct,
    storageError,
  } = useAppearance();

  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCat, setSelectedCat] = useState("all");
  const [search, setSearch] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const [modalState, setModalState] = useState(null);
  const [modalError, setModalError] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Inline new category creator inside Product Modal
  const [showNewCatBox, setShowNewCatBox] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const fileInputRef = useRef(null);

  // Support deep link from Collections page: /admin/products?category=attar&new=1
  useEffect(() => {
    const preCat = searchParams.get("category");
    const openNew = searchParams.get("new");
    if (preCat) setSelectedCat(preCat);
    if (openNew === "1") {
      setModalError("");
      setModalState({
        mode: "create",
        form: createBlankProduct(preCat || allCategories[0]?.id || "fragrance"),
      });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, allCategories]);

  useEffect(() => {
    function handleEsc(e) {
      if (e.key === "Escape") {
        setModalState(null);
        setDeleteTarget(null);
      }
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return allProducts.filter((product) => {
      const catOk = selectedCat === "all" || product.categoryId === selectedCat;
      const searchOk =
        !term ||
        product.name.toLowerCase().includes(term) ||
        (product.sku ?? "").toLowerCase().includes(term) ||
        (product.salesLabel ?? "").toLowerCase().includes(term);
      return catOk && searchOk;
    });
  }, [allProducts, selectedCat, search]);

  function openAddModal() {
    setModalError("");
    setShowNewCatBox(false);
    const defaultCat =
      selectedCat !== "all" ? selectedCat : allCategories[0]?.id ?? "fragrance";
    setModalState({ mode: "create", form: createBlankProduct(defaultCat) });
  }

  function openEditModal(product) {
    setModalError("");
    setShowNewCatBox(false);
    setModalState({ mode: "edit", form: mapProductToForm(product) });
  }

  function updateFormField(field, value) {
    setModalState((prev) => {
      if (!prev) return null;
      const nextForm = { ...prev.form, [field]: value };
      if (field === "name" && prev.mode === "create") {
        nextForm.slug = slugify(value);
      }
      return { ...prev, form: nextForm };
    });
  }

  function handleCreateInlineCategory() {
    const cleanName = newCatName.trim();
    if (!cleanName) return;
    const createdCat = addCategory({
      name: cleanName,
      shopDescription: newCatDesc.trim() || `Curated ${cleanName} selection.`,
      image: modalState?.form.image || "/images/oud-noir.svg",
    });
    updateFormField("categoryId", createdCat.id);
    setNewCatName("");
    setNewCatDesc("");
    setShowNewCatBox(false);
  }

    async function handleImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    setModalError("");
    try {
      const cdnUrl = await uploadImageToCloudinary(file, "sk-store/products");
      setModalState((prev) =>
        prev
          ? {
              ...prev,
              form: {
                ...prev.form,
                image: cdnUrl,
                imgZoom: 1,
                imgOffsetX: 0,
                imgOffsetY: 0,
              },
            }
          : null,
      );
    } catch (err) {
      setModalError(err.message || "Could not upload image.");
    } finally {
      setUploadingImg(false);
      event.target.value = "";
    }
  }


  function updateVariantRow(index, field, value) {
    setModalState((prev) => {
      if (!prev) return null;
      const nextVariants = prev.form.variants.map((v, idx) =>
        idx === index ? { ...v, [field]: value } : v,
      );
      return { ...prev, form: { ...prev.form, variants: nextVariants } };
    });
  }

  function addVariantRow() {
    setModalState((prev) => {
      if (!prev) return null;
      const basePrice = prev.form.price || "6500";
      return {
        ...prev,
        form: {
          ...prev.form,
          variants: [
            ...prev.form.variants,
            {
              id: `option-${prev.form.variants.length + 1}`,
              label: "",
              price: basePrice,
              salePrice: "",
            },
          ],
        },
      };
    });
  }

  function removeVariantRow(index) {
    setModalState((prev) => {
      if (!prev || prev.form.variants.length <= 1) return prev;
      return {
        ...prev,
        form: {
          ...prev.form,
          variants: prev.form.variants.filter((_, idx) => idx !== index),
        },
      };
    });
  }

  async function handleSaveProduct(event) {
    event.preventDefault();
    if (!modalState) return;
    const { mode, form } = modalState;

    const regularPrice = Number(form.price);
    const salePrice = form.salePrice.trim() === "" ? null : Number(form.salePrice);

    if (!form.name.trim()) {
      setModalError("Product name is required.");
      return;
    }
    if (!Number.isFinite(regularPrice) || regularPrice <= 0) {
      setModalError("Regular price must be greater than zero.");
      return;
    }
    if (
      salePrice !== null &&
      (!Number.isFinite(salePrice) || salePrice <= 0 || salePrice >= regularPrice)
    ) {
      setModalError("Sale price must be lower than regular price.");
      return;
    }

    setSavingProduct(true);
    try {
      const finalImage = await bakeFramedImage(form.image, {
        zoom: form.imgZoom,
        offsetX: form.imgOffsetX,
        offsetY: form.imgOffsetY,
        fitMode: form.imgFitMode,
      });

      const resolvedPlacement =
        form.homePlacement === "__custom__"
          ? form.customHomePlacement.trim() || "Signature Hero Spotlight"
          : form.homePlacement;

      const resolvedVariantType =
        form.variantType === "__custom__"
          ? form.customVariantType.trim() || "Option"
          : form.variantType;

      const payload = {
        name: form.name,
        slug: form.slug || slugify(form.name),
        sku: form.sku,
        categoryId: form.categoryId,
        stockStatus: form.stockStatus,
        homePlacement: resolvedPlacement,
        featured: resolvedPlacement !== "Standard Catalog Only",
        subtitle: form.subtitle,
        description: form.description,
        image: finalImage,
        salesLabel: form.salesLabel,
        price: regularPrice,
        salePrice,
        variantGroupName: resolvedVariantType,
        highlights: form.highlightsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        details: form.detailsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        variants: form.variants.map((v, i) => ({
          id: slugify(v.label) || `v-${i + 1}`,
          label: v.label.trim() || `Option ${i + 1}`,
          price: Number(v.price) > 0 ? Number(v.price) : regularPrice,
          salePrice:
            v.salePrice.trim() !== "" && Number(v.salePrice) < (Number(v.price) || regularPrice)
              ? Number(v.salePrice)
              : null,
        })),
      };

      if (mode === "create") {
        const created = addProduct(payload);
        setStatusMsg(`Added "${created.name}" to storefront.`);
      } else {
        updateProductFull(form.id, payload);
        setStatusMsg(`Updated "${payload.name}" successfully.`);
      }
      setModalState(null);
    } finally {
      setSavingProduct(false);
    }
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.id);
    setStatusMsg(`Deleted "${deleteTarget.name}".`);
    setDeleteTarget(null);
  }

  const modalRegular = Number(modalState?.form.price) || 0;
  const modalSale = Number(modalState?.form.salePrice) || 0;
  const liveDiscountPct =
    modalRegular > 0 && modalSale > 0 && modalSale < modalRegular
      ? Math.round(((modalRegular - modalSale) / modalRegular) * 100)
      : 0;

  return (
    <div className="admin-view">
      <header className="admin-view-header">
        <div>
          <p className="eyebrow">Catalog &amp; Merchandising</p>
          <h1>
            Products <em>Studio.</em>
          </h1>
          <p className="admin-view-subtitle">
            Add new releases, frame photos, build custom variants, and assign collections across all{" "}
            {allProducts.length} store items.
          </p>
        </div>

        <div className="admin-header-actions">
          {(storageError || statusMsg) && (
            <span className="admin-toast-badge" role="status">
              {storageError || statusMsg}
            </span>
          )}
          <button type="button" className="button button-dark" onClick={openAddModal}>
            + Add New Product
          </button>
        </div>
      </header>

      <div className="admin-filter-bar">
        <div className="admin-pill-tabs">
          <button
            type="button"
            className={selectedCat === "all" ? "admin-pill is-active" : "admin-pill"}
            onClick={() => setSelectedCat("all")}
          >
            All ({allProducts.length})
          </button>
          {allCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={selectedCat === cat.id ? "admin-pill is-active" : "admin-pill"}
              onClick={() => setSelectedCat(cat.id)}
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="admin-search-input"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, SKU, or badge..."
        />
      </div>

      <section className="admin-card admin-table-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Home Placement &amp; Stock</th>
                <th>Price</th>
                <th>Discount</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => {
                const pricing = getPricing(product);
                const catObj = allCategories.find((c) => c.id === product.categoryId);
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={product.image} alt="" loading="lazy" />
                        <div>
                          <strong>{product.name}</strong>
                          <small>
                            {product.sku} {"\u00B7"} {product.variants?.length ?? 1}{" "}
                            {product.variantGroupName || "option"}(s)
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>{catObj?.shortName ?? product.categoryId}</td>
                    <td>
                      <div className="admin-badge-stack">
                        <span
                          className={`admin-status-pill ${
                            product.stockStatus === "out-of-stock" ? "is-red" : "is-green"
                          }`}
                        >
                          {product.stockStatus === "out-of-stock"
                            ? "Out of Stock"
                            : product.stockStatus === "low-stock"
                            ? "Low Stock"
                            : "In Stock"}
                        </span>
                        {product.homePlacement &&
                          product.homePlacement !== "Standard Catalog Only" && (
                            <span className="admin-status-pill is-gold">
                              {product.homePlacement}
                            </span>
                          )}
                      </div>
                    </td>
                    <td>
                      {product.salePrice ? (
                        <div className="admin-price-stack">
                          <strong>Rs. {product.salePrice.toLocaleString()}</strong>
                          <del>Rs. {product.price.toLocaleString()}</del>
                        </div>
                      ) : (
                        <strong>Rs. {product.price.toLocaleString()}</strong>
                      )}
                    </td>
                    <td>
                      {pricing.discountPercent > 0 ? (
                        <span className="admin-status-pill is-gold">
                          -{pricing.discountPercent}% OFF
                        </span>
                      ) : (
                        <span className="admin-muted">Standard</span>
                      )}
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => openEditModal(product)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          onClick={() => setDeleteTarget(product)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!filteredProducts.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "36px 16px" }}>
                    No products match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* =========================================================
          PRO ADD / EDIT PRODUCT MODAL (WITH IMAGE ADJUSTER + CUSTOMS)
         ========================================================= */}
      {modalState && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalState(null);
          }}
        >
          <section
            className="admin-modal-box"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="admin-modal-header">
              <div>
                <p className="eyebrow">
                  {modalState.mode === "create" ? "New Catalog Release" : "Product Studio Editor"}
                </p>
                <h2 id="product-modal-title">
                  {modalState.mode === "create" ? (
                    <>
                      Add New <em>Product.</em>
                    </>
                  ) : (
                    <>
                      Edit <em>{modalState.form.name || "Product"}.</em>
                    </>
                  )}
                </h2>
              </div>
              <button
                type="button"
                className="admin-modal-close"
                aria-label="Close modal"
                onClick={() => setModalState(null)}
              >
                <Icon name="close" size={16} />
              </button>
            </div>

            <form className="admin-modal-body" onSubmit={handleSaveProduct}>
              {/* 1. IMAGE UPLOAD + FRAMING / ZOOM / POSITION ADJUSTER */}
              <div className="admin-modal-image-panel">
                <div className="admin-modal-image-preview">
                  <img
                    src={modalState.form.image || PLACEHOLDER_PRODUCT_IMAGE}
                    alt="Product framing preview"
                    style={{
                      objectFit: modalState.form.imgFitMode,
                      transform: `translate(${modalState.form.imgOffsetX}%, ${modalState.form.imgOffsetY}%) scale(${modalState.form.imgZoom})`,
                    }}
                  />
                  {liveDiscountPct > 0 && (
                    <span className="admin-modal-discount-tag">-{liveDiscountPct}% OFF</span>
                  )}
                </div>

                <div className="admin-modal-image-controls">
                  <p className="admin-field-title">Product Photo &amp; View Framing</p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImageUpload}
                  />

                  <div className="admin-image-btn-row">
                    <button
                      type="button"
                      className="admin-btn-sm"
                      disabled={uploadingImg}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploadingImg
                        ? "Optimizing..."
                        : modalState.form.image
                        ? "Change Photo"
                        : "Upload Photo"}
                    </button>

                    {modalState.form.image && (
                      <>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => {
                            updateFormField("imgZoom", 1);
                            updateFormField("imgOffsetX", 0);
                            updateFormField("imgOffsetY", 0);
                            updateFormField("imgFitMode", "cover");
                          }}
                        >
                          Reset Framing
                        </button>
                        <button
                          type="button"
                          className="admin-btn-danger"
                          onClick={() => updateFormField("image", "")}
                        >
                          Remove Image
                        </button>
                      </>
                    )}
                  </div>

                  {/* Interactive View Control Sliders */}
                  {modalState.form.image && (
                    <div className="admin-frame-controls">
                      <label>
                        <span>Zoom: {Math.round(modalState.form.imgZoom * 100)}%</span>
                        <input
                          type="range"
                          min="0.7"
                          max="2.2"
                          step="0.05"
                          value={modalState.form.imgZoom}
                          onChange={(e) => updateFormField("imgZoom", Number(e.target.value))}
                        />
                      </label>

                      <label>
                        <span>Horizontal (X): {modalState.form.imgOffsetX}%</span>
                        <input
                          type="range"
                          min="-45"
                          max="45"
                          step="1"
                          value={modalState.form.imgOffsetX}
                          onChange={(e) => updateFormField("imgOffsetX", Number(e.target.value))}
                        />
                      </label>

                      <label>
                        <span>Vertical (Y): {modalState.form.imgOffsetY}%</span>
                        <input
                          type="range"
                          min="-45"
                          max="45"
                          step="1"
                          value={modalState.form.imgOffsetY}
                          onChange={(e) => updateFormField("imgOffsetY", Number(e.target.value))}
                        />
                      </label>

                      <label>
                        <span>Fit Mode</span>
                        <select
                          value={modalState.form.imgFitMode}
                          onChange={(e) => updateFormField("imgFitMode", e.target.value)}
                        >
                          <option value="cover">Fill Frame (Cover)</option>
                          <option value="contain">Fit Full Bottle (Contain)</option>
                        </select>
                      </label>
                    </div>
                  )}

                  <label className="admin-url-field">
                    <span>Or Image URL / Path</span>
                    <input
                      type="text"
                      value={
                        modalState.form.image.startsWith("data:") ? "" : modalState.form.image
                      }
                      onChange={(e) => updateFormField("image", e.target.value)}
                      placeholder="/images/oud-noir.svg or https://..."
                    />
                  </label>
                </div>
              </div>

              {/* 2. IDENTITY, INLINE NEW CATEGORY & CUSTOM HOME SHOWCASE */}
              <div className="admin-modal-section">
                <h3 className="admin-modal-sec-title">1. Category &amp; Home Showcase</h3>
                <div className="admin-form-grid-3">
                  <label>
                    Product Name *
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={modalState.form.name}
                      onChange={(e) => updateFormField("name", e.target.value)}
                      placeholder="e.g. Velvet Oud Intense"
                    />
                  </label>

                  <label>
                    <span className="admin-label-between">
                      <span>Category *</span>
                      <button
                        type="button"
                        className="admin-inline-link-btn"
                        onClick={() => setShowNewCatBox((v) => !v)}
                      >
                        {showNewCatBox ? "Cancel" : "+ New Category"}
                      </button>
                    </span>
                    <select
                      value={modalState.form.categoryId}
                      onChange={(e) => updateFormField("categoryId", e.target.value)}
                    >
                      {allCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    SKU Code
                    <input
                      type="text"
                      maxLength={24}
                      value={modalState.form.sku}
                      onChange={(e) => updateFormField("sku", e.target.value)}
                      placeholder="FRG-009"
                    />
                  </label>
                </div>

                {/* Inline Create New Category Box */}
                {showNewCatBox && (
                  <div className="admin-inline-cat-creator">
                    <p className="admin-field-title">Create New Category Instantly</p>
                    <div className="admin-form-grid-3">
                      <input
                        type="text"
                        placeholder="Category Name (e.g. Eid Gift Sets)"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                      />
                      <input
                        type="text"
                        placeholder="Short Tagline (Optional)"
                        value={newCatDesc}
                        onChange={(e) => setNewCatDesc(e.target.value)}
                      />
                      <button
                        type="button"
                        className="button button-dark"
                        onClick={handleCreateInlineCategory}
                      >
                        Create &amp; Select
                      </button>
                    </div>
                  </div>
                )}

                <div className="admin-form-grid-3" style={{ marginTop: 14 }}>
                  <label>
                    Home Showcase Placement (10 Ideas + Custom)
                    <select
                      value={modalState.form.homePlacement}
                      onChange={(e) => updateFormField("homePlacement", e.target.value)}
                    >
                      {HOME_PLACEMENT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      <option value="__custom__">+ Custom Placement Label...</option>
                    </select>
                  </label>

                  {modalState.form.homePlacement === "__custom__" && (
                    <label>
                      Custom Home Section Label
                      <input
                        type="text"
                        maxLength={50}
                        required
                        value={modalState.form.customHomePlacement}
                        onChange={(e) =>
                          updateFormField("customHomePlacement", e.target.value)
                        }
                        placeholder="e.g. Founder's Private Vault"
                      />
                    </label>
                  )}

                  <label>
                    Stock Availability
                    <select
                      value={modalState.form.stockStatus}
                      onChange={(e) => updateFormField("stockStatus", e.target.value)}
                    >
                      <option value="in-stock">In Stock</option>
                      <option value="low-stock">Low Stock</option>
                      <option value="out-of-stock">Out of Stock</option>
                    </select>
                  </label>

                  <label>
                    URL Slug
                    <input
                      type="text"
                      maxLength={64}
                      value={modalState.form.slug}
                      onChange={(e) => updateFormField("slug", slugify(e.target.value))}
                      placeholder="velvet-oud-intense"
                    />
                  </label>
                </div>
              </div>

              {/* 3. PRICING & OFFER BADGE */}
              <div className="admin-modal-section">
                <h3 className="admin-modal-sec-title">2. Pricing &amp; Offer Badge</h3>
                <div className="admin-form-grid-3">
                  <label>
                    Regular Price (Rs.) *
                    <input
                      type="number"
                      min="1"
                      required
                      value={modalState.form.price}
                      onChange={(e) => updateFormField("price", e.target.value)}
                    />
                  </label>

                  <label>
                    Sale Price (Rs. — Optional)
                    <input
                      type="number"
                      min="1"
                      value={modalState.form.salePrice}
                      onChange={(e) => updateFormField("salePrice", e.target.value)}
                      placeholder="Leave blank for no discount"
                    />
                  </label>

                  <label>
                    Offer Badge Label
                    <input
                      type="text"
                      maxLength={32}
                      value={modalState.form.salesLabel}
                      onChange={(e) => updateFormField("salesLabel", e.target.value)}
                      placeholder="e.g. Bestseller / Eid Edit"
                    />
                  </label>
                </div>
              </div>

              {/* 4. CUSTOM VARIANTS (SIZE / COLOR / TYPE / CUSTOM) */}
              <div className="admin-modal-section">
                <div className="admin-modal-sec-head">
                  <h3 className="admin-modal-sec-title">
                    3. Custom Variants (Size, Color, Type, etc.)
                  </h3>
                  <button type="button" className="admin-btn-sm" onClick={addVariantRow}>
                    + Add Option
                  </button>
                </div>

                <div className="admin-form-grid-2" style={{ marginBottom: 12 }}>
                  <label>
                    Variant Attribute Type
                    <select
                      value={modalState.form.variantType}
                      onChange={(e) => updateFormField("variantType", e.target.value)}
                    >
                      {VARIANT_TYPE_OPTIONS.map((vt) => (
                        <option key={vt} value={vt}>
                          {vt}
                        </option>
                      ))}
                      <option value="__custom__">+ Custom Variant Type...</option>
                    </select>
                  </label>

                  {modalState.form.variantType === "__custom__" && (
                    <label>
                      Custom Attribute Name
                      <input
                        type="text"
                        maxLength={40}
                        required
                        value={modalState.form.customVariantType}
                        onChange={(e) => updateFormField("customVariantType", e.target.value)}
                        placeholder="e.g. Dial Color / Strap / Shoe Size"
                      />
                    </label>
                  )}
                </div>

                <div className="admin-variant-list">
                  {modalState.form.variants.map((variant, idx) => (
                    <div className="admin-variant-row" key={idx}>
                      <input
                        type="text"
                        placeholder="Option (e.g. 50 ml / Matte Black / EDP)"
                        value={variant.label}
                        onChange={(e) => updateVariantRow(idx, "label", e.target.value)}
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Price (Rs.)"
                        value={variant.price}
                        onChange={(e) => updateVariantRow(idx, "price", e.target.value)}
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Sale Price (Optional)"
                        value={variant.salePrice}
                        onChange={(e) => updateVariantRow(idx, "salePrice", e.target.value)}
                      />
                      {modalState.form.variants.length > 1 && (
                        <button
                          type="button"
                          className="admin-btn-danger"
                          onClick={() => removeVariantRow(idx)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. STORYTELLING & DESCRIPTION */}
              <div className="admin-modal-section">
                <h3 className="admin-modal-sec-title">4. Storytelling &amp; Specifications</h3>
                <div className="admin-form-grid-2">
                  <label className="admin-span-2">
                    Short Tagline / Subtitle
                    <input
                      type="text"
                      maxLength={140}
                      value={modalState.form.subtitle}
                      onChange={(e) => updateFormField("subtitle", e.target.value)}
                      placeholder="e.g. Warm woods and golden saffron, worn close."
                    />
                  </label>

                  <label className="admin-span-2">
                    Full Product Description
                    <textarea
                      rows="3"
                      maxLength={1200}
                      value={modalState.form.description}
                      onChange={(e) => updateFormField("description", e.target.value)}
                      placeholder="Describe the scent profile, material, longevity, and mood..."
                    />
                  </label>

                  <label>
                    Key Notes / Highlights (Comma separated)
                    <input
                      type="text"
                      value={modalState.form.highlightsText}
                      onChange={(e) => updateFormField("highlightsText", e.target.value)}
                      placeholder="Saffron, Oud, Amber"
                    />
                  </label>

                  <label>
                    Details &amp; Specs (One per line)
                    <textarea
                      rows="3"
                      value={modalState.form.detailsText}
                      onChange={(e) => updateFormField("detailsText", e.target.value)}
                      placeholder={"Extrait de parfum\nUnisex\n12+ hours longevity"}
                    />
                  </label>
                </div>
              </div>

              {modalError && (
                <p className="admin-lock-error" role="alert">
                  {modalError}
                </p>
              )}

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => setModalState(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="button button-dark" disabled={savingProduct}>
                  {savingProduct
                    ? "Saving..."
                    : modalState.mode === "create"
                    ? "Publish Product"
                    : "Save Product Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null);
          }}
        >
          <section className="admin-confirm-box" role="dialog" aria-modal="true">
            <p className="eyebrow">Confirm Removal</p>
            <h3>
              Delete <em>{deleteTarget.name}?</em>
            </h3>
            <p className="admin-muted">
              This will immediately remove the product from your storefront and catalog.
            </p>
            <div className="admin-modal-footer">
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button type="button" className="button button-dark" onClick={confirmDelete}>
                Yes, Delete Product
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
