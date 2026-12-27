import { Link } from "react-router-dom";
import { useStore } from "../store/StoreContext.jsx";
import Icon from "./Icon.jsx";

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    subtotal,
    cartOpen,
    closeCart,
    openCheckout,
    updateQuantity,
    removeFromCart,
    formatPrice,
  } = useStore();

  return (
    <>
      {cartOpen && <button className="overlay" type="button" aria-label="Close bag" onClick={closeCart} />}
      <aside
        className={`cart-drawer ${cartOpen ? "is-open" : ""}`}
        aria-hidden={!cartOpen}
        aria-label="Shopping bag"
      >
        <div className="drawer-header">
          <div>
            <p className="eyebrow">Saved for a little later</p>
            <h2>Your bag <span>({cartCount})</span></h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close bag" onClick={closeCart}>
            <Icon name="close" />
          </button>
        </div>
        {cart.length ? (
          <>
            <div className="cart-lines">
              {cart.map((item) => (
                <div className="cart-line" key={item.lineId}>
                  <img loading="lazy" decoding="async" src={item.image} alt="" />
                  <div className="cart-line-info">
                    <h3>{item.name}</h3>
                    <span>{item.variant} {"\u00B7"} {formatPrice(item.price)}</span>
                    <div className="quantity-control">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() => updateQuantity(item.lineId, -1)}
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() => updateQuantity(item.lineId, 1)}
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="cart-line-end">
                    <strong>{formatPrice(item.price * item.quantity)}</strong>
                    <button
                      type="button"
                      className="remove-line"
                      aria-label={`Remove ${item.name} from bag`}
                      onClick={() => removeFromCart(item.lineId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="drawer-summary">
              <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <p>Delivery details can be confirmed in your WhatsApp conversation.</p>
              <button className="button button-dark full-button" type="button" onClick={openCheckout}>
                Continue to checkout <Icon name="arrow" size={17} />
              </button>
              <button className="continue-shopping" type="button" onClick={closeCart}>Continue exploring</button>
            </div>
          </>
        ) : (
          <div className="empty-cart">
            <span className="empty-bag-icon"><Icon name="bag" size={28} /></span>
            <h3>Good things start with a first find.</h3>
            <p>Your bag is waiting for a product to call its own.</p>
            <Link className="button button-dark" to="/shop" onClick={closeCart}>
              Explore the collection <Icon name="arrow" size={16} />
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}

