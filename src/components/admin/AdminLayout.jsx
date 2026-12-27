import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { getSupabaseClient } from "../../lib/supabaseClient.js";
import { useAppearance } from "../../store/AppearanceContext.jsx";
import Icon from "../Icon.jsx";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { to: "/admin", end: true, title: "Dashboard", badge: "Live", icon: "grid" },
    ],
  },
  {
    label: "Catalog & Sales",
    items: [
      { to: "/admin/products", title: "Products", icon: "bottle" },
      { to: "/admin/categories", title: "Collections", icon: "layers" },
      { to: "/admin/orders", title: "Orders", badge: "Direct + WA", icon: "bag" },
    ],
  },
  {
    label: "Marketing & Studio",
    items: [
      { to: "/admin/promotions", title: "Offers & Pop-up", icon: "sparkle" },
      { to: "/admin/appearance", title: "Brand & Theme", icon: "palette" },
      { to: "/admin/settings", title: "Store & Security", icon: "sliders" },
    ],
  },
];

function SidebarGlyph({ name }) {
  switch (name) {
    case "grid":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "bottle":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <rect x="9" y="2" width="6" height="3" rx="1" />
          <path d="M10 5h4v2.5l2.5 2A3 3 0 0 1 17.5 12v7a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3v-7a3 3 0 0 1 1-2.5l2.5-2V5z" />
        </svg>
      );
    case "layers":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 12 12 17 22 12" />
          <polyline points="2 17 12 22 22 17" />
        </svg>
      );
    case "bag":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M6 7h12l1 13H5L6 7z" />
          <path d="M9 7V5a3 3 0 0 1 6 0v2" />
        </svg>
      );
    case "sparkle":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
        </svg>
      );
    case "palette":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="10" r="1.2" fill="currentColor" />
          <circle cx="14" cy="9" r="1.2" fill="currentColor" />
          <circle cx="15" cy="14" r="1.2" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
          <circle cx="9" cy="6" r="2" fill="var(--surface)" />
          <circle cx="15" cy="12" r="2" fill="var(--surface)" />
          <circle cx="11" cy="18" r="2" fill="var(--surface)" />
        </svg>
      );
  }
}

