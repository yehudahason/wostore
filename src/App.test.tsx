// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CartProvider } from './CartProvider';
import { App } from './App';
import { STORAGE_KEY } from './cart';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('scrollTo', vi.fn());
  // jsdom does not implement the top layer / modal focus behavior.
  // Playwright covers those real-browser semantics separately.
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    HTMLDialogElement.prototype.close = function () { this.open = false; };
  }
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn().mockImplementation(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function open(route = '/') {
  return render(<MemoryRouter initialEntries={[route]}><CartProvider><App /></CartProvider></MemoryRouter>);
}

describe('Audiophile storefront', () => {
  it.each([
    ['Open navigation', 'Menu', 'Close navigation'],
    ['Open cart, 0 items', 'Cart (0)', 'Close cart'],
  ])('focuses the opener before showing %s, including pointer activation', (triggerName, dialogName, closeName) => {
    let previouslyFocused: Element | null = null;
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(function (this: HTMLDialogElement) {
      previouslyFocused = document.activeElement;
      this.open = true;
    });
    open();
    const trigger = screen.getByRole('button', { name: triggerName });
    // fireEvent.click does not perform a browser's default pointer focusing.
    expect(document.activeElement).not.toBe(trigger);
    fireEvent.click(trigger);
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(previouslyFocused).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const dialog = screen.getByRole('dialog', { name: dialogName });
    fireEvent.click(within(dialog).getByRole('button', { name: closeName }));
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('navigates from home to the featured product and adds the chosen quantity', () => {
    open();
    fireEvent.click(screen.getByRole('link', { name: 'See product: XX99 Mark II Headphones' }));
    expect(screen.getByRole('heading', { level: 1, name: 'XX99 Mark II Headphones' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of XX99 Mark II Headphones' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(screen.getByRole('button', { name: 'Open cart, 2 items' })).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ 'xx99-mark-two-headphones': 2 });
  });

  it('filters the six products and sorts the results by price', () => {
    const { container } = open('/store');
    expect(container.querySelectorAll('.product-card')).toHaveLength(6);
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'headphones' } });
    expect(container.querySelectorAll('.product-card')).toHaveLength(3);
    fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'price-desc' } });
    expect(container.querySelector('.product-card h3')?.textContent).toBe('XX99 Mark II Headphones');
  });

  it('updates cart prices when quantities change and clears the cart', () => {
    localStorage.setItem(STORAGE_KEY, '{"yx1-earphones":1}');
    open('/cart');
    expect(screen.getByText('$768.80')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Increase quantity of YX1 Wireless Earphones' }));
    expect(screen.getByText('$1,487.60')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Remove YX1 Wireless Earphones from cart' }));
    expect(within(screen.getByRole('main')).getByText('Your cart is empty.')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({});
  });

  it('reads cart changes made by another tab', () => {
    open('/store');
    localStorage.setItem(STORAGE_KEY, '{"yx1-earphones":2}');
    fireEvent(window, new StorageEvent('storage', { key: STORAGE_KEY, newValue: '{"yx1-earphones":2}' }));
    expect(screen.getByRole('button', { name: 'Open cart, 2 items' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Add XX59 Headphones to cart' }));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ 'yx1-earphones': 2, 'xx59-headphones': 1 });
  });

  it('validates checkout, confirms a demo order, and never stores billing information', async () => {
    localStorage.setItem(STORAGE_KEY, '{"yx1-earphones":1}');
    open('/checkout');
    const button = screen.getByRole('button', { name: 'Simulate payment with PayPal' });
    fireEvent.click(button);
    expect(screen.getByRole('alert').textContent).toMatch(/correct the highlighted fields/);
    expect(screen.getByLabelText('Full name').getAttribute('aria-invalid')).toBe('true');
    for (const [label, value] of [
      ['Full name', 'Demo User'],
      ['Email address', 'bad-email'],
      ['Phone number', '2025550136'],
      ['Street address', '123 Demo Street'],
      ['ZIP / postal code', '10001'],
      ['City', 'New York'],
      ['Country / region', 'United States'],
    ] as const) fireEvent.input(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(button);
    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    fireEvent.input(screen.getByLabelText('Email address'), { target: { value: 'demo@example.com' } });
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Thank you for your order' })).toBeTruthy());
    expect(within(screen.getByRole('main')).getByText(/no payment was processed/i)).toBeTruthy();
    expect(screen.getByText('$768.80')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({});
    expect(Object.values(localStorage).join(' ')).not.toContain('demo@example.com');
  });

  it('guards empty checkout and unknown routes', () => {
    open('/checkout');
    expect(within(screen.getByRole('main')).getByText('Your cart is empty.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Simulate payment with PayPal' })).toBeNull();
    cleanup();
    open('/product/nonexistent');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
  });
});
