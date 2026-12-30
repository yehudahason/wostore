import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { addQuantity, parseCart, STORAGE_KEY, totals, updateQuantity, type Cart } from './cart';

type CartContextValue = {
  cart: Cart;
  add: (slug: string, quantity: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  clear: () => void;
  count: number;
};
const CartContext = createContext<CartContextValue | null>(null);

function readCart() {
  try { return parseCart(localStorage.getItem(STORAGE_KEY)); }
  catch { return {}; }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(readCart);
  const latestCart = useRef(cart);
  const storageAvailable = useRef(true);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (!storageAvailable.current || (event.key !== STORAGE_KEY && event.key !== null)) return;
      latestCart.current = readCart();
      setCart(latestCart.current);
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function change(operation: (current: Cart) => Cart) {
    // Read the latest persisted cart before mutating so a previously opened
    // tab does not blindly overwrite a more recent change from another tab.
    let current = latestCart.current;
    if (storageAvailable.current) {
      try { current = parseCart(localStorage.getItem(STORAGE_KEY)); }
      catch { storageAvailable.current = false; }
    }
    const next = operation(current);
    if (storageAvailable.current) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
      catch { storageAvailable.current = false; }
    }
    latestCart.current = next;
    setCart(next);
  }

  return <CartContext.Provider value={{
    cart, count: totals(cart).count,
    add: (slug, quantity) => change(current => addQuantity(current, slug, quantity)),
    setQuantity: (slug, quantity) => change(current => updateQuantity(current, slug, quantity)),
    clear: () => change(() => ({})),
  }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart requires CartProvider');
  return context;
}
