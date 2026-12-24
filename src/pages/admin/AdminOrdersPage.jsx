import { useEffect, useMemo, useState } from "react";
import Icon from "../../components/Icon.jsx";
import {
  deleteRemoteOrder,
  fetchRemoteOrders,
  updateRemoteOrderStatus,
  upsertRemoteOrder,
} from "../../lib/supabase.js";
import { useAppearance } from "../../store/AppearanceContext.jsx";
import {
  downloadAllOrdersPdf,
  downloadSingleOrderPdf,
  formatInvoiceDate,
} from "../../utils/pdfExport.js";

const ORDERS_STORAGE_KEY = "sk_admin_orders";
const STATUS_OPTIONS = ["Pending", "Confirmed", "Dispatched", "Delivered", "Cancelled"];

function getNowDateTimeLabel() {
  return new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const SEED_ORDERS = [
  {
    id: "SK-1042",
    channel: "Direct",
    customerName: "Ayesha Tariq",
    phone: "923001234567",
    city: "Lahore",
    address: "House 14-B, Block K, Gulberg III",
    note: "Call on arrival",
    itemsSummary: "Oud Noir (100 ml) x 1",
    subtotal: 10100,
    deliveryFee: 0,
    total: 10100,
    status: "Confirmed",
    createdAt: getNowDateTimeLabel(),
  },
  {
    id: "SK-1041",
    channel: "WhatsApp",
    customerName: "Hamza Sheikh",
    phone: "923217654321",
    city: "Islamabad",
    address: "Street 9, F-7/2",
    note: "",
    itemsSummary: "Amber Oud (50ml) x 2",
    subtotal: 11400,
    deliveryFee: 0,
    total: 11400,
    status: "Pending",
    createdAt: getNowDateTimeLabel(),
  },
];

export default function AdminOrdersPage() {
  const { allProducts, storeConfig } = useAppearance();
  const [orders, setOrders] = useState(() => {
    try {
      const saved = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      if (!saved) return SEED_ORDERS;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.map((o) => ({ ...o, createdAt: formatInvoiceDate(o.createdAt) }))
        : SEED_ORDERS;
    } catch {
      return SEED_ORDERS;
    }
  });

  const [channelFilter, setChannelFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newOrder, setNewOrder] = useState({
    channel: "Direct",
    customerName: "",
    phone: "",
    city: "",
    address: "",
    productId: allProducts[0]?.id ?? "",
    qty: 1,
  });

  // Pull live orders from Supabase on mount
  useEffect(() => {
    let active = true;
    fetchRemoteOrders().then((remote) => {
      if (!active || !remote || !remote.length) return;
      setOrders(
        remote.map((o) => ({
          ...o,
          createdAt: formatInvoiceDate(o.createdAt),
        })),
      );
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  const visibleOrders = useMemo(() => {
    return orders.filter((o) => {
      const chOk = channelFilter === "All" || (o.channel ?? "WhatsApp") === channelFilter;
      const stOk = statusFilter === "All" || o.status === statusFilter;
      return chOk && stOk;
    });
  }, [orders, channelFilter, statusFilter]);

  function updateStatus(orderId, nextStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );
    setSelectedOrder((prev) => (prev?.id === orderId ? { ...prev, status: nextStatus } : prev));
    updateRemoteOrderStatus(orderId, nextStatus);
  }

  function removeOrder(orderId) {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (selectedOrder?.id === orderId) setSelectedOrder(null);
    deleteRemoteOrder(orderId);
  }

  function handleCreateOrder(event) {
    event.preventDefault();
    const product = allProducts.find((p) => p.id === newOrder.productId) ?? allProducts[0];
    const unitPrice = product?.salePrice ?? product?.price ?? 5000;
    const qty = Math.max(1, Number(newOrder.qty) || 1);
    const subtotal = unitPrice * qty;
    const deliveryFee =
      subtotal >= (storeConfig?.freeDeliveryMin ?? 10000)
        ? 0
        : storeConfig?.standardDeliveryFee ?? 250;

    const created = {
      id: `SK-${Math.floor(1043 + Math.random() * 8900)}`,
      channel: newOrder.channel,
      customerName: newOrder.customerName.trim(),
      phone: newOrder.phone.replace(/[^0-9]/g, ""),
      city: newOrder.city.trim(),
      address: newOrder.address.trim() || "Address confirmed on call",
      note: "",
      itemsSummary: `${product?.name ?? "Signature Piece"} x ${qty}`,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      status: "Pending",
      createdAt: getNowDateTimeLabel(),
    };

    setOrders((prev) => [created, ...prev]);
    upsertRemoteOrder(created);
    setNewOrder({
      channel: "Direct",
      customerName: "",
      phone: "",
      city: "",
      address: "",
      productId: allProducts[0]?.id ?? "",
      qty: 1,
    });
    setShowNewForm(false);
  }

  function buildWhatsAppUrl(order) {
    const cleanPhone = order.phone.startsWith("0")
      ? `92${order.phone.slice(1)}`
      : order.phone;
    const msg = encodeURIComponent(
      `Assalam-o-Alaikum ${order.customerName}! Your ${storeConfig?.storeName || "Sakhiz"} order (${order.id}) for ${order.itemsSummary} (Total: Rs. ${order.total.toLocaleString()}) is currently *${order.status}*. Thank you for choosing us!`,
    );
    return `https://wa.me/${cleanPhone}?text=${msg}`;
  }

  return (
    <div className="admin-view">
      <header className="admin-view-header">
        <div>
          <p className="eyebrow">Fulfillment &amp; PDF Invoices</p>
          <h1>
            Customer <em>Orders.</em>
          </h1>
          <p className="admin-view-subtitle">
            Manage <strong>Direct</strong> &amp; <strong>WhatsApp</strong> orders, update status,
            and download luxury PDF invoices.
          </p>
        </div>

        <div className="admin-header-actions">
          <button
            type="button"
            className="button button-outline"
            disabled={!visibleOrders.length}
            onClick={() => downloadAllOrdersPdf(visibleOrders, storeConfig?.storeName)}
          >
            Download All Orders PDF ({visibleOrders.length})
          </button>

          <button
            type="button"
            className="button button-dark"
            onClick={() => setShowNewForm((v) => !v)}
          >
            {showNewForm ? "Close Form" : "+ Log Manual Order"}
          </button>
        </div>
      </header>

      {showNewForm && (
        <form className="admin-card admin-form-card" onSubmit={handleCreateOrder}>
          <div className="admin-card-head">
            <div>
              <p className="eyebrow">Manual Entry</p>
              <h2>Record Direct or WhatsApp Order</h2>
            </div>
          </div>
          <div className="admin-form-grid-3">
            <label>
              Order Channel
              <select
                value={newOrder.channel}
                onChange={(e) => setNewOrder((d) => ({ ...d, channel: e.target.value }))}
              >
                <option value="Direct">Direct Order (COD)</option>
                <option value="WhatsApp">WhatsApp Order</option>
              </select>
            </label>
            <label>
              Customer Name
              <input
                type="text"
                required
                value={newOrder.customerName}
                onChange={(e) => setNewOrder((d) => ({ ...d, customerName: e.target.value }))}
                placeholder="e.g. Bilal Ahmed"
              />
            </label>
            <label>
              WhatsApp / Phone
              <input
                type="tel"
                required
                value={newOrder.phone}
                onChange={(e) => setNewOrder((d) => ({ ...d, phone: e.target.value }))}
                placeholder="03001234567"
              />
            </label>
            <label>
              City
              <input
                type="text"
                required
                value={newOrder.city}
                onChange={(e) => setNewOrder((d) => ({ ...d, city: e.target.value }))}
                placeholder="Lahore / Karachi"
              />
            </label>
            <label>
              Product
              <select
                value={newOrder.productId}
                onChange={(e) => setNewOrder((d) => ({ ...d, productId: e.target.value }))}
              >
                {allProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Rs. {(p.salePrice ?? p.price).toLocaleString()})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input
                type="number"
                min="1"
                max="20"
                value={newOrder.qty}
                onChange={(e) => setNewOrder((d) => ({ ...d, qty: e.target.value }))}
              />
            </label>
            <label className="admin-span-2">
              Delivery Address
              <input
                type="text"
                required
                value={newOrder.address}
                onChange={(e) => setNewOrder((d) => ({ ...d, address: e.target.value }))}
                placeholder="House, street, area"
              />
            </label>
          </div>
          <div className="admin-drawer-actions">
            <button type="submit" className="button button-dark">
              Save Order
            </button>
          </div>
        </form>
      )}

      {/* Channel & Status Filter Tabs */}
      <div className="admin-filter-bar">
        <div className="admin-pill-tabs">
          {["All", "Direct", "WhatsApp"].map((ch) => (
            <button
              key={ch}
              type="button"
              className={channelFilter === ch ? "admin-pill is-active" : "admin-pill"}
              onClick={() => setChannelFilter(ch)}
            >
              {ch === "All" ? "All Channels" : `${ch} Orders`}
            </button>
          ))}
        </div>

        <div className="admin-pill-tabs">
          {["All", ...STATUS_OPTIONS].map((status) => (
            <button
              key={status}
              type="button"
              className={statusFilter === status ? "admin-pill is-active" : "admin-pill"}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <section className="admin-card admin-table-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order &amp; Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Invoice &amp; Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => {
                const isDirect = (order.channel ?? "WhatsApp") === "Direct";
                return (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.id}</strong>{" "}
                      <span className={`admin-status-pill ${isDirect ? "is-gold" : "is-green"}`}>
                        {isDirect ? "Direct" : "WhatsApp"}
                      </span>
                      <br />
                      <small className="admin-muted">{formatInvoiceDate(order.createdAt)}</small>
                    </td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <br />
                      <small className="admin-muted">
                        {order.city} {"\u00B7"} {order.phone}
                      </small>
                    </td>
                    <td>{order.itemsSummary}</td>
                    <td>
                      <strong>Rs. {order.total.toLocaleString()}</strong>
                    </td>
                    <td>
                      <select
                        className="admin-status-select"
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          className="admin-btn-sm"
                          onClick={() => downloadSingleOrderPdf(order, storeConfig?.storeName)}
                        >
                          PDF {"\u2193"}
                        </button>
                        <a
                          href={buildWhatsAppUrl(order)}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-btn-sm"
                        >
                          WA {"\u2197"}
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {!visibleOrders.length && (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "36px 16px" }}>
                    No orders found in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ULTRA-LUXURY EDITORIAL INVOICE PREVIEW MODAL */}
      {selectedOrder && (
        <div
          className="admin-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedOrder(null);
          }}
        >
          <section className="admin-modal-box pro-invoice-modal" role="dialog" aria-modal="true">
            {/* Dark Obsidian & Champagne Gold Top Header */}
            <div className="pro-invoice-banner">
              <div>
                <span className="pro-invoice-kicker">
                  {storeConfig?.storeName || "SAKHIZ"} • OFFICIAL CUSTOMER INVOICE
                </span>
                <h2>
                  Order <em>#{selectedOrder.id}</em>
                </h2>
                <p className="pro-invoice-date">
                  Issued: <strong>{formatInvoiceDate(selectedOrder.createdAt)}</strong> ·{" "}
                  {selectedOrder.channel ?? "Direct"} Channel
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="pro-invoice-status-badge">{selectedOrder.status}</span>
                <button
                  type="button"
                  className="admin-modal-close"
                  style={{ color: "#f5ede2", borderColor: "rgba(212,173,134,0.4)" }}
                  aria-label="Close order details"
                  onClick={() => setSelectedOrder(null)}
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            </div>

            <div className="admin-modal-body">
              <div className="admin-invoice-summary-grid">
                <div>
                  <span className="admin-kpi-label">Customer Details</span>
                  <p style={{ margin: "6px 0 2px", fontWeight: 700, fontSize: 15 }}>
                    {selectedOrder.customerName}
                  </p>
                  <p className="admin-muted">Phone: {selectedOrder.phone}</p>
                  <p className="admin-muted">City: {selectedOrder.city}</p>
                </div>
                <div>
                  <span className="admin-kpi-label">Delivery Address</span>
                  <p style={{ margin: "6px 0 2px", fontWeight: 600 }}>{selectedOrder.address}</p>
                  <p className="admin-muted">Payment: Cash on Delivery</p>
                </div>
                <div>
                  <span className="admin-kpi-label">Update Fulfillment</span>
                  <select
                    className="admin-status-select"
                    style={{ marginTop: 8, width: "100%" }}
                    value={selectedOrder.status}
                    onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Clean Itemized & Totals Breakdown (Zero Overlap) */}
              <div className="pro-invoice-ledger">
                <div className="pro-invoice-ledger-head">
                  <span>Item Description</span>
                  <span>Amount</span>
                </div>
                <div className="pro-invoice-ledger-row">
                  <span>{selectedOrder.itemsSummary}</span>
                  <strong>
                    Rs. {(selectedOrder.subtotal ?? selectedOrder.total).toLocaleString()}
                  </strong>
                </div>

                <div className="pro-invoice-totals-box">
                  <div>
                    <span>Subtotal</span>
                    <strong>
                      Rs. {(selectedOrder.subtotal ?? selectedOrder.total).toLocaleString()}
                    </strong>
                  </div>
                  <div>
                    <span>Delivery &amp; Gift Wrapping</span>
                    <strong style={{ color: "#2d7a4f" }}>
                      {Number(selectedOrder.deliveryFee) === 0
                        ? "Complimentary"
                        : `Rs. ${Number(selectedOrder.deliveryFee).toLocaleString()}`}
                    </strong>
                  </div>
                  <div className="pro-invoice-grand-row">
                    <span>Total Payable</span>
                    <strong>Rs. {selectedOrder.total.toLocaleString()}</strong>
                  </div>
                </div>
              </div>

              {selectedOrder.note && (
                <p className="admin-muted" style={{ marginTop: 10 }}>
                  <strong>Customer Note:</strong> {selectedOrder.note}
                </p>
              )}

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-danger"
                  onClick={() => removeOrder(selectedOrder.id)}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() => downloadSingleOrderPdf(selectedOrder, storeConfig?.storeName)}
                >
                  Download PDF Invoice {"\u2193"}
                </button>
                <a
                  href={buildWhatsAppUrl(selectedOrder)}
                  target="_blank"
                  rel="noreferrer"
                  className="button button-dark"
                >
                  Send Update on WhatsApp {"\u2197"}
                </a>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
