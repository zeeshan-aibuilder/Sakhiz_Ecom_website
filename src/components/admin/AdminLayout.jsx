import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { getSupabaseClient } from "../../lib/supabaseClient.js";
import { useAppearance } from "../../store/AppearanceContext.jsx";
import Icon from "../Icon.jsx";

const ADMIN_USERNAME = import.meta.env.VITE_ADMIN_USERNAME || "Zeeshan-002";
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || "";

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

export default function AdminLayout() {
  const { pathname } = useLocation();
  const { theme, setTheme, brandSettings } = useAppearance();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [passInput, setPassInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const client = getSupabaseClient();
    let active = true;
    if (!client) {
      setAuthReady(true);
      return () => {
        active = false;
      };
    }

    async function restoreAdminSession() {
      try {
        const { data, error } = await client.auth.getSession();
        if (!active) return;
        if (error) {
          setAuthError(`Could not restore the Supabase session: ${error.message}`);
          setAuthReady(true);
          return;
        }

        const session = data.session;
        if (!session) {
          setAuthReady(true);
          return;
        }

        const { data: isAdmin, error: accessError } = await client.rpc("is_store_admin");
        if (active) {
          if (accessError || isAdmin !== true) {
            await client.auth.signOut();
            setAuthError(
              accessError
                ? `Could not verify admin access: ${accessError.message}. Check supabase/setup.sql.`
                : "This Supabase account is not authorized for the admin console.",
            );
            setAuthReady(true);
            return;
          }

          setMustChangePassword(session.user.user_metadata?.password_change_required === true);
          setUnlocked(true);
          setAuthReady(true);
        }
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
    } = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setUnlocked(false);
        setMustChangePassword(false);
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
    if (attempts >= 5) {
      setAuthError("Too many failed attempts. Please wait 30 seconds before retrying.");
      window.setTimeout(() => setAttempts(0), 30000);
      return;
    }

    const client = getSupabaseClient();
    if (!client || !ADMIN_EMAIL) {
      setAuthError("Configure Supabase URL, anon key, and admin email in your .env file.");
      return;
    }

    if (usernameInput.trim().toLowerCase() !== ADMIN_USERNAME.toLowerCase()) {
      setAttempts((a) => a + 1);
      setAuthError("Invalid admin username or password.");
      return;
    }

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password: passInput,
      });
      if (error || !data.user) {
        setAttempts((a) => a + 1);
        setAuthError("Invalid admin username or password.");
        return;
      }

      const { data: isAdmin, error: accessError } = await client.rpc("is_store_admin");
      if (accessError || isAdmin !== true) {
        await client.auth.signOut();
        setAttempts((a) => a + 1);
        setAuthError(
          accessError
            ? `Could not verify admin access: ${accessError.message}. Check supabase/setup.sql.`
            : "This Supabase account is not authorized for the admin console.",
        );
        return;
      }

      setUnlocked(true);
      setMustChangePassword(data.user.user_metadata?.password_change_required === true);
      setUsernameInput("");
      setPassInput("");
      setAuthError("");
      setAttempts(0);
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? `Could not connect to Supabase: ${error.message}`
          : "Could not connect to Supabase.",
      );
    }
  }

  async function handleFirstPasswordChange(event) {
    event.preventDefault();
    setAuthError("");
    if (newPassword.length < 8) {
      setAuthError("Choose a password with at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setAuthError("The passwords do not match.");
      return;
    }

    const client = getSupabaseClient();
    const { error } = await client.auth.updateUser({
      password: newPassword,
      data: { password_change_required: false },
    });
    if (error) {
      setAuthError(error.message);
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    setMustChangePassword(false);
    setAuthError("");
  }

  async function handleLockConsole() {
    const client = getSupabaseClient();
    if (client) await client.auth.signOut();
    setUnlocked(false);
    setMustChangePassword(false);
  }

  if (!authReady) {
    return (
      <div className="admin-lock-screen">
        <div className="admin-lock-card">
          <p className="eyebrow">Protected Console</p>
          <h1>Checking <em>session.</em></h1>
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
          <p className="eyebrow">First sign-in</p>
          <h1>Set a new <em>password.</em></h1>
          <p className="admin-lock-sub">Create a new password before opening the admin console.</p>
          <form onSubmit={handleFirstPasswordChange} className="admin-lock-form">
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="New password (at least 8 characters)"
              aria-label="New password"
            />
            <input
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm new password"
              aria-label="Confirm new password"
            />
            <button type="submit" className="button button-dark full-button">
              Save new password <Icon name="arrow" size={16} />
            </button>
          </form>
          {authError && <p className="admin-lock-error" role="alert">{authError}</p>}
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
          <p className="eyebrow">Protected Console</p>
          <h1>Sakhiz <em>Admin.</em></h1>
          <p className="admin-lock-sub">
            Sign in to manage products, offers, and customer orders.
          </p>

          <form onSubmit={handleUnlock} className="admin-lock-form">
            <input
              type="text"
              autoFocus
              required
              autoComplete="username"
              value={usernameInput}
              onChange={(event) => setUsernameInput(event.target.value)}
              placeholder="Admin username"
              aria-label="Admin username"
            />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={passInput}
              onChange={(event) => setPassInput(event.target.value)}
              placeholder="Enter password"
              aria-label="Admin password"
            />
            <button type="submit" className="button button-dark full-button">
              Sign in <Icon name="arrow" size={16} />
            </button>
          </form>

          {authError && <p className="admin-lock-error" role="alert">{authError}</p>}

          <p className="admin-lock-hint">
            Username: <code>{ADMIN_USERNAME}</code>. Use the password configured for your Supabase admin account.
          </p>

          <Link to="/" className="admin-lock-back">
            {"\u2190"} Return to Storefront
          </Link>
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
            <span>Session Protected</span>
            <strong>Lock</strong>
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
    </div>
  );
}
