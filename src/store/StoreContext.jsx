import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { formatPrice, getCategory, getPricing } from "../data/catalog.js";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setCartOpen(false);
        setCheckoutOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function addToCart(product, variant = product.variants[0]) {
    if (product.stockStatus === "out-of-stock") return;

    const pricing = getPricing(product, variant);
    const lineId = `${product.id}-${variant.id}`;

    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.lineId === lineId);
      if (existing) {
        return currentCart.map((item) =>
          item.lineId === lineId ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [
        ...currentCart,
        {
          lineId,
          productId: product.id,
          name: product.name,
          sku: product.sku,
          category: getCategory(product.categoryId)?.name ?? product.categoryId,
          image: product.image,
          variantId: variant.id,
          variant: variant.label,
          price: pricing.currentPrice,
          listPrice: pricing.price,
          quantity: 1,
        },
      ];
    });
    setCartOpen(true);
  }

  function updateQuantity(lineId, change) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.lineId === lineId ? { ...item, quantity: item.quantity + change } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(lineId) {
    setCart((currentCart) => currentCart.filter((item) => item.lineId !== lineId));
  }

  function clearCart() {
    setCart([]);
  }

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      subtotal,
      cartOpen,
      checkoutOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      openCheckout: () => {
        setCartOpen(false);
        setCheckoutOpen(true);
      },
      closeCheckout: () => setCheckoutOpen(false),
      formatPrice,
    }),
    [cart, cartCount, subtotal, cartOpen, checkoutOpen],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider.");
  return context;
}
