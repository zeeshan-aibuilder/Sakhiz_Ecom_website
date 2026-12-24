import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { journalEntries } from "../data/journal.js";

export default function JournalPage() {
  return (
    <main className="journal-page section-shell">
      <header className="page-intro reveal">
        <p className="eyebrow">Notes from the SAKHIZ Store</p>
        <h1>The journal<em>.</em></h1>
        <p>Small thoughts on materials, memory, and making room for the everyday.</p>
      </header>
      <div className="journal-grid journal-list">
        {journalEntries.map((entry, index) => (
          <article className={`journal-card reveal ${index === 0 ? "journal-card-large" : ""}`} key={entry.slug}>
            <Link to={`/journal/${entry.slug}`} aria-label={`Read ${entry.title}`}>
              <img src={entry.image} alt={entry.imageAlt} loading="lazy" />
            </Link>
            <div className="journal-card-copy">
              <span>{entry.category.toUpperCase()} · {entry.readTime.toUpperCase()}</span>
              <h2><Link to={`/journal/${entry.slug}`}>{entry.title}</Link></h2>
              <p>{entry.intro}</p>
              <Link className="text-link" to={`/journal/${entry.slug}`}>Read the note <Icon name="arrow" size={16} /></Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
