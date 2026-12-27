import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";

export default function StoryPage() {
  return (
    <main className="story-page">
      <section className="story-page-hero">
        <img loading="lazy" decoding="async" src="/images/hero-still-life.svg" alt="A still life from the Sakhiz collection, in warm, sculptural light" />
        <div className="story-page-hero-copy">
        <p className="eyebrow">A note from our studio</p>
        <h1>Keep the things<br /><em>that feel like you.</em></h1>
        <p>Not more things. The right ones: chosen for how they feel, and for all the ordinary days they make a little more yours.</p>
        </div>
      </section>

      <section className="story-manifesto section-shell">
        <p className="eyebrow">The way we see it</p>
        <h2>Style isn't what you add.<br /><em>It's what stays with you.</em></h2>
        <p>
        Sakhiz began with a simple belief: the most personal things do not
        need to announce themselves. A familiar scent, a watch you reach for
        without thinking, the small detail that feels like yours. We bring
        together considered pieces that earn their place in your everyday.
        </p>
      </section>

      <section className="story-values">
        <article><span>01</span><h2>Choose with care</h2><p>We look for the pieces that make sense beyond a season: thoughtful details, useful design, and a feeling you want to return to.</p></article>
        <article><span>02</span><h2>Make it personal</h2><p>What matters is how it becomes yours. Your ritual, your way of wearing it, your life around it.</p></article>
        <article><span>03</span><h2>Keep what lasts</h2><p>Good design belongs in the everyday. We believe the best finds are the ones you keep reaching for.</p></article>
      </section>

      <section className="story-closing section-shell">
        <div>
        <p className="eyebrow">Find your own way in</p>
        <h2>Some things just<br /><em>feel like yours.</em></h2>
        <Link className="button button-dark" to="/shop">Find your piece <Icon name="arrow" size={16} /></Link>
        </div>
        <div className="story-closing-art" role="img" aria-label="A considered selection from the Sakhiz collection">
        <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85" alt="" loading="lazy" />
        </div>
      </section>
    </main>
  );
}

