import { uploadImageToCloudinary } from "../../lib/cloudinary.js";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  categoryThemeOptions,
  useAppearance,
} from "../../store/AppearanceContext.jsx";
import { compressImageFile } from "../../utils/security.js";

const THEME_LABELS = {
  obsidian: "Obsidian",
  burgundy: "Burgundy",
  sand: "Sand",
  olive: "Olive",
};

export default function AdminCategoriesPage() {
  const {
    allCategories,
    allProducts,
    categoryThemes,
    setCategoryTheme,
    addCategory,
    deleteCategory,
    storageError,
  } = useAppearance();

  const [expandedCatId, setExpandedCatId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [newCat, setNewCat] = useState({
    name: "",
    descriptor: "",
    shopDescription: "",
    presentationTheme: "burgundy",
    image: "",
  });
  const coverInputRef = useRef(null);

    async function handleCoverUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const cdnUrl = await uploadImageToCloudinary(file, "sk-store/categories");
      setNewCat((prev) => ({ ...prev, image: cdnUrl }));
    } catch (err) {
      setStatusMsg(err.message || "Could not upload cover photo.");
    } finally {
      event.target.value = "";
    }
  }


  function handleCreateCategory(event) {
    event.preventDefault();
    if (!newCat.name.trim()) return;
    const created = addCategory(newCat);
    setStatusMsg(`Collection "${created.name}" created.`);
    setNewCat({
      name: "",
      descriptor: "",
      shopDescription: "",
      presentationTheme: "burgundy",
      image: "",
    });
    setShowCreateForm(false);
  }

  return (
    <div className="admin-view">
      <header className="admin-view-header">
        <div>
          <p className="eyebrow">Collections &amp; Inventory</p>
          <h1>
            Store <em>Collections.</em>
          </h1>
          <p className="admin-view-subtitle">
            Create custom collections, inspect every item inside each category, and set visual page moods.
          </p>
        </div>

        <div className="admin-header-actions">
          {(storageError || statusMsg) && (
            <span className="admin-toast-badge" role="status">
              {storageError || statusMsg}
            </span>
          )}
          <button
            type="button"
            className="button button-dark"
            onClick={() => setShowCreateForm((v) => !v)}
          >
            {showCreateForm ? "Close Form" : "+ Create New Collection"}
          </button>
        </div>
      </header>

      {showCreateForm && (
        <form className="admin-card admin-form-card" onSubmit={handleCreateCategory}>
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">New Category</p>
              <h2>Add Custom Collection</h2>
            </div>
          </div>

          <div className="admin-form-grid-3">
            <label>
              Collection Name *
              <input
                type="text"
                required
                maxLength={44}
                value={newCat.name}
                onChange={(e) => setNewCat((c) => ({ ...c, name: e.target.value }))}
                placeholder="e.g. Eid Luxury Boxes"
              />
            </label>

            <label>
              Short Descriptor
              <input
                type="text"
                maxLength={80}
                value={newCat.descriptor}
                onChange={(e) => setNewCat((c) => ({ ...c, descriptor: e.target.value }))}
                placeholder="e.g. Wrapped for memorable moments"
              />
            </label>

            <label>
              Page Visual Mood
              <select
                value={newCat.presentationTheme}
                onChange={(e) =>
                  setNewCat((c) => ({ ...c, presentationTheme: e.target.value }))
                }
              >
                {categoryThemeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {THEME_LABELS[opt]}
                  </option>
                ))}
              </select>
            </label>

            <label className="admin-span-2">
              Collection Description
              <input
                type="text"
                maxLength={180}
                value={newCat.shopDescription}
                onChange={(e) =>
                  setNewCat((c) => ({ ...c, shopDescription: e.target.value }))
                }
                placeholder="Describe what customers will find inside this collection..."
              />
            </label>

            <label>
              Cover Photo
              <div className="admin-row-actions">
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleCoverUpload}
                />
                <button
                  type="button"
                  className="admin-btn-sm"
                  onClick={() => coverInputRef.current?.click()}
                >
                  {newCat.image ? "Change Cover" : "Upload Cover"}
                </button>
                {newCat.image && <span className="admin-muted">Photo ready</span>}
              </div>
            </label>
          </div>

          <div className="admin-drawer-actions">
            <button type="submit" className="button button-dark">
              Save Collection
            </button>
          </div>
        </form>
      )}

      <div className="admin-cat-grid">
        {allCategories.map((cat) => {
          const activeMood = categoryThemes[cat.id] ?? cat.presentationTheme;
          const catProducts = allProducts.filter((p) => p.categoryId === cat.id);
          const isExpanded = expandedCatId === cat.id;

          return (
            <article className="admin-cat-card" key={cat.id}>
              <div className="admin-cat-cover">
                <img src={cat.image} alt="" loading="lazy" />
                <span className="admin-cat-count">{catProducts.length} product(s)</span>
              </div>

              <div className="admin-cat-body">
                <div className="admin-cat-title-row">
                  <h3>{cat.name}</h3>
                  <span className={`category-theme-swatch swatch-${activeMood}`} />
                </div>
                <p>{cat.shopDescription}</p>

                <div className="admin-cat-controls">
                  <select
                    value={activeMood}
                    onChange={(e) => setCategoryTheme(cat.id, e.target.value)}
                    aria-label={`Theme for ${cat.name}`}
                  >
                    {categoryThemeOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {THEME_LABELS[opt]}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="admin-btn-sm"
                    onClick={() => setExpandedCatId(isExpanded ? null : cat.id)}
                  >
                    {isExpanded ? "Hide Items" : `View Items (${catProducts.length})`}
                  </button>
                </div>

                {/* Expandable list showing everything inside this collection */}
                {isExpanded && (
                  <div className="admin-cat-items-drawer">
                    {catProducts.length > 0 ? (
                      <ul className="admin-cat-mini-list">
                        {catProducts.map((item) => (
                          <li key={item.id}>
                            <img src={item.image} alt="" />
                            <div>
                              <strong>{item.name}</strong>
                              <small>
                                Rs. {(item.salePrice ?? item.price).toLocaleString()} {"\u00B7"}{" "}
                                {item.stockStatus === "out-of-stock" ? "Out of stock" : "In stock"}
                              </small>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="admin-muted" style={{ margin: "6px 0" }}>
                        Is collection mein abhi koi product nahi hai.
                      </p>
                    )}

                    <div className="admin-cat-drawer-foot">
                      <Link
                        to={`/admin/products?category=${cat.id}&new=1`}
                        className="admin-btn-sm"
                      >
                        + Add Product Here
                      </Link>
                      <Link to={`/shop/${cat.slug}`} className="admin-btn-ghost">
                        Storefront {"\u2197"}
                      </Link>
                      {cat.isCustom && (
                        <button
                          type="button"
                          className="admin-btn-danger"
                          onClick={() => deleteCategory(cat.id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
