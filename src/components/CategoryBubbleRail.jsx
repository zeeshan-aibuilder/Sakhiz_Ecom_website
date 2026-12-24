import { Link } from "react-router-dom";
import { useAppearance } from "../store/AppearanceContext.jsx";

function BubbleSet({ categories, duplicate = false }) {
  const repeated = [...categories, ...categories];

  return (
    <div className="sk-marquee-group" aria-hidden={duplicate || undefined}>
      {repeated.map((category, idx) => (
        <Link
          className="category-bubble"
          to={`/shop/${category.slug}`}
          key={`${duplicate ? "dup-" : "main-"}${category.id}-${idx}`}
          tabIndex={duplicate ? -1 : undefined}
        >
          <span className="bubble-image">
            <img src={category.image} alt="" loading="lazy" />
            <span aria-hidden="true">{"\u2197"}</span>
          </span>
          <span className="bubble-copy">
            <strong>{category.shortName}</strong>
            <small>{category.descriptor}</small>
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function CategoryBubbleRail() {
  const { allCategories } = useAppearance();
  if (!allCategories.length) return null;

  return (
    <section className="category-rail pro-category-rail" aria-label="Browse product categories">
      <div className="category-rail-heading">
        <span>Good things, found here</span>
        <strong>Browse by feeling</strong>
      </div>
      <div className="sk-marquee-viewport">
        <div className="sk-marquee-track">
          <BubbleSet categories={allCategories} />
          <BubbleSet categories={allCategories} duplicate />
        </div>
      </div>
    </section>
  );
}
