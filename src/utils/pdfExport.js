function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatInvoiceDate(rawValue) {
  const now = new Date();
  const formattedNow = now.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (!rawValue) return formattedNow;
  const str = String(rawValue).trim();
  if (/^(yesterday|just now|today)/i.test(str)) {
    return formattedNow;
  }
  return str;
}

function parseOrderLineItems(order) {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return order.items.map((item) => ({
      title: `${item.name}${item.variant ? ` (${item.variant})` : ""}`,
      sku: item.sku || "",
      qty: Number(item.quantity) || 1,
      amount: (Number(item.price) || 0) * (Number(item.quantity) || 1),
    }));
  }

  const summary = String(order.itemsSummary || "Signature Selection x 1");
  const parts = summary
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length === 1) {
    const match = parts[0].match(/^(.*?)\s*x\s*(\d+)$/i);
    return [
      {
        title: match ? match[1].trim() : parts[0],
        sku: "",
        qty: match ? Number(match[2]) : 1,
        amount: Number(order.subtotal) || Number(order.total) || 0,
      },
    ];
  }

  return parts.map((part, idx) => {
    const match = part.match(/^(.*?)\s*x\s*(\d+)$/i);
    return {
      title: match ? match[1].trim() : part,
      sku: "",
      qty: match ? Number(match[2]) : 1,
      amount: idx === 0 ? Number(order.subtotal) || 0 : null,
    };
  });
}

