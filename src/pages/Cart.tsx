import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../CartProvider';
import { CartItems, OrderTotals } from '../components/CartItems';
import { BackLink, EmptyCart } from '../components/Shared';

export function CartPage() {
  const { cart, count, clear } = useCart();
  useEffect(() => { document.title = 'Cart | Audiophile'; }, []);
  return <div className="container checkout-container">
    <BackLink>Continue shopping</BackLink>
    <h1 className="page-heading">Cart</h1>
    {count > 0 ? <div className="checkout-layout">
      <section className="panel cart-panel" aria-labelledby="cart-items-heading">
        <div className="dialog-heading"><h2 id="cart-items-heading">Your items ({count})</h2><button className="text-button" onClick={() => { clear(); requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>('main .empty-state a')?.focus()); }}>Remove all</button></div>
        <CartItems />
      </section>
      <aside aria-label="Cart totals" className="panel summary-panel">
        <h2>Cart totals</h2>
        <OrderTotals cart={cart} />
        <Link className="button full-width" to="/checkout">Proceed to checkout</Link>
      </aside>
    </div> : <div className="panel"><EmptyCart /></div>}
  </div>;
}