function EyeGlyph({ open }) {
  if (open) {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.8 21.8 0 0 1 5.06-6.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.49" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function AdminLayout() {
  const { pathname } = useLocation();
  const { theme, setTheme, brandSettings } = useAppearance();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);

  const [emailInput, setEmailInput] = useState("");
  const [passInput, setPassInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [modalNotice, setModalNotice] = useState("");
  const [modalError, setModalError] = useState("");

  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!lockoutUntil) return undefined;
    const tick = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockoutUntil(0);
        setSecondsLeft(0);
        setAttempts(0);
        setAuthError("");
      } else {
        setSecondsLeft(remaining);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutUntil]);

  useEffect(() => {
    const client = getSupabaseClient();
    let active = true;
    if (!client) {
      setAuthReady(true);
      return () => {
        active = false;
      };
    }

    const isRecoveryUrl =
      window.location.hash.includes("type=recovery") ||
      window.location.search.includes("type=recovery");

    async function verifyAndActivateSession(session, forceRecovery = false) {
      const { data: isAdmin, error: accessError } = await client.rpc("is_store_admin");
      if (!active) return;

      if (accessError || isAdmin !== true) {
        await client.auth.signOut();
        setUnlocked(false);
        setMustChangePassword(false);
        setAdminEmail("");
        setAuthError(
          accessError
            ? `Could not verify admin access: ${accessError.message}`
            : "This account is not authorized for the Sakhiz admin console.",
        );
        setAuthReady(true);
        return;
      }

      setAdminEmail(session.user.email || "");
      setMustChangePassword(
        forceRecovery || session.user.user_metadata?.password_change_required === true,
      );
      setUnlocked(true);
      setAuthReady(true);
    }

    async function restoreAdminSession() {
      try {
        const { data, error } = await client.auth.getSession();
        if (!active) return;
        if (error) {
          setAuthError(`Session error: ${error.message}`);
          setAuthReady(true);
          return;
        }

        if (!data.session) {
          setAuthReady(true);
          return;
        }

        await verifyAndActivateSession(data.session, isRecoveryUrl);
      } catch (error) {
        if (active) {
          setAuthError(
            error instanceof Error
              ? `Could not connect to Supabase: ${error.message}`
              : "Could not connect to Supabase.",
          );
          setAuthReady(true);
        }
      }
    }

    restoreAdminSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "SIGNED_OUT") {
        setUnlocked(false);
        setMustChangePassword(false);
        setAdminEmail("");
        setShowPasswordModal(false);
      } else if (event === "PASSWORD_RECOVERY" && session) {
        verifyAndActivateSession(session, true);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleUnlock(event) {
    event.preventDefault();
    setAuthError("");
    setAuthNotice("");

    if (lockoutUntil > Date.now()) {
      setAuthError(`Too many failed attempts. Please wait ${secondsLeft}s before retrying.`);
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      setAuthError("Supabase is not configured. Check your environment variables.");
      return;
    }

    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !passInput) {
      setAuthError("Enter both your admin email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: cleanEmail,
        password: passInput,
      });

      if (error || !data.user) {
        const nextAttempts = attempts + 1;
        setAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          const until = Date.now() + 30000;
          setLockoutUntil(until);
          setSecondsLeft(30);
          setAuthError("Too many failed attempts. Please wait 30s before retrying.");
        } else {
          setAuthError("Invalid email or password.");
        }
        return;
      }

      const { data: isAdmin, error: accessError } = await client.rpc("is_store_admin");
      if (accessError || isAdmin !== true) {
        await client.auth.signOut();
        setAttempts((a) => a + 1);
        setAuthError(
          accessError
            ? `Could not verify admin access: ${accessError.message}`
            : "This account is not authorized for the Sakhiz admin console.",
        );
        return;
      }

      setAdminEmail(data.user.email || cleanEmail);
      setMustChangePassword(data.user.user_metadata?.password_change_required === true);
      setUnlocked(true);
      setEmailInput("");
      setPassInput("");
      setAuthError("");
      setAttempts(0);
      setLockoutUntil(0);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? `Could not connect to Supabase: ${error.message}`
          : "Could not connect to Supabase.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendRecovery(event) {
    event.preventDefault();
    setAuthError("");
    setAuthNotice("");

    const client = getSupabaseClient();
    if (!client) {
      setAuthError("Supabase is not configured.");
      return;
    }

    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError("Enter your registered admin email address.");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await client.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/admin`,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      setAuthNotice(
        "If this email is registered as a Sakhiz admin, a password reset link has been sent to your inbox.",
      );
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Could not send recovery email.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSetNewPassword(event) {
    event.preventDefault();
    setAuthError("");
    if (newPassword.length < 8) {
      setAuthError("Choose a strong password with at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setAuthError("The passwords do not match.");
      return;
    }

    const client = getSupabaseClient();
    if (!client) return;

    setSubmitting(true);
    try {
      const { error } = await client.auth.updateUser({
        password: newPassword,
        data: { password_change_required: false },
      });
      if (error) {
        setAuthError(error.message);
        return;
      }

      if (window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname);
      }

      setNewPassword("");
      setConfirmPassword("");
      setMustChangePassword(false);
      setAuthError("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleModalPasswordUpdate(event) {
    event.preventDefault();
    setModalError("");
    setModalNotice("");

    if (newPassword.length < 8) {
      setModalError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setModalError("The passwords do not match.");
      return;
    }

    const client = getSupabaseClient();
    if (!client) return;

    setSubmitting(true);
    try {
      const { error } = await client.auth.updateUser({
        password: newPassword,
        data: { password_change_required: false },
      });
      if (error) {
        setModalError(error.message);
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      setModalNotice("Password updated successfully.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLockConsole() {
    const client = getSupabaseClient();
    if (client) await client.auth.signOut();
    setUnlocked(false);
    setMustChangePassword(false);
    setAdminEmail("");
    setShowPasswordModal(false);
  }

  if (!authReady) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <p className="eyebrow">Protected Console</p>
          <h1>
            Verifying <em>session.</em>
          </h1>
        </div>
      </div>
    );
  }

  if (unlocked && mustChangePassword) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <div className="admin-lock-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="4" y="11" width="16" height="10" rx="2.5" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </div>
          <p className="eyebrow">Account Handover &amp; Security</p>
          <h1>
            Set your <em>password.</em>
          </h1>
          <p className="admin-lock-sub">
            Create a private password for <strong>{adminEmail}</strong> before entering the console.
          </p>
          <form onSubmit={handleSetNewPassword} className="admin-lock-form">
            <div className="admin-pass-field">
              <input
                type={showNewPassword ? "text" : "password"}
                minLength={8}
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="New password (min. 8 characters)"
                aria-label="New password"
              />
              <button
                type="button"
                className="admin-pass-toggle"
                onClick={() => setShowNewPassword((v) => !v)}
                aria-label={showNewPassword ? "Hide password" : "Show password"}
              >
                <EyeGlyph open={showNewPassword} />
              </button>
            </div>
            <input
              type={showNewPassword ? "text" : "password"}
              minLength={8}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              aria-label="Confirm new password"
            />
            <button type="submit" className="button button-dark full-button" disabled={submitting}>
              {submitting ? "Saving..." : "Save & Enter Console"} <Icon name="arrow" size={16} />
            </button>
          </form>
          {authError && (
            <p className="admin-lock-error" role="alert">
              {authError}
            </p>
          )}
          <button type="button" className="admin-lock-back" onClick={handleLockConsole}>
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <div className="admin-lock-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="4" y="11" width="16" height="10" rx="2.5" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </div>
          <p className="eyebrow">{recoveryMode ? "Account Recovery" : "Protected Console"}</p>
          <h1>
            {recoveryMode ? (
              <>
                Reset <em>Password.</em>
              </>
            ) : (
              <>
                Sakhiz <em>Admin.</em>
              </>
            )}
          </h1>
          <p className="admin-lock-sub">
            {recoveryMode
              ? "Enter your authorized admin email to receive a password reset link."
              : "Sign in with your authorized admin account to manage products, offers, and orders."}
          </p>

          {recoveryMode ? (
            <form onSubmit={handleSendRecovery} className="admin-lock-form">
              <input
                type="email"
                autoFocus
                required
                autoComplete="email"
                value={emailInput}
                onChange={(event) => setEmailInput(event.target.value)}
                placeholder="Authorized admin email"
                aria-label="Authorized admin email"
              />
              <button type="submit" className="button button-dark full-button" disabled={submitting}>
                {submitting ? "Sending link..." : "Send Reset Link"} <Icon name="arrow" size={16} />
              </button>
            </form>
          ) : (
            <form onSubmit={handleUnlock} className="admin-lock-form">
              <input
                type="email"
                autoFocus
                required
                autoComplete="email"
                value={emailInput}
                onChange={(event) => setEmailInput(event.target.value)}
                placeholder="Admin email"
                aria-label="Admin email"
              />

              <div className="admin-pass-field">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={passInput}
                  onChange={(event) => setPassInput(event.target.value)}
                  placeholder="Password"
                  aria-label="Admin password"
                />
                <button
                  type="button"
                  className="admin-pass-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeGlyph open={showPassword} />
                </button>
              </div>

              <div className="admin-lock-actions">
                <button
                  type="button"
                  className="admin-link-btn"
                  onClick={() => {
                    setRecoveryMode(true);
                    setAuthError("");
                    setAuthNotice("");
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="button button-dark full-button"
                disabled={submitting || secondsLeft > 0}
              >
                {secondsLeft > 0
                  ? `Retry in ${secondsLeft}s`
                  : submitting
                    ? "Signing in..."
                    : "Sign in"}{" "}
                <Icon name="arrow" size={16} />
              </button>
            </form>
          )}

          {authError && (
            <p className="admin-lock-error" role="alert">
              {authError}
            </p>
          )}

          {authNotice && (
            <p className="admin-lock-success" role="status">
              {authNotice}
            </p>
          )}

          {recoveryMode ? (
            <button
              type="button"
              className="admin-lock-back"
              onClick={() => {
                setRecoveryMode(false);
                setAuthError("");
                setAuthNotice("");
              }}
            >
              {"\u2190"} Back to Sign In
            </button>
          ) : (
            <Link to="/" className="admin-lock-back">
              {"\u2190"} Return to Storefront
            </Link>
          )}
        </div>
      </div>
    );
  }

  const currentItem = NAV_GROUPS.flatMap((g) => g.items).find((item) =>
    item.end ? pathname === item.to : pathname.startsWith(item.to),
  );

  return (
    <div className="admin-console">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Close admin sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={sidebarOpen ? "admin-sidebar is-open" : "admin-sidebar"}>
        <div className="admin-sidebar-brand">
          <Link to="/admin" className="admin-brand-link" onClick={() => setSidebarOpen(false)}>
            <img
              src={brandSettings.logoPath || "/images/sakhiz.jpeg"}
              alt=""
              className="admin-brand-logo"
            />
            <div>
              <strong>SAKHIZ</strong>
              <span>Admin Console</span>
            </div>
          </Link>
          <button
            type="button"
            className="admin-sidebar-close"
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
          >
            <Icon name="close" size={15} />
          </button>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Admin navigation">
          {NAV_GROUPS.map((group) => (
            <div className="admin-nav-group" key={group.label}>
              <p className="admin-nav-group-label">{group.label}</p>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    isActive ? "admin-nav-item is-active" : "admin-nav-item"
                  }
                >
                  <span className="admin-nav-icon">
                    <SidebarGlyph name={item.icon} />
                  </span>
                  <span className="admin-nav-title">{item.title}</span>
                  {item.badge && <span className="admin-nav-badge">{item.badge}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          {adminEmail && (
            <div className="admin-account-card" title={adminEmail}>
              <span className="admin-account-label">Signed in</span>
              <strong>{adminEmail}</strong>
            </div>
          )}

          <button
            type="button"
            className="admin-theme-pill"
            onClick={() => {
              setNewPassword("");
              setConfirmPassword("");
              setModalError("");
              setModalNotice("");
              setShowPasswordModal(true);
              setSidebarOpen(false);
            }}
          >
            <span>Account Security</span>
            <strong>Password</strong>
          </button>

          <button
            type="button"
            className="admin-theme-pill"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <span>Theme: {theme === "dark" ? "Dark Burgundy" : "Light Ivory"}</span>
            <strong>Switch</strong>
          </button>

          <button
            type="button"
            className="admin-theme-pill"
            onClick={handleLockConsole}
          >
            <span>End Session</span>
            <strong>Sign Out</strong>
          </button>

          <Link to="/" className="admin-view-store-btn">
            <span>View Live Storefront</span>
            <span>{"\u2197"}</span>
          </Link>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>
            <div className="admin-breadcrumb">
              <span>Sakhiz Console</span>
              <i>/</i>
              <strong>{currentItem?.title ?? "Control Center"}</strong>
            </div>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-mode-chip">
              <i aria-hidden="true" /> Secured Session
            </span>
            <Link to="/shop" className="admin-topbar-link">
              Open Shop {"\u2197"}
            </Link>
          </div>
        </header>

        <div className="admin-workspace-body">
          <Outlet />
        </div>
      </div>

      {showPasswordModal && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-pass-modal-title"
          onClick={() => setShowPasswordModal(false)}
        >
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <p className="eyebrow">Account Security</p>
                <h2 id="admin-pass-modal-title">
                  Change <em>Password.</em>
                </h2>
              </div>
              <button
                type="button"
                className="admin-sidebar-close"
                aria-label="Close modal"
                onClick={() => setShowPasswordModal(false)}
              >
                <Icon name="close" size={15} />
              </button>
            </div>
            <p className="admin-lock-sub">
              Update password for <strong>{adminEmail}</strong>.
            </p>
            <form onSubmit={handleModalPasswordUpdate} className="admin-lock-form">
              <div className="admin-pass-field">
                <input
                  type={showNewPassword ? "text" : "password"}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min. 8 characters)"
                />
                <button
                  type="button"
                  className="admin-pass-toggle"
                  onClick={() => setShowNewPassword((v) => !v)}
                  aria-label={showNewPassword ? "Hide password" : "Show password"}
                >
                  <EyeGlyph open={showNewPassword} />
                </button>
              </div>
              <input
                type={showNewPassword ? "text" : "password"}
                minLength={8}
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
              <button type="submit" className="button button-dark full-button" disabled={submitting}>
                {submitting ? "Updating..." : "Update Password"}
              </button>
            </form>
            {modalError && <p className="admin-lock-error">{modalError}</p>}
            {modalNotice && <p className="admin-lock-success">{modalNotice}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
