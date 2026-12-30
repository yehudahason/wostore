# Frontend Mentor - Audiophile e-commerce website solution

This is my solution to the [Audiophile e-commerce website challenge](https://www.frontendmentor.io/challenges/audiophile-ecommerce-website-C8cuSd_wx). I built the same storefront twice: first with WordPress and WooCommerce, then with React.

## Overview

### The challenge

Users can:

- Browse responsive category pages and six product detail pages.
- View product galleries, specifications and related products.
- Add, remove and update quantities in the cart.
- Complete checkout with form validation, accurate totals and order confirmation.
- Keep their cart after refreshing the page.

Both versions use $50 shipping per order and 20% VAT on the product subtotal.

### Screenshot

![Audiophile WordPress storefront](./au2.png)

### Links

- [Solution repository](https://github.com/yehudahason/wostore)
- [Live WordPress store](https://wostore.pitron-halomot.org/)

## My process

### Built with

- **WordPress:** Gutenberg block editor, WooCommerce, PayPal Sandbox, Docker, MySQL and Nginx. The original layout was built without custom CSS or JavaScript.
- **React:** React, Vite, TypeScript, React Router, responsive CSS, local storage, Vitest, Playwright and axe-core.

The React version follows the original WordPress storefront design and includes keyboard navigation, screen-reader support and a simulated checkout with a dummy PayPal button. No real payments are processed.

### What I learned

Building both versions provided a practical comparison between a CMS-based e-commerce platform and a standalone frontend with custom cart state, validation and accessibility testing.

### AI collaboration

ChatGPT assisted with React implementation, accessibility improvements, testing and debugging.

## Local development

**React:**

```bash
npm ci
npm run dev
```

**Tests:**

```bash
npm test
npx playwright install chromium
npm run test:browser
```

**WordPress:** Copy `.env.example` to `.env`, set your database passwords, then run `docker compose up -d`. See the [WordPress setup and restoration guide](./docs/wordpress.md) to reproduce the configured store.

## Author

Coded by [Yehuda Hason](https://github.com/yehudahason).
