import { useMemo } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon.jsx";
import { categories, products } from "../../data/catalog.js";
import { useAppearance } from "../../store/AppearanceContext.jsx";

export default function AdminDashboardPage() {
  const { offerSettings, productOverrides, getProduct, theme, palette } = useAppearance();

  const stats = useMemo(() => {
    const resolvedProducts = products.map((p) => getProduct(p));
    const discountedCount = resolvedProducts.filter((p) => p.salePrice && p.salePrice < p.price).length;
    const avgPrice = Math.round(
      resolvedProducts.reduce((sum, p) => sum + (p.salePrice ?? p.price), 0) / resolvedProducts.length,
    );

    let savedOrders = [];
    try {
      const raw = window.localStorage.getItem("sk_admin_orders");
      if (raw) savedOrders = JSON.parse(raw);
    } catch {
      savedOrders = [];
    }

    const totalRevenue = savedOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    return {
      totalProducts: resolvedProducts.length,
      totalCategories: categories.length,
      discountedCount,
      avgPrice,
      ordersCount: savedOrders.length,
      totalRevenue,
      recentOrders: savedOrders.slice(0, 4),
    };
  }, [getProduct]);

  return (
    <div className="admin-view">
      <header className="admin-view-header">
        <div>
          <p className="eyebrow">Command Center</p>
          <h1>Store <em>Overview.</em></h1>
          <p className="admin-view-subtitle">
            Manage products, live offers, WhatsApp orders, and storefront aesthetics from one unified console.
          </p>
        </div>
        <div className="admin-header-actions">
          <Link to="/admin/products" className="button button-dark">
            Manage Products <Icon name="arrow" size={15} />
          </Link>
        </div>
      </header>

      <section className="admin-kpi-grid" aria-label="Store metrics">
        <article className="admin-kpi-card">
          <span className="admin-kpi-label">Catalog Size</span>
          <strong className="admin-kpi-value">{stats.totalProducts}</strong>
          <small>{stats.totalCategories} active collections</small>
        </article>

        <article className="admin-kpi-card">
          <span className="admin-kpi-label">Active Promotions</span>
          <strong className="admin-kpi-value">{stats.discountedCount}</strong>
          <small>
            Side pop-up: {offerSettings.isActive ? "Active" : "Off"}
          </small>
        </article>

        <article className="admin-kpi-card">
          <span className="admin-kpi-label">Logged Orders</span>
          <strong className="admin-kpi-value">{stats.ordersCount}</strong>
          <small>Rs. {stats.totalRevenue.toLocaleString()} total value</small>
        </article>

        <article className="admin-kpi-card">
          <span className="admin-kpi-label">Active Aesthetic</span>
          <strong className="admin-kpi-value" style={{ textTransform: "capitalize" }}>
            {theme}
          </strong>
          <small>Palette: {palette} {"\u00B7"} Avg Rs. {stats.avgPrice.toLocaleString()}</small>
        </article>
      </section>

      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">Quick Actions</p>
              <h2>Studio Shortcuts</h2>
            </div>
          </div>

          <div className="admin-shortcut-grid">
            <Link to="/admin/promotions" className="admin-shortcut-tile">
              <strong>Edit Sparkle Offer Card</strong>
              <span>Change featured product, headline, or toggle visibility</span>
            </Link>
            <Link to="/admin/products" className="admin-shortcut-tile">
              <strong>Update Prices & Discounts</strong>
              <span>{Object.keys(productOverrides).length} custom price overrides active</span>
            </Link>
            <Link to="/admin/orders" className="admin-shortcut-tile">
              <strong>WhatsApp Orders Queue</strong>
              <span>Log orders & send 1-click dispatch confirmations</span>
            </Link>
            <Link to="/admin/appearance" className="admin-shortcut-tile">
              <strong>Customize Brand Mood</strong>
              <span>Switch themes, palettes, announcement & logo</span>
            </Link>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">System Status</p>
              <h2>Storefront Architecture</h2>
            </div>
            <Link to="/admin/settings" className="text-link">
              Configure <Icon name="arrow" size={14} />
            </Link>
          </div>

          <ul className="admin-checklist">
            <li className="is-done">
              <span>Luxury Storefront & Responsive Mobile Layout</span>
              <strong>Ready</strong>
            </li>
            <li className="is-done">
              <span>Sparkle Side Offer & Product Linking</span>
              <strong>Active</strong>
            </li>
            <li className="is-done">
              <span>A-to-Z Admin Console & Sidebar</span>
              <strong>Active</strong>
            </li>
            <li>
              <span>Cloud Database & Admin Login Auth</span>
              <strong>Next Step</strong>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
