import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";

const faqs = [
  {
    question: "How do I choose the right piece?",
    answer: "Start with what you reach for most: a scent, a finishing touch, or something made for every day. Each product page shares its materials, fit, and details to help you decide.",
  },
  {
    question: "Can I ask about a product before ordering?",
    answer: "Of course. Use the WhatsApp link below to open a message addressed to Sakhiz, then tap Send to start a conversation.",
  },
  {
    question: "How is my order confirmed?",
    answer: "Your checkout opens a WhatsApp draft with your details, selected items, prices, and product image links. Your order request is sent when you tap Send in WhatsApp.",
  },
  {
    question: "Can I send a gift?",
    answer: "Gift-ready selections are shown in the collection. For a real store, gift wrapping and delivery policies should be configured by the business.",
  },
];

export default function SupportPage() {
  return (
    <main className="support-page section-shell">
      <header className="page-intro reveal">
        <p className="eyebrow">Here when you need us</p>
        <h1>A little <em>help.</em></h1>
        <p>Thoughtful answers for choosing, gifting, and getting to know the store.</p>
      </header>
      <div className="support-layout">
        <section className="faq-list" aria-label="Frequently asked questions">
          {faqs.map((item) => (
            <details key={item.question}>
              <summary>{item.question}<span>+</span></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </section>
        <aside className="support-card">
          <p className="eyebrow">A real question?</p>
          <h2>Let's find<br /><em>your answer.</em></h2>
          <p>Open a WhatsApp conversation with Sakhiz. Nothing is sent until you tap Send.</p>
          <a className="button button-dark" href="https://wa.me/923147635801?text=Hello%20Sakhiz%2C%20I%20have%20a%20question." target="_blank" rel="noreferrer">
            Start a conversation <Icon name="arrow" size={16} />
          </a>
        </aside>
      </div>
      <div className="support-bottom-link">
        <span>Still exploring?</span>
        <Link className="text-link" to="/shop">Browse the collection <Icon name="arrow" size={16} /></Link>
      </div>
    </main>
  );
}
