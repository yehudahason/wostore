import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';
import axe from 'axe-core';

let browser, server, url;
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: true } });
  url = `http://127.0.0.1:${server.httpServer.address().port}/`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function open(t, route = '/', width = 1440, options = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, ...options });
  t.after(() => context.close());
  const page = await context.newPage();
  await page.goto(`${url}#${route}`);
  await page.locator('main h1').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function addEarphones(page) {
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await page.getByRole('button', { name: 'Open cart, 1 item' }).waitFor();
}

test('desktop home, mobile menu and responsive category navigation', async t => {
  for (const width of [320, 375, 768, 1024, 1440]) {
    const page = await open(t, '/', width);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `home overflow at ${width}`);
    await page.evaluate(() => Promise.all([...document.images].filter(img => img.getClientRects().length).map(img => { img.loading = 'eager'; return img.decode(); })));
    assert.equal(await page.evaluate(() => document.fonts.check('700 16px Manrope')), true);
    if (width < 800) {
      const menu = page.getByRole('button', { name: 'Open navigation' });
      await menu.click();
      const dialog = page.getByRole('dialog', { name: 'Menu' });
      await dialog.getByRole('link', { name: 'Headphones' }).click();
      await page.waitForURL('**/#/category/headphones');
      await page.getByRole('heading', { level: 1, name: /^headphones$/i }).waitFor();
      await dialog.waitFor({ state: 'hidden' });
    } else {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Headphones' }).click();
      await page.waitForURL('**/#/category/headphones');
      await page.getByRole('heading', { level: 1, name: /^headphones$/i }).waitFor();
    }
    assert.equal(await page.locator('.product-preview').count(), 3, `Headphones listing at width ${width}`);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `category overflow at ${width}`);
  }
});

test('store can filter and sort its six products', async t => {
  const page = await open(t, '/store');
  assert.equal(await page.locator('.product-card').count(), 6);
  await page.getByLabel('Category', { exact: true }).selectOption('headphones');
  assert.equal(await page.locator('.product-card').count(), 3);
  await page.getByLabel('Sort by').selectOption('price-desc');
  assert.match(await page.locator('.product-card').first().innerText(), /XX99 Mark II/i);
  await page.reload();
  assert.equal(await page.locator('.product-card').count(), 3);
});

test('keyboard opens and closes cart, focus stays inside dialog and returns to trigger', async t => {
  const page = await open(t, '/product/yx1-earphones', 375);
  await addEarphones(page);
  const trigger = page.getByRole('button', { name: 'Open cart, 1 item' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Cart (1)' });
  await dialog.waitFor();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement.closest('dialog[open]'))), true);
  }
  await page.keyboard.press('Escape');
  assert.equal(await dialog.isVisible(), false);
  assert.equal(await trigger.evaluate(el => el === document.activeElement), true);
});

test('cart and mobile menu restore opener focus on every dismissal path', async t => {
  const page = await open(t, '/', 375);
  for (const [triggerName, dialogName, closeName] of [
    ['Open navigation', 'Menu', 'Close navigation'],
    ['Open cart, 0 items', 'Cart (0)', 'Close cart'],
  ]) {
    const trigger = page.getByRole('button', { name: triggerName });
    const dialog = page.getByRole('dialog', { name: dialogName });
    for (const method of ['button', 'Escape', 'backdrop']) {
      // Dispatching click without pointer focus also exercises the case
      // where a browser does not focus the clicked trigger automatically.
      await page.getByRole('link', { name: 'Audiophile home' }).first().focus();
      await trigger.dispatchEvent('click');
      await dialog.waitFor();
      if (method === 'button') await dialog.getByRole('button', { name: closeName }).click();
      else if (method === 'Escape') await page.keyboard.press('Escape');
      else await page.mouse.click(1, 1);
      await dialog.waitFor({ state: 'hidden' });
      await trigger.and(page.locator(':focus')).waitFor();
      assert.equal(await trigger.getAttribute('aria-expanded'), 'false', `${dialogName}: ${method}`);
    }
  }
});

test('resizing an open mobile menu moves focus to the visible desktop navigation', async t => {
  const page = await open(t, '/category/headphones', 375);
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Menu' });
  await dialog.waitFor();
  await page.setViewportSize({ width: 1024, height: 900 });
  await dialog.waitFor({ state: 'hidden' });
  const activeLink = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Headphones' });
  await activeLink.and(page.locator(':focus')).waitFor();
  assert.equal(await activeLink.getAttribute('aria-current'), 'page');
});