function openPrintDocument(title, bodyHtml) {
  const win = window.open("", "_blank", "width=940,height=840");
  if (!win) {
    window.alert("Please allow pop-ups in your browser to download the PDF.");
    return;
  }

  win.document.open();
  win.document.write(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #f5f3ef;
      color: #181516;
      line-height: 1.48;
      word-wrap: break-word;
      overflow-wrap: anywhere;
    }
    .toolbar {
      max-width: 790px;
      margin: 0 auto 12px;
      display: flex;
      justify-content: flex-end;
    }
    .toolbar button {
      padding: 9px 18px;
      border-radius: 6px;
      border: 1px solid #2b2426;
      background: #2b2426;
      color: #ffffff;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.06em;
      cursor: pointer;
    }
    .document-page {
      max-width: 790px;
      margin: 0 auto;
      background: #ffffff;
      padding: 32px 36px;
      border: 1px solid #ddd6cc;
    }

    /* Clean Typographic Header (No Heavy Dark Box) */
    .doc-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-bottom: 16px;
      border-bottom: 2px solid #231e20;
      margin-bottom: 22px;
      gap: 20px;
    }
    .doc-brand {
      font-size: 21px;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: #181516;
      margin: 0;
    }
    .doc-subtitle {
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #7c5832;
      margin-top: 4px;
    }
    .doc-header-right {
      text-align: right;
    }
    .doc-ref {
      font-size: 17px;
      font-weight: 800;
      color: #181516;
    }
    .doc-status-line {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #463f41;
      margin-top: 3px;
    }

    /* Rule-Separated Two-Column Metadata (No Cards) */
    .meta-columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 28px;
      padding-bottom: 20px;
      border-bottom: 1px solid #d8d0c5;
      margin-bottom: 22px;
    }
    .section-kicker {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #7c5832;
      padding-bottom: 6px;
      border-bottom: 1px solid #e6dfd5;
      margin-bottom: 10px;
    }
    .meta-row {
      font-size: 12.5px;
      color: #2b2627;
      margin: 4px 0;
    }
    .meta-row strong {
      color: #181516;
      font-weight: 700;
    }

    /* Clean Itemized Table */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    thead th {
      background: #f4f0ea;
      color: #181516;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 10px 12px;
      text-align: left;
      border-top: 1px solid #cfc6b9;
      border-bottom: 1.5px solid #231e20;
    }
    thead th.center { text-align: center; }
    thead th.right { text-align: right; }
    tbody td {
      padding: 11px 12px;
      border-bottom: 1px solid #e5dfd6;
      font-size: 12.5px;
      color: #181516;
      vertical-align: top;
    }
    tbody td.center { text-align: center; }
    tbody td.right { text-align: right; font-weight: 700; white-space: nowrap; }
    .sku-line {
      display: block;
      font-size: 11px;
      color: #5c5456;
      margin-top: 2px;
    }

    /* Totals Section (Clean Rule-Separated Lines) */
    .bottom-summary {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
    }
    .customer-note {
      flex: 1;
      font-size: 12px;
      color: #3a3436;
      padding-top: 4px;
    }
    .totals-table {
      width: 270px;
      margin-left: auto;
    }
    .total-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 0;
      font-size: 12.5px;
      color: #3a3436;
    }
    .total-line strong {
      color: #181516;
    }
    .grand-total-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 8px;
      padding: 10px 0;
      border-top: 1.5px solid #231e20;
      border-bottom: 2px solid #231e20;
      font-size: 14px;
      font-weight: 800;
      color: #181516;
    }

    /* All Orders Ledger - Full Detail Per Order (Rule Separated, No Cards) */
    .ledger-summary-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: #f4f0ea;
      border-top: 1px solid #cfc6b9;
      border-bottom: 1px solid #cfc6b9;
      margin-bottom: 18px;
      font-size: 12px;
      color: #181516;
    }
    .order-entry {
      padding: 14px 0 16px;
      border-bottom: 1.5px solid #cfc6b9;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .order-entry:last-of-type {
      border-bottom: 2px solid #231e20;
    }
    .order-entry-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 8px;
    }
    .order-entry-id {
      font-size: 14px;
      font-weight: 800;
      color: #181516;
    }
    .order-entry-tags {
      font-size: 11px;
      font-weight: 600;
      color: #5c5456;
      margin-left: 8px;
    }
    .order-entry-total {
      font-size: 14px;
      font-weight: 800;
      color: #181516;
      white-space: nowrap;
    }
    .order-entry-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      font-size: 12px;
      color: #2b2627;
    }
    .order-entry-grid p {
      margin: 3px 0;
    }
    .order-entry-items {
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px dashed #dcd4c8;
      font-size: 12px;
      color: #181516;
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }
    .order-entry-amounts {
      text-align: right;
      white-space: nowrap;
      color: #3a3436;
      font-size: 11.5px;
    }

    .doc-footer {
      margin-top: 26px;
      padding-top: 12px;
      border-top: 1px solid #d8d0c5;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #5c5456;
    }

    @media print {
      body { background: #ffffff; padding: 0; }
      .toolbar { display: none !important; }
      .document-page { border: 0; padding: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button type="button" onclick="window.print()">Save / Print PDF</button>
  </div>
  ${bodyHtml}
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`);
  win.document.close();
}

export function downloadSingleOrderPdf(order, storeName = "Sakhiz") {
  const brandTitle = String(storeName || "SAKHIZ").toUpperCase();
  const displayDate = formatInvoiceDate(order.createdAt);
  const channelLabel =
    (order.channel || "Direct") === "WhatsApp"
      ? "WhatsApp Order"
      : "Direct Store Order (COD)";
  const statusLabel =
    order.status === "Pending" ? "Pending Confirmation" : String(order.status || "Pending");

  const subtotalVal = Number(order.subtotal ?? order.total ?? 0);
  const deliveryVal = Number(order.deliveryFee ?? 0);
  const totalVal = Number(order.total ?? subtotalVal + deliveryVal);

  const itemsRowsHtml = parseOrderLineItems(order)
    .map(
      (item) => `
      <tr>
        <td>
          <strong>${escapeHtml(item.title)}</strong>
          ${item.sku ? `<span class="sku-line">SKU: ${escapeHtml(item.sku)}</span>` : ""}
        </td>
        <td class="center">${item.qty}</td>
        <td class="right">${
          item.amount !== null ? `Rs. ${Number(item.amount).toLocaleString()}` : "Included"
        }</td>
      </tr>`,
    )
    .join("");

  const html = `
  <div class="document-page">
    <header class="doc-header">
      <div>
        <h1 class="doc-brand">${escapeHtml(brandTitle)}</h1>
        <div class="doc-subtitle">Official Customer Order Invoice</div>
      </div>
      <div class="doc-header-right">
        <div class="doc-ref">ORDER #${escapeHtml(order.id)}</div>
        <div class="doc-status-line">Status: ${escapeHtml(order.status || "Pending")}</div>
      </div>
    </header>

    <section class="meta-columns">
      <div>
        <div class="section-kicker">Customer &amp; Delivery Details</div>
        <div class="meta-row"><strong>Name:</strong> ${escapeHtml(order.customerName || "—")}</div>
        <div class="meta-row"><strong>Phone:</strong> ${escapeHtml(order.phone || "—")}</div>
        <div class="meta-row"><strong>City:</strong> ${escapeHtml(order.city || "—")}</div>
        <div class="meta-row"><strong>Address:</strong> ${escapeHtml(order.address || "Confirmed on call")}</div>
      </div>

      <div>
        <div class="section-kicker">Order Metadata</div>
        <div class="meta-row"><strong>Order Date:</strong> ${escapeHtml(displayDate)}</div>
        <div class="meta-row"><strong>Channel:</strong> ${escapeHtml(channelLabel)}</div>
        <div class="meta-row"><strong>Payment:</strong> Cash on Delivery (PKR)</div>
        <div class="meta-row"><strong>Confirmation:</strong> ${escapeHtml(statusLabel)}</div>
      </div>
    </section>

    <table>
      <thead>
        <tr>
          <th>Item Description</th>
          <th class="center" style="width: 70px;">Qty</th>
          <th class="right" style="width: 130px;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRowsHtml}
      </tbody>
    </table>

    <div class="bottom-summary">
      ${
        order.note
          ? `<div class="customer-note"><strong>Customer Note:</strong> ${escapeHtml(order.note)}</div>`
          : `<div></div>`
      }

      <div class="totals-table">
        <div class="total-line">
          <span>Subtotal:</span>
          <strong>Rs. ${subtotalVal.toLocaleString()}</strong>
        </div>
        <div class="total-line">
          <span>Delivery:</span>
          <strong>${deliveryVal === 0 ? "Complimentary" : `Rs. ${deliveryVal.toLocaleString()}`}</strong>
        </div>
        <div class="grand-total-line">
          <span>TOTAL PAYABLE:</span>
          <span>Rs. ${totalVal.toLocaleString()}</span>
        </div>
      </div>
    </div>

    <footer class="doc-footer">
      <span>Thank you for shopping with ${escapeHtml(storeName)}.</span>
      <span>Printed: ${escapeHtml(displayDate)}</span>
    </footer>
  </div>`;

  openPrintDocument(`${order.id} - ${brandTitle} Invoice`, html);
}

export function downloadAllOrdersPdf(orders = [], storeName = "Sakhiz") {
  const brandTitle = String(storeName || "SAKHIZ").toUpperCase();
  const generatedAt = formatInvoiceDate(null);
  const grandSum = orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);

  const entriesHtml = orders
    .map((order, idx) => {
      const subtotalVal = Number(order.subtotal ?? order.total ?? 0);
      const deliveryVal = Number(order.deliveryFee ?? 0);
      const totalVal = Number(order.total ?? subtotalVal + deliveryVal);
      const channelLabel =
        (order.channel || "Direct") === "WhatsApp" ? "WhatsApp Order" : "Direct Order (COD)";

      return `
      <article class="order-entry">
        <div class="order-entry-top">
          <div>
            <span class="order-entry-id">${idx + 1}. Order #${escapeHtml(order.id)}</span>
            <span class="order-entry-tags">
              &bull; ${escapeHtml(formatInvoiceDate(order.createdAt))}
              &bull; ${escapeHtml(channelLabel)}
              &bull; Status: <strong>${escapeHtml(order.status || "Pending")}</strong>
            </span>
          </div>
          <div class="order-entry-total">Rs. ${totalVal.toLocaleString()}</div>
        </div>

        <div class="order-entry-grid">
          <div>
            <p><strong>Customer:</strong> ${escapeHtml(order.customerName || "—")}</p>
            <p><strong>Phone:</strong> ${escapeHtml(order.phone || "—")}</p>
          </div>
          <div>
            <p><strong>City:</strong> ${escapeHtml(order.city || "—")}</p>
            <p><strong>Address:</strong> ${escapeHtml(order.address || "Confirmed on call")}</p>
          </div>
        </div>

        <div class="order-entry-items">
          <div>
            <strong>Items:</strong> ${escapeHtml(order.itemsSummary || "—")}
            ${order.note ? `<br /><strong>Note:</strong> ${escapeHtml(order.note)}` : ""}
          </div>
          <div class="order-entry-amounts">
            Subtotal: Rs. ${subtotalVal.toLocaleString()} &bull;
            Delivery: ${deliveryVal === 0 ? "Complimentary" : `Rs. ${deliveryVal.toLocaleString()}`}
          </div>
        </div>
      </article>`;
    })
    .join("");

  const html = `
  <div class="document-page">
    <header class="doc-header">
      <div>
        <h1 class="doc-brand">${escapeHtml(brandTitle)}</h1>
        <div class="doc-subtitle">Complete Customer Orders Report</div>
      </div>
      <div class="doc-header-right">
        <div class="doc-ref">${orders.length} ${orders.length === 1 ? "Order" : "Orders"}</div>
        <div class="doc-status-line">Generated: ${escapeHtml(generatedAt)}</div>
      </div>
    </header>

    <div class="ledger-summary-bar">
      <span><strong>Report Scope:</strong> All Listed Orders (Full Details)</span>
      <span><strong>Combined Total:</strong> Rs. ${grandSum.toLocaleString()}</span>
    </div>

    ${entriesHtml}

    <div class="bottom-summary" style="margin-top: 18px;">
      <div></div>
      <div class="totals-table">
        <div class="grand-total-line">
          <span>COMBINED REVENUE:</span>
          <span>Rs. ${grandSum.toLocaleString()}</span>
        </div>
      </div>
    </div>

    <footer class="doc-footer">
      <span>${escapeHtml(storeName)} &bull; Official Orders Record</span>
      <span>Generated: ${escapeHtml(generatedAt)}</span>
    </footer>
  </div>`;

  openPrintDocument(`${brandTitle} - Complete Orders Report`, html);
}
