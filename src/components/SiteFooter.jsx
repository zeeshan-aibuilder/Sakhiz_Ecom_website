import { Link } from "react-router-dom";
import { useAppearance } from "../store/AppearanceContext.jsx";

export default function SiteFooter() {
  const { brandSettings, storeConfig } = useAppearance();
  const waNum = storeConfig?.whatsappNumber || "923147635801";
  const storeName = storeConfig?.storeName || "Sakhiz";

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="wordmark footer-wordmark" to="/" aria-label={`${storeName} home`}>
            <img loading="lazy" decoding="async"
              className="brand-logo-image"
              src={brandSettings.logoPath || "/images/sakhiz.jpeg"}
              alt=""
              aria-hidden="true"
            />
            <span className="wordmark-name">{storeName.toUpperCase()}</span>
          </Link>
          <p>
            Good things, chosen with care.
            <br />
            Made to feel like your own.
          </p>
        </div>

        <div className="footer-column">
          <h2>Explore</h2>
          <Link to="/shop">Shop all</Link>
          <Link to="/story">Our story</Link>
          <Link to="/journal">Journal</Link>
        </div>

        <div className="footer-column">
          <h2>We're here</h2>
          <Link to="/support">Help &amp; support</Link>
          <a
            href={`https://wa.me/${waNum}?text=${encodeURIComponent(
              `Hello ${storeName}, I have a question.`,
            )}`}
            target="_blank"
            rel="noreferrer"
          >
            Chat on WhatsApp
          </a>
          <Link to="/admin">Admin console</Link>
          <span>Thoughtful answers, always.</span>
        </div>

        <div className="footer-note">
          <span>
            WEAR WHAT
            <br />
            WORDS CAN'T SAY.
          </span>
          <Link to="/shop" aria-label="Explore the collection">
            Explore <span aria-hidden="true">{"\u2197"}</span>
          </Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>{"\u00A9"} 2026 {storeName}. Made with care.</span>
        <span>Considered for every day.</span>
        <Link to="/support">Contact &amp; delivery</Link>
      </div>

      <a className="footer-credit" href="https://arbiforge.com" target="_blank" rel="noreferrer">
        Crafted by ArbiForge
      </a>
    </footer>
  );
}

