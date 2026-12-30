import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { asset, categories } from '../catalog';
import { money, totals } from '../cart';
import { useCart } from '../CartProvider';
import { CartActions, CartItems } from './CartItems';
import { Modal } from './Modal';

const links = [{ label: 'Store', to: '/store' }, ...categories.map(category => ({ label: category, to: `/category/${category}` }))];

function Navigation({ label, onNavigate }: { label: string; onNavigate?: () => void }) {
  return <nav aria-label={label} className="navigation">
    {links.map(({ label, to }) => <NavLink key={to} to={to} onClick={onNavigate}>{label}</NavLink>)}
  </nav>;
}

function Logo({ onClick }: { onClick?: () => void }) {
  return <Link className="logo" to="/" aria-label="Audiophile home" onClick={onClick}>
    <img src={asset('assets/shared/desktop/logo.svg')} alt="" width="143" height="25" />
  </Link>;
}

function Header() {
  const [overlay, setOverlay] = useState<'cart' | 'menu' | null>(null);
  const desktopNavigation = useRef<HTMLDivElement>(null);
  const focusDesktopOnClose = useRef(false);
  const { cart, count, clear } = useCart();
  const location = useLocation();
  const dismiss = () => setOverlay(null);
  useLayoutEffect(() => { dismiss(); }, [location.pathname]);

  function openOverlay(trigger: HTMLButtonElement, kind: 'cart' | 'menu') {
    // Some browsers do not focus buttons on pointer activation. Establish
    // the opener before showModal() remembers the previously focused element.
    trigger.focus({ preventScroll: true });
    setOverlay(kind);
  }

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 800px)');
    const reset = () => {
      if (desktop.matches && overlay === 'menu') {
        focusDesktopOnClose.current = true;
        dismiss();
      }
    };
    desktop.addEventListener('change', reset);
    reset();
    return () => desktop.removeEventListener('change', reset);
  }, [overlay]);
  useLayoutEffect(() => {
    if (overlay !== null || !focusDesktopOnClose.current) return;
    focusDesktopOnClose.current = false;
    const navigation = desktopNavigation.current;
    // The original mobile opener is hidden at desktop widths.
    (navigation?.querySelector<HTMLAnchorElement>('a[aria-current="page"]')
      ?? navigation?.querySelector<HTMLAnchorElement>('a'))?.focus({ preventScroll: true });
  }, [overlay]);

  return <header className="site-header">
    <div className="container header-row">
      <button className="icon-button menu-toggle" type="button" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded={overlay === 'menu'} onClick={event => openOverlay(event.currentTarget, 'menu')}>
        <img src={asset('assets/shared/tablet/icon-hamburger.svg')} alt="" />
      </button>
      <Logo />
      <div className="desktop-navigation" ref={desktopNavigation}><Navigation label="Primary" /></div>
      <button className="icon-button cart-toggle" type="button" aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`} aria-haspopup="dialog" aria-expanded={overlay === 'cart'} onClick={event => openOverlay(event.currentTarget, 'cart')}>
        <img src={asset('assets/shared/desktop/icon-cart.svg')} alt="" width="23" height="20" />
        {count > 0 && <span className="cart-badge" aria-hidden="true">{count}</span>}
      </button>
    </div>
    <Modal open={overlay === 'menu'} onDismiss={dismiss} labelId="menu-heading" className="menu-dialog">
      <div className="dialog-heading"><h2 id="menu-heading">Menu</h2><button className="close-button" aria-label="Close navigation" onClick={dismiss}>×</button></div>
      <Navigation label="Mobile" onNavigate={dismiss} />
    </Modal>
    <Modal open={overlay === 'cart'} onDismiss={dismiss} labelId="cart-heading" className="cart-dialog">
      <div className="dialog-heading"><h2 id="cart-heading">Cart ({count})</h2><button className="close-button" aria-label="Close cart" onClick={dismiss}>×</button></div>
      {count ? <>
        <button type="button" className="text-button remove-all" onClick={() => { clear(); requestAnimationFrame(() => document.querySelector<HTMLButtonElement>('.cart-dialog .close-button')?.focus()); }}>Remove all</button>
        <CartItems compact />
        <p className="cart-subtotal"><span>Subtotal</span><strong>{money(totals(cart).subtotal)}</strong></p>
        <CartActions onNavigate={dismiss} />
      </> : <div className="empty-state"><p>Your cart is empty.</p><Link className="button" to="/store" onClick={dismiss}>Browse the store</Link></div>}
    </Modal>
  </header>;
}

function Footer() {
  return <footer className="site-footer">
    <div className="container footer-content">
      <div className="footer-top"><Logo /><Navigation label="Footer" /></div>
      <div className="footer-body">
        <p>Audiophile is an all in one stop to fulfill your audio needs. We're a small team of music lovers and sound specialists who are devoted to helping you get the most out of personal audio. Come and visit our demo facility – we’re open 7 days a week.</p>
        <ul className="social-links" aria-label="Social media">
          {['facebook', 'twitter', 'instagram'].map(name => <li key={name}><span title={`${name} (demo only)`}><img src={asset(`assets/shared/desktop/icon-${name}.svg`)} alt={`${name} (demo only)`} /></span></li>)}
        </ul>
      </div>
      <p className="copyright">Copyright 2021. All Rights Reserved</p>
      <p className="credit">Coded by <a href="https://github.com/yehudahason">Yehuda Hason</a></p>
    </div>
  </footer>;
}

export function Layout() {
  const location = useLocation();
  const initial = useRef(true);
  const main = useRef<HTMLElement>(null);
  const { count } = useCart();
  useLayoutEffect(() => {
    if (initial.current) { initial.current = false; return; }
    window.scrollTo(0, 0);
    const frame = requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [location.pathname]);
  return <>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current?.focus(); }}>Skip to main content</a>
    <Header />
    <span role="status" className="sr-only">{count} {count === 1 ? 'item' : 'items'} in cart</span>
    <main id="main-content" ref={main} tabIndex={-1}><Outlet /></main>
    <Footer />
  </>;
}
