import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppearance } from "../store/AppearanceContext.jsx";
import Icon from "./Icon.jsx";

export default function HeroCarousel() {
  const { brandSettings, heroSlides } = useAppearance();
  const slides = heroSlides?.length ? heroSlides : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [paused, setPaused] = useState(false);

  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const slide = slides[safeIndex];

  function goToSlide(nextIdx) {
    if (!slides.length) return;
    const normalized = ((nextIdx % slides.length) + slides.length) % slides.length;
    if (normalized === safeIndex) return;
    setPrevIndex(safeIndex);
    setActiveIndex(normalized);
  }

  useEffect(() => {
    if (paused || slides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => {
        const currSafe = current % slides.length;
        setPrevIndex(currSafe);
        return (currSafe + 1) % slides.length;
      });
    }, 2550);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  if (!slide) return null;

  return (
    <section
      className="hero-carousel pro-hero-carousel"
      aria-label="Featured collection"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Layered Image Stage: Previous slide stays solid underneath while new slide glides in */}
      <div className="hero-slides-stack" aria-hidden="true">
        {slides.map((item, idx) => {
          const isCurrent = idx === safeIndex;
          const isPrevious = idx === prevIndex && prevIndex !== safeIndex;
          if (!isCurrent && !isPrevious) return null;

          return (
            <div
              key={isCurrent ? `active-${item.id}-${safeIndex}` : `prev-${item.id}-${idx}`}
              className={`hero-slide-layer ${isCurrent ? "is-active" : "is-prev"}`}
            >
              <img
                src={item.image}
                alt=""
                className="hero-slide-img"
                decoding="async"
              />
            </div>
          );
        })}
      </div>

      <div className="hero-slide-shade" />

      <div
        className="hero-content pro-hero-animate"
        key={`${slide.id}-${safeIndex}`}
        aria-live="polite"
      >
        <p className="eyebrow hero-eyebrow">
          <span /> {slide.eyebrow}
        </p>
        <h1>
          {slide.title}
          <br />
          <em>{slide.emphasis}</em>
        </h1>
        <p className="hero-description">{slide.copy}</p>
        <div className="hero-cta-row">
          <Link className="button button-light" to="/shop">
            {brandSettings.heroCtaText} <Icon name="arrow" size={17} />
          </Link>
          <Link className="hero-secondary-link" to="/story">
            The story behind Sakhiz
          </Link>
        </div>
      </div>

      <div
        className="hero-caption pro-hero-caption-animate"
        key={`cap-${slide.id}-${safeIndex}`}
      >
        <span>{slide.productName}</span>
        <span>{slide.productType}</span>
      </div>

      <div className="hero-controls">
        <span className="hero-slide-count">
          {String(safeIndex + 1).padStart(2, "0")} <i />{" "}
          {String(slides.length).padStart(2, "0")}
        </span>
        <div className="hero-dots" role="group" aria-label="Choose campaign slide">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={index === safeIndex ? "hero-dot active" : "hero-dot"}
              aria-label={`Show slide ${index + 1}: ${item.eyebrow}`}
              aria-pressed={index === safeIndex}
              onClick={() => goToSlide(index)}
            >
              {index === safeIndex && <span key={`${safeIndex}-bar`} />}
            </button>
          ))}
        </div>
        <div className="hero-arrow-controls">
          <button
            type="button"
            aria-label="Previous campaign"
            onClick={() => goToSlide(safeIndex - 1)}
          >
            <Icon name="arrow" size={17} />
          </button>
          <button
            type="button"
            aria-label="Next campaign"
            onClick={() => goToSlide(safeIndex + 1)}
          >
            <Icon name="arrow" size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
