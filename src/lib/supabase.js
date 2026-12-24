import { getCloudCredentials } from "./cloudinary.js";
import { getSupabaseClient } from "./supabaseClient.js";

async function getHeaders(anonKey) {
  const client = getSupabaseClient();
  const { data } = client ? await client.auth.getSession() : { data: { session: null } };

  return {
    apikey: anonKey,
    Authorization: `Bearer ${data.session?.access_token || anonKey}`,
    "Content-Type": "application/json",
  };
}

export function isSupabaseConfigured() {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export async function fetchRemoteStoreState() {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/store_state?id=eq.main&select=payload`,
      { headers: await getHeaders(supabaseAnonKey) },
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows?.[0]?.payload ?? null;
  } catch {
    return null;
  }
}

export async function pushRemoteStoreState(payload) {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  if (!supabaseUrl || !supabaseAnonKey) return false;

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/store_state`, {
      method: "POST",
      headers: {
        ...(await getHeaders(supabaseAnonKey)),
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        id: "main",
        payload,
        updated_at: new Date().toISOString(),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchRemoteOrders() {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/store_orders?select=*&order=created_at.desc`,
      { headers: await getHeaders(supabaseAnonKey) },
    );
    if (!res.ok) return null;
    const rows = await res.json();
    return rows.map((row) => ({
      id: row.id,
      channel: row.channel || "Direct",
      customerName: row.customer_name,
      phone: row.phone,
      city: row.city,
      address: row.address,
      note: row.note || "",
      items: Array.isArray(row.items) ? row.items : [],
      itemsSummary: row.items_summary || "",
      subtotal: Number(row.subtotal) || 0,
      deliveryFee: Number(row.delivery_fee) || 0,
      total: Number(row.total) || 0,
      status: row.status || "Pending",
      createdAt: row.created_at_label || "Recent",
    }));
  } catch {
    return null;
  }
}

export async function upsertRemoteOrder(order) {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  if (!supabaseUrl || !supabaseAnonKey) return false;

  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/store_orders`, {
      method: "POST",
      headers: {
        ...(await getHeaders(supabaseAnonKey)),
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({
        id: order.id,
        channel: order.channel || "Direct",
        customer_name: order.customerName,
        phone: order.phone,
        city: order.city,
        address: order.address,
        note: order.note || "",
        items: order.items || [],
        items_summary: order.itemsSummary || "",
        subtotal: Number(order.subtotal) || 0,
        delivery_fee: Number(order.deliveryFee) || 0,
        total: Number(order.total) || 0,
        status: order.status || "Pending",
        created_at_label: order.createdAt || "Just now",
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function updateRemoteOrderStatus(orderId, status) {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  if (!supabaseUrl || !supabaseAnonKey) return false;

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/store_orders?id=eq.${encodeURIComponent(orderId)}`,
      {
        method: "PATCH",
        headers: {
          ...(await getHeaders(supabaseAnonKey)),
          Prefer: "return=minimal",
        },
        body: JSON.stringify({ status }),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteRemoteOrder(orderId) {
  const { supabaseUrl, supabaseAnonKey } = getCloudCredentials();
  if (!supabaseUrl || !supabaseAnonKey) return false;

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/store_orders?id=eq.${encodeURIComponent(orderId)}`,
      {
        method: "DELETE",
        headers: await getHeaders(supabaseAnonKey),
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}
