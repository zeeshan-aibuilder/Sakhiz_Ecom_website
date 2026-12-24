import { useState } from "react";
import { useAppearance } from "../store/AppearanceContext.jsx";
import { upsertRemoteOrder } from "../lib/supabase.js";
import { useStore } from "../store/StoreContext.jsx";
import { sanitizeText } from "../utils/security.js";
import Icon from "./Icon.jsx";

const ORDERS_STORAGE_KEY = "sk_admin_orders";

async function persistOrderRecord(record) {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(existing) ? [record, ...existing] : [record];
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  const remoteResult = await upsertRemoteOrder(record);
  return Boolean(remoteResult);
}

export default function CheckoutDialog() {
  const { cart, subtotal, checkoutOpen, closeCheckout, clearCart, formatPrice } = useStore();
  const { storeConfig } = useAppearance();
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);
  const [whatsappNote, setWhatsappNote] = useState("");
  const [syncWarning, setSyncWarning] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!checkoutOpen) return null;

  const freeMin = Number(storeConfig?.freeDeliveryMin ?? 10000);
  const baseFee = Number(storeConfig?.standardDeliveryFee ?? 250);
  const deliveryFee = subtotal >= freeMin || subtotal === 0 ? 0 : baseFee;
  const grandTotal = subtotal + deliveryFee;
  const targetWhatsapp = storeConfig?.whatsappNumber || "923147635801";
  const storeName = storeConfig?.storeName || "Sakhiz";

  function buildOrderObject(form, channel) {
    const formData = new FormData(form);
    const customerName = sanitizeText(String(formData.get("name") || ""), 80);
    const phone = sanitizeText(String(formData.get("phone") || ""), 25);
    const city = sanitizeText(String(formData.get("city") || ""), 50);
    const address = sanitizeText(String(formData.get("address") || ""), 260);
    const note = sanitizeText(String(formData.get("note") || ""), 200);

    const orderId = `SK-${Math.floor(1000 + Math.random() * 9000)}`;
    const itemsSummary = cart
      .map((item) => `${item.name} (${item.variant}) x ${item.quantity}`)
      .join(", ");

    return {
      id: orderId,
      channel,
      customerName,
      phone,
      city,
      address,
      note,
      items: cart.map((i) => ({
        name: i.name,
        sku: i.sku,
        variant: i.variant,
        quantity: i.quantity,
        price: i.price,
      })),
      itemsSummary,
      subtotal,
      deliveryFee,
      total: grandTotal,
      status: "Pending",
      createdAt: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    };
  }

  function buildWhatsAppText(order) {
    return [
      `*New order request \u2014 ${storeName}*`,
      `Order Ref: *${order.id}*`,
      "",
      "*Customer details*",
      `Name: ${order.customerName}`,
      `Phone: ${order.phone}`,
      `City: ${order.city}`,
      `Address: ${order.address}`,
      ...(order.note ? [`Note: ${order.note}`] : []),
      "",
      "*Order items*",
      ...cart.flatMap((item) => [
        `\u2022 ${item.name} (${item.variant}) x ${item.quantity} \u2014 ${formatPrice(item.price * item.quantity)}`,
        `  SKU: ${item.sku}`,
      ]),
      "",
      `Subtotal: ${formatPrice(order.subtotal)}`,
      `Delivery: ${order.deliveryFee === 0 ? "Complimentary" : formatPrice(order.deliveryFee)}`,
      `*Grand Total: ${formatPrice(order.total)}*`,
      "",
      "Please confirm availability and delivery schedule.",
    ].join("\n");
  }

  async function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (!cart.length || submitting) return;

    setSubmitting(true);
    setSyncWarning("");

    const submitterMode = event.nativeEvent?.submitter?.value || "direct";
    const order = buildOrderObject(
      event.currentTarget,
      submitterMode === "whatsapp" ? "WhatsApp" : "Direct",
    );

    const syncedToCloud = await persistOrderRecord(order);
    if (!syncedToCloud) {
      setSyncWarning(
        "Saved on this device, but cloud sync could not reach the server. Please also tap WhatsApp below so our team receives your order immediately.",
      );
    }

    setSubmitting(false);

    if (submitterMode === "whatsapp") {
      const url = `https://wa.me/${targetWhatsapp}?text=${encodeURIComponent(
        buildWhatsAppText(order),
      )}`;
      window.open(url, "_blank", "noopener,noreferrer");
      setWhatsappNote(
        `Order ${order.id} logged & WhatsApp opened to ${storeName}. Tap Send in WhatsApp to finish.`,
      );
    } else {
      clearCart();
      setConfirmedReceipt(order);
    }
  }

  function handleCloseAll() {
    setConfirmedReceipt(null);
    setWhatsappNote("");
    setSyncWarning("");
    closeCheckout();
  }

  return (
    <div
      className="checkout-layer"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleCloseAll();
      }}
    >
      <section
        className="checkout-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
      >
        <div className="checkout-heading">
          <div>
            <p className="eyebrow">
              {confirmedReceipt ? "Order Confirmed" : "Almost yours"}
            </p>
            <h2 id="checkout-title">
              {confirmedReceipt ? (
                <>
                  Thank you, <em>{confirmedReceipt.customerName.split(" ")[0]}.</em>
                </>
              ) : (
                <>
                  Complete your <em>order.</em>
                </>
              )}
            </h2>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close checkout"
            onClick={handleCloseAll}
          >
            <Icon name="close" />
          </button>
        </div>

        {confirmedReceipt ? (
          <div className="checkout-receipt-box">
            <div className="checkout-receipt-badge">
              <Icon name="check" size={16} />
              <span>Direct Order Placed Successfully</span>
            </div>

            <div className="checkout-receipt-meta">
              <div>
                <span>Order Reference</span>
                <strong>{confirmedReceipt.id}</strong>
              </div>
              <div>
                <span>Payment</span>
                <strong>Cash on Delivery</strong>
              </div>
              <div>
                <span>Total Payable</span>
                <strong>{formatPrice(confirmedReceipt.total)}</strong>
              </div>
            </div>

            {syncWarning && (
              <p className="form-message" role="alert" style={{ marginBottom: 12 }}>
                {syncWarning}
              </p>
            )}

            <p className="checkout-disclaimer">
              We have recorded your order for <strong>{confirmedReceipt.city}</strong> ({confirmedReceipt.itemsSummary}). Our team will confirm dispatch on <strong>{confirmedReceipt.phone}</strong> shortly.
            </p>

            <div className="checkout-dual-actions">
              <a
                className="button button-outline full-button"
                href={`https://wa.me/${targetWhatsapp}?text=${encodeURIComponent(
                  `Assalam-o-Alaikum ${storeName}! I just placed Direct Order *${confirmedReceipt.id}* (${confirmedReceipt.itemsSummary} \u2014 ${formatPrice(confirmedReceipt.total)}).`,
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                Send Copy on WhatsApp <Icon name="arrow" size={16} />
              </a>
              <button
                className="button button-dark full-button"
                type="button"
                onClick={handleCloseAll}
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="checkout-disclaimer">
              Place an instant <strong>Direct Order</strong> (Cash on Delivery) or send your order straight to our <strong>WhatsApp</strong> concierge.
            </p>

            <form className="checkout-form" onSubmit={handleCheckoutSubmit}>
              <label>
                Full name
                <input name="name" autoComplete="name" required placeholder="Your full name" />
              </label>

              <div className="form-row">
                <label>
                  Phone / WhatsApp
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    placeholder="+92 300 0000000"
                  />
                </label>
                <label>
                  City
                  <input name="city" autoComplete="address-level2" required placeholder="Lahore / Karachi" />
                </label>
              </div>

              <label>
                Delivery address
                <textarea
                  name="address"
                  autoComplete="street-address"
                  rows="2"
                  required
                  placeholder="House, street, sector / area"
                />
              </label>

              <label>
                Gift note or delivery instruction (optional)
                <input name="note" placeholder="e.g. Call before arrival / Add gift card" />
              </label>

              <div className="checkout-breakdown">
                <div>
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div>
                  <span>Delivery</span>
                  <span>{deliveryFee === 0 ? "Complimentary" : formatPrice(deliveryFee)}</span>
                </div>
                <div className="checkout-total">
                  <span>Estimated total</span>
                  <strong>{formatPrice(grandTotal)}</strong>
                </div>
              </div>

              <div className="checkout-dual-actions">
                <button
                  className="button button-dark full-button"
                  type="submit"
                  name="orderMode"
                  value="direct"
                  disabled={submitting}
                >
                  {submitting ? "Placing Order..." : "Place Direct Order (COD)"}{" "}
                  <Icon name="check" size={16} />
                </button>

                <button
                  className="button button-outline full-button"
                  type="submit"
                  name="orderMode"
                  value="whatsapp"
                  disabled={submitting}
                >
                  Order on WhatsApp <Icon name="arrow" size={16} />
                </button>
              </div>

              {whatsappNote && (
                <p className="form-message" role="status">
                  <Icon name="check" size={16} />
                  {whatsappNote}
                </p>
              )}

              <button className="continue-shopping" type="button" onClick={handleCloseAll}>
                Back to bag
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
