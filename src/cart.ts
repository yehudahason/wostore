import { findProduct } from './catalog';

export type Cart = Record<string, number>;
export const STORAGE_KEY = 'audiophile.cart.v1';
export const MAX_QUANTITY = 99;
export const SHIPPING_CENTS = 5_000;
export const VAT_RATE = 0.2;

export function parseCart(raw: string | null): Cart {
  try {
    const value: unknown = raw ? JSON.parse(raw) : {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([slug, quantity]) =>
      Boolean(findProduct(slug)) && Number.isInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY,
    ));
  } catch {
    return {};
  }
}

export function updateQuantity(cart: Cart, slug: string, quantity: number): Cart {
  if (!findProduct(slug) || !Number.isFinite(quantity)) return cart;
  const next = Math.max(0, Math.min(MAX_QUANTITY, Math.trunc(quantity)));
  if (next === 0) return Object.fromEntries(Object.entries(cart).filter(([key]) => key !== slug));
  return { ...cart, [slug]: next };
}

export function addQuantity(cart: Cart, slug: string, quantity: number): Cart {
  if (!Number.isInteger(quantity) || quantity < 1) return cart;
  return updateQuantity(cart, slug, (cart[slug] ?? 0) + quantity);
}

export function cartLines(cart: Cart) {
  return Object.entries(cart).flatMap(([slug, quantity]) => {
    const product = findProduct(slug);
    return product && quantity > 0 ? [{ product, quantity }] : [];
  });
}

export function totals(cart: Cart) {
  const lines = cartLines(cart);
  const subtotal = lines.reduce((sum, { product, quantity }) => sum + Math.round(product.price * 100) * quantity, 0);
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  const shipping = count ? SHIPPING_CENTS : 0;
  const vat = Math.round(subtotal * VAT_RATE);
  return { count, subtotal, shipping, vat, grandTotal: subtotal + shipping + vat };
}

const wholeCurrency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const decimalCurrency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (cents: number) => (cents % 100 === 0 ? wholeCurrency : decimalCurrency).format(cents / 100);
