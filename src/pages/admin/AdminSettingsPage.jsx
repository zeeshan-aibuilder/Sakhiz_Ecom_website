import { useState } from "react";
import { getCloudCredentials, saveCloudCredentials } from "../../lib/cloudinary.js";
import { getSupabaseClient } from "../../lib/supabaseClient.js";
import { useAppearance } from "../../store/AppearanceContext.jsx";

export default function AdminSettingsPage() {
  const { storeConfig, setStoreConfig, syncNowToCloud, cloudSynced, resetStorefrontSettings } =
    useAppearance();
  const [config, setConfig] = useState(storeConfig);
  const [cloud, setCloud] = useState(getCloudCredentials);
  const [status, setStatus] = useState("");
  const [syncing, setSyncing] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPasscode, setNewPasscode] = useState("");
  const [confirmPasscode, setConfirmPasscode] = useState("");
  const [passStatus, setPassStatus] = useState("");

  function handleSave(event) {
    event.preventDefault();
    setStoreConfig(config);
    setStatus("WhatsApp order number, store name & delivery settings saved live.");
  }

  async function handleSaveCloud(event) {
    event.preventDefault();
    saveCloudCredentials(cloud);
    setSyncing(true);
    const ok = await syncNowToCloud();
    setSyncing(false);
    const activeCredentials = getCloudCredentials();
    const cloudinaryReady = Boolean(
      activeCredentials.cloudinaryCloudName && activeCredentials.cloudinaryUploadPreset,
    );
    setStatus(
      ok && cloudinaryReady
        ? "Supabase synced and Cloudinary upload is configured."
        : ok
          ? "Supabase synced. Add Cloudinary cloud name and unsigned preset to enable media uploads."
          : "Cloud settings saved. Check Supabase URL/key and admin authorization.",
    );
  }

  async function handlePasscodeChange(event) {
    event.preventDefault();
    if (newPasscode.length < 8) {
      setPassStatus("Password must be at least 8 characters.");
      return;
    }
    if (newPasscode !== confirmPasscode) {
      setPassStatus("Passwords do not match.");
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      setPassStatus("Configure Supabase URL and anon key in your .env file.");
      return;
    }

    const { data, error: userError } = await client.auth.getUser();
    if (userError || !data.user?.email) {
      setPassStatus("Your Supabase session expired. Sign in again to change your password.");
      return;
    }

    const { error: verifyError } = await client.auth.signInWithPassword({
      email: data.user.email,
      password: currentPassword,
    });
    if (verifyError) {
      setPassStatus("Current password is incorrect.");
      return;
    }

    const { error: updateError } = await client.auth.updateUser({ password: newPasscode });
    if (updateError) {
      setPassStatus(updateError.message);
      return;
    }

    setCurrentPassword("");
    setNewPasscode("");
    setConfirmPasscode("");
    setPassStatus("Admin password updated in Supabase.");
  }

  return (
    <div className="admin-view">
      <header className="admin-view-header">
        <div>
          <p className="eyebrow">Operations &amp; Cloud Connections</p>
          <h1>
            Store, WhatsApp &amp; <em>Cloud.</em>
          </h1>
          <p className="admin-view-subtitle">
            Manage your order receiving WhatsApp number, Cloudinary image CDN, and Supabase database sync.
          </p>
        </div>
        {(status || passStatus) && (
          <span className="admin-toast-badge" role="status">
            {status || passStatus}
          </span>
        )}
      </header>

      {/* 1. WHATSAPP ORDER NUMBER & DELIVERY */}
      <form className="admin-card admin-form-card" onSubmit={handleSave}>
        <div className="admin-card-head">
          <div>
            <p className="eyebrow">Checkout &amp; Order Routing</p>
            <h2>Order Receiving WhatsApp &amp; Delivery</h2>
          </div>
        </div>

        <div className="admin-form-grid-2">
          <label>
            Store Display Name
            <input
              type="text"
              required
              value={config.storeName}
              onChange={(e) => setConfig((c) => ({ ...c, storeName: e.target.value }))}
            />
          </label>
          <label>
            Order Receiving WhatsApp Number (923XXXXXXXXX) *
            <input
              type="text"
              required
              value={config.whatsappNumber}
              onChange={(e) => setConfig((c) => ({ ...c, whatsappNumber: e.target.value }))}
              placeholder="923147635801"
            />
          </label>
          <label>
            Free Delivery Threshold (Rs.)
            <input
              type="number"
              min="0"
              value={config.freeDeliveryMin}
              onChange={(e) => setConfig((c) => ({ ...c, freeDeliveryMin: Number(e.target.value) }))}
            />
          </label>
          <label>
            Standard Delivery Fee (Rs.)
            <input
              type="number"
              min="0"
              value={config.standardDeliveryFee}
              onChange={(e) =>
                setConfig((c) => ({ ...c, standardDeliveryFee: Number(e.target.value) }))
              }
            />
          </label>
        </div>

        <div className="admin-drawer-actions">
          <button type="submit" className="button button-dark">
            Save WhatsApp &amp; Store Rules
          </button>
        </div>
      </form>

      {/* 2. CLOUDINARY + SUPABASE LIVE CONNECTIONS */}
      <form className="admin-card admin-form-card" onSubmit={handleSaveCloud}>
        <div className="admin-card-head">
          <div>
            <p className="eyebrow">Media CDN &amp; Database</p>
            <h2>Cloudinary &amp; Supabase Connection</h2>
          </div>
          <span className={`admin-status-pill ${cloudSynced ? "is-green" : "is-gold"}`}>
            {cloudSynced ? "Supabase Connected" : "Local / Ready to Connect"}
          </span>
        </div>

        <div className="admin-form-grid-2">
          <label>
            Cloudinary Cloud Name
            <input
              type="text"
              value={cloud.cloudinaryCloudName}
              onChange={(e) =>
                setCloud((c) => ({ ...c, cloudinaryCloudName: e.target.value.trim() }))
              }
              placeholder="e.g. dxyz123abc"
            />
          </label>
          <label>
            Cloudinary Unsigned Upload Preset
            <input
              type="text"
              value={cloud.cloudinaryUploadPreset}
              onChange={(e) =>
                setCloud((c) => ({ ...c, cloudinaryUploadPreset: e.target.value.trim() }))
              }
              placeholder="e.g. sk_unsigned_preset"
            />
          </label>
          <label>
            Supabase Project URL
            <input
              type="url"
              value={cloud.supabaseUrl}
              onChange={(e) => setCloud((c) => ({ ...c, supabaseUrl: e.target.value.trim() }))}
              placeholder="https://xxxxx.supabase.co"
            />
          </label>
          <label>
            Supabase Anon Public Key
            <input
              type="password"
              value={cloud.supabaseAnonKey}
              onChange={(e) =>
                setCloud((c) => ({ ...c, supabaseAnonKey: e.target.value.trim() }))
              }
              placeholder="eyJhbGciOiJIUzI1NiIs..."
            />
          </label>
        </div>

        <div className="admin-drawer-actions">
          <button type="submit" className="button button-dark" disabled={syncing}>
            {syncing ? "Syncing to Cloud..." : "Save & Sync to Cloud"}
          </button>
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => {
              resetStorefrontSettings();
              setStatus("All storefront overrides reset to defaults.");
            }}
          >
            Reset Local Overrides
          </button>
        </div>
      </form>

      {/* 3. ADMIN PASSWORD */}
      <form className="admin-card admin-form-card" onSubmit={handlePasscodeChange}>
        <div className="admin-card-head">
          <div>
            <p className="eyebrow">Access Control</p>
            <h2>Change Admin Password</h2>
          </div>
        </div>

        <div className="admin-form-grid-2">
          <label>
            Current Admin Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Enter current password"
            />
          </label>
          <label>
            New Admin Password (Min 8 characters)
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={newPasscode}
              onChange={(e) => setNewPasscode(e.target.value)}
              placeholder="Enter new password"
            />
          </label>
          <label>
            Confirm New Password
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={confirmPasscode}
              onChange={(e) => setConfirmPasscode(e.target.value)}
              placeholder="Re-enter password"
            />
          </label>
        </div>

        <div className="admin-drawer-actions">
          <button type="submit" className="button button-dark">
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
