import { describe, expect, it } from 'vitest';
import { addQuantity, MAX_QUANTITY, money, parseCart, totals, updateQuantity } from './cart';
import { categories, categoryProducts, products, relatedProducts } from './catalog';

describe('WordPress catalog parity', () => {
  it('includes all six products with the original prices', () => {
    expect(products.map(({ price }) => price)).toEqual([599, 899, 1750, 2999, 3500, 4500]);
    expect(categories.map(category => categoryProducts(category).length)).toEqual([3, 2, 1]);
    expect(categoryProducts('headphones')[0]?.slug).toBe('xx99-mark-two-headphones');
  });
  it('uses the exported WooCommerce upsells', () => {
    expect(relatedProducts('yx1-earphones').map(product => product.slug)).toEqual(['xx59-headphones', 'xx99-mark-one-headphones', 'zx9-speaker']);
    for (const product of products) {
      const related = relatedProducts(product.slug);
      expect(related).toHaveLength(3);
      expect(related.map(item => item.slug)).not.toContain(product.slug);
    }
  });
});

describe('Cart', () => {
  it('adds multiple quantities, clamps to limit and removes zero quantities', () => {
    let cart = addQuantity({}, 'yx1-earphones', 1);
    cart = addQuantity(cart, 'yx1-earphones', 2);
    expect(cart).toEqual({ 'yx1-earphones': 3 });
    expect(addQuantity(cart, 'yx1-earphones', MAX_QUANTITY)).toEqual({ 'yx1-earphones': MAX_QUANTITY });
    expect(updateQuantity(cart, 'yx1-earphones', 0)).toEqual({});
    expect(addQuantity(cart, 'unknown', 3)).toEqual(cart);
    expect(addQuantity(cart, 'yx1-earphones', -1)).toEqual(cart);
  });

  it('validates storage data and handles corruption', () => {
    expect(parseCart('{broken')).toEqual({});
    expect(parseCart('null')).toEqual({});
    expect(parseCart('[]')).toEqual({});
    expect(parseCart('{"yx1-earphones":2,"zx7-speaker":-1,"xx59-headphones":1.5,"zx9-speaker":100,"unknown":2}')).toEqual({ 'yx1-earphones': 2 });
    expect(parseCart('{"__proto__":1,"xx59-headphones":"2"}')).toEqual({});
  });

  it('charges shipping once and 20% VAT on the product subtotal', () => {
    expect(totals({ 'yx1-earphones': 1 })).toEqual({ count: 1, subtotal: 59900, shipping: 5000, vat: 11980, grandTotal: 76880 });
    expect(totals({ 'yx1-earphones': 2 })).toEqual({ count: 2, subtotal: 119800, shipping: 5000, vat: 23960, grandTotal: 148760 });
    expect(totals({ 'yx1-earphones': 1, 'xx59-headphones': 1 })).toEqual({ count: 2, subtotal: 149800, shipping: 5000, vat: 29960, grandTotal: 184760 });
  });

  it('does not charge shipping for an empty cart', () => {
    expect(totals({})).toEqual({ count: 0, subtotal: 0, shipping: 0, vat: 0, grandTotal: 0 });
  });
  it('formats fractional totals with two decimals', () => {
    expect(money(76880)).toBe('$768.80');
    expect(money(148760)).toBe('$1,487.60');
    expect(money(59900)).toBe('$599');
  });
});
