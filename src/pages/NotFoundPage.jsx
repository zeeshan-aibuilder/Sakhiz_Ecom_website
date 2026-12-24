import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";

export default function NotFoundPage() {
  return (
    <main className="not-found-page section-shell">
      <p className="eyebrow">A little off the map</p>
      <h1>This page has<br /><em>drifted away.</em></h1>
      <p>The address may have changed, but the collection is still here.</p>
      <Link className="button button-dark" to="/">Return home <Icon name="arrow" size={16} /></Link>
    </main>
  );
}