test('skip link and keyboard navigation move focus to main with a visible indicator', async t => {
  const page = await open(t, '/product/yx1-earphones', 375);
  const main = page.locator('main');
  async function assertMainFocus() {
    await page.locator('main:focus-visible').waitFor();
    const style = await main.evaluate(el => {
      const computed = getComputedStyle(el);
      return { style: computed.outlineStyle, width: computed.outlineWidth, offset: computed.outlineOffset };
    });
    assert.deepEqual(style, { style: 'solid', width: '3px', offset: '-3px' });
  }
  await page.keyboard.press('Tab');
  assert.equal(await page.getByRole('link', { name: 'Skip to main content' }).evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Enter');
  await assertMainFocus();

  await addEarphones(page);
  await page.getByRole('button', { name: 'Open navigation' }).focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('dialog', { name: 'Menu' });
  await menu.getByRole('link', { name: 'Headphones' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { level: 1, name: /^headphones$/i }).waitFor();
  await menu.waitFor({ state: 'hidden' });
  await assertMainFocus();

  await page.getByRole('button', { name: 'Open cart, 1 item' }).focus();
  await page.keyboard.press('Enter');
  const cart = page.getByRole('dialog', { name: 'Cart (1)' });
  await cart.getByRole('link', { name: 'Checkout', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { level: 1, name: 'Checkout', exact: true }).waitFor();
  await cart.waitFor({ state: 'hidden' });
  await assertMainFocus();
});

test('cart persists, shipping and VAT match WordPress, dummy checkout validates without charging', async t => {
  const page = await open(t, '/product/yx1-earphones');
  await addEarphones(page);
  await page.reload();
  await page.getByRole('button', { name: 'Open cart, 1 item' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Increase quantity of YX1 Wireless Earphones' }).click();
  await page.getByRole('link', { name: 'View cart' }).click();
  await page.getByRole('heading', { name: 'Cart', level: 1 }).waitFor();
  assert.match(await page.locator('.grand-total').innerText(), /\$1,487\.60/);
  await page.getByRole('link', { name: 'Proceed to checkout' }).click();
  await page.getByRole('heading', { name: 'Checkout', level: 1 }).waitFor();
  await page.getByRole('button', { name: 'Simulate payment with PayPal' }).click();
  assert.equal(await page.getByLabel('Full name').getAttribute('aria-invalid'), 'true');
  assert.equal(await page.getByRole('alert').isVisible(), true);
  for (const [label, value] of [['Full name', 'Demo User'], ['Email address', 'demo@example.com'], ['Phone number', '2025550136'], ['Street address', '123 Demo Street'], ['ZIP / postal code', '10001'], ['City', 'New York'], ['Country / region', 'United States']]) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  await page.getByRole('button', { name: 'Simulate payment with PayPal' }).click();
  await page.getByRole('heading', { name: 'Thank you for your order' }).waitFor();
  assert.match(await page.locator('.confirmation-panel').innerText(), /No payment was processed/);
  assert.match(await page.locator('.confirmation-panel').innerText(), /\$1,487\.60/);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('audiophile.cart.v1'))), {});
  assert.equal(await page.evaluate(() => Object.values(localStorage).some(value => value.includes('demo@example.com'))), false);
});

test('axe WCAG A/AA audit across storefront, cart and checkout', async t => {
  const page = await open(t, '/');
  const audit = async (label) => {
    await page.addScriptTag({ content: axe.source });
    const result = await page.evaluate(() => window.axe.run({ runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }));
    assert.deepEqual(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), [], label);
  };
  await audit('home');
  for (const route of ['/store', '/category/speakers', '/product/yx1-earphones']) {
    await page.goto(`${url}#${route}`);
    await page.locator('main h1').waitFor();
    await audit(route);
  }
  await addEarphones(page);
  await page.getByRole('button', { name: 'Open cart, 1 item' }).click();
  await audit('cart drawer');
  await page.getByRole('link', { name: 'View cart' }).click();
  await audit('cart page');
  await page.getByRole('link', { name: 'Proceed to checkout' }).click();
  await audit('checkout');
  await page.getByRole('button', { name: 'Simulate payment with PayPal' }).click();
  await audit('checkout validation');
});
