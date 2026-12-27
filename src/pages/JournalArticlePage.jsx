import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { journalEntries } from "../data/journal.js";

export default function JournalArticlePage() {
  const { slug } = useParams();
  const entry = journalEntries.find((item) => item.slug === slug);

  if (!entry) {
    return (
      <main className="not-found-page section-shell">
        <p className="eyebrow">A missing note</p>
        <h1>This page has<br /><em>drifted away.</em></h1>
        <Link className="button button-dark" to="/journal">Back to the journal <Icon name="arrow" size={16} /></Link>
      </main>
    );
  }

  return (
    <main className="journal-article section-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/journal">Journal</Link><span>/</span><span aria-current="page">{entry.category}</span>
      </nav>
      <header className="article-heading">
        <p className="eyebrow">{entry.category} Â· {entry.readTime}</p>
        <h1>{entry.title}</h1>
        <p>{entry.intro}</p>
      </header>
      <img loading="lazy" decoding="async" className="article-image" src={entry.image} alt={entry.imageAlt} />
      <div className="article-copy">
        {entry.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <Link className="text-link" to="/journal"><Icon name="arrow" size={16} /> Back to the journal</Link>
    </main>
  );
}

