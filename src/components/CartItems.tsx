import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { asset } from '../catalog';
import { cartLines, money, totals, type Cart } from '../cart';
import { useCart } from '../CartProvider';
import { Quantity } from './Quantity';

export function CartItems({ compact = false }: { compact?: boolean }) {
  const { cart, setQuantity } = useCart();
  const listRef = useRef<HTMLUListElement>(null);
  const lines = cartLines(cart);
  function remove(slug: string, index: number) {
    setQuantity(slug, 0);
    requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-remove]');
      if (buttons?.length) buttons[Math.min(index, buttons.length - 1)]?.focus();
      else document.querySelector<HTMLElement>('dialog[open] .close-button, main .empty-state a')?.focus();
    });
  }
  return <ul className={`cart-items ${compact ? 'compact' : ''}`} ref={listRef}>
    {lines.map(({ product, quantity }, index) => <li key={product.slug} className="cart-line">
      <img src={asset(`assets/cart/image-${product.slug}.jpg`)} alt="" width="64" height="64" />
      <div className="line-description">
        <span className="line-name">{product.name}</span>
        <span className="muted">{money(product.price * 100)}</span>
        <button type="button" className="text-button" data-remove onClick={() => remove(product.slug, index)} aria-label={`Remove ${product.name} from cart`}>Remove</button>
      </div>
      <Quantity value={quantity} onChange={next => setQuantity(product.slug, next)} name={product.name} />
      {!compact && <strong className="line-total">{money(product.price * 100 * quantity)}</strong>}
    </li>)}
  </ul>;
}

export function SummaryItems({ cart }: { cart: Cart }) {
  return <ul className="cart-items summary-items">
    {cartLines(cart).map(({ product, quantity }) => <li className="cart-line" key={product.slug}>
      <img src={asset(`assets/cart/image-${product.slug}.jpg`)} alt="" width="64" height="64" />
      <div className="line-description"><strong>{product.name}</strong><span className="muted">{money(product.price * 100)}</span></div>
      <span className="muted">×{quantity}</span>
    </li>)}
  </ul>;
}

export function OrderTotals({ cart }: { cart: Cart }) {
  const { subtotal, shipping, vat, grandTotal } = totals(cart);
  return <dl className="order-totals">
    <div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
    <div><dt>Shipping</dt><dd>{money(shipping)}</dd></div>
    <div><dt>VAT (20%)</dt><dd>{money(vat)}</dd></div>
    <div className="grand-total"><dt>Grand total</dt><dd>{money(grandTotal)}</dd></div>
  </dl>;
}

export function CartActions({ onNavigate }: { onNavigate?: () => void }) {
  return <div className="cart-actions">
    <Link className="button outline" to="/cart" onClick={onNavigate}>View cart</Link>
    <Link className="button" to="/checkout" onClick={onNavigate}>Checkout</Link>
  </div>;
}
