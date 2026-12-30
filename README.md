# Audiophile e-commerce website

![Audiophile e-commerce website](./au2.png)

Two implementations of the [Frontend Mentor Audiophile e-commerce website challenge](https://www.frontendmentor.io/challenges/audiophile-ecommerce-website-C8cuSd_wx): the original WordPress / Gutenberg storefront and a standalone React, Vite and TypeScript storefront that follows the same design and catalog.

[View the original WordPress store](https://wostore.pitron-halomot.org/)

## React storefront

The React version runs independently of WordPress and MySQL. It preserves the dark header, Store navigation, featured products, category pages, six product detail pages, responsive imagery, original catalog prices, WooCommerce upsells, and footer credit.

- React 19, Vite, TypeScript, React Router, and responsive CSS.
- Local challenge images and Manrope font (no external asset requests).
- Filterable, sortable Store page, product specifications, box contents, galleries, and related products.
- Cart dialog, quantity controls, cart page, and cart persistence in local storage.
- Accessible navigation, native dialogs, form labels, error feedback, keyboard focus management, and screen-reader announcements.
- Checkout uses a **dummy PayPal button**: validation and an order confirmation are simulated locally. No payments are collected, no order is transmitted, no confirmation email is sent, and billing details are not persisted.
- The original demo pricing rules are retained: $50 shipping per non-empty order, plus 20% VAT on the subtotal.

### Run locally

Use Node.js 24 (or a compatible current Node.js release).

```bash
npm ci
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173). The React app uses hash routing and relative asset paths, so the production build can be served on a static host or under a subdirectory without configuring server-side routes.

```bash
npm run build     # TypeScript check and production build
npm run preview   # Preview dist/
npm test          # Vitest unit and DOM component tests
npx playwright install chromium
npm run test:browser  # Playwright flows and axe accessibility audits
```

### React project structure

- `src/catalog.ts` and `src/products.json` — local product catalog and WooCommerce-style recommendations.
- `src/cart.ts` and `src/CartProvider.tsx` — typed cart, storage, quantities, totals.
- `src/components/` — reusable storefront, navigation, modal, and cart components.
- `src/pages/` — home, store, categories, product details, cart, checkout, and not-found pages.
- `src/styles.css` — responsive design with contrast-aware colors.
- `public/assets/` — supplied challenge assets and locally hosted Manrope (OFL 1.1).
- `src/*.test.*` and `tests/browser/` — unit, component, and browser tests.

The original WordPress setup, theme, and backups remain separate and unchanged.

---

## Original WordPress implementation

The original WordPress storefront uses Gutenberg layouts without additional custom CSS or JavaScript. Its live PayPal sandbox integration is independent of the React demo.

## Store features

- Six products across headphones, speakers, and earphones
- Product galleries, specifications, and box contents
- WooCommerce cart and checkout with PayPal Payments

## WordPress local setup

Docker Compose runs WordPress with PHP-FPM, MySQL, and Nginx.

1. If you don’t already have a `.env` file, run `cp .env.example .env` from the project root.
2. Set non-empty, unique `MYSQL_ROOT_PASSWORD` and `MYSQL_PASSWORD` values in `.env`. Never commit `.env`.
3. Set `WP_PORT=8082` in the same file to use the port below.
4. Run `docker compose config --quiet`, then `docker compose up -d` and open [localhost:8082](http://localhost:8082).

The database health check verifies an authenticated connection to the WordPress database.
The optional image variables in `.env.example` allow tested tags or digests to be pinned without changing Compose.

Fresh volumes start a new WordPress installation. To reproduce the configured store,
restore the WordPress files and database from backup and update the site URLs for localhost.

## Exports and backups

- `theme/ipsum/` is the exported, customized Gutenberg block theme, including the shared header, footer, product templates and global styles. It retains the upstream theme's license and attribution.
- To install it on a separate WordPress 7.2+ instance, zip the `theme/ipsum/` directory, upload it under **Appearance → Themes → Add Theme → Upload Theme**, and activate it. On the existing store, continue editing through Gutenberg and re-export after changes.
- A theme export alone does not include the page content, products, media, or WooCommerce configuration.
- Export pages using **Tools → Export** and products using **Products → Export**. Keep exports private until you have checked them for private data and licensed assets.
- The local `backups/pages-2026-12-27.xml` and `backups/products-2026-12-27.csv` exports capture the updated pages and six products, including their upsells. These files are ignored by Git and are not included when cloning the repository.
- For a full restore, keep a private MySQL dump and a backup of the `wp_data` volume from the same maintenance window. Store them outside Git (for example, in the ignored `backups/` directory).
- Restore into a separate test environment first. Use a serialization-aware WordPress URL replacement tool for any domain change, then verify the pages, product images and sandbox checkout. Do not delete the existing Docker volumes to test a restore.

For a public deployment behind a reverse proxy, check that the WordPress and Site addresses use the public HTTPS URL, and that redirects do not expose an internal Docker host port.

## Project files

- `docker-compose.yml` defines the three services and their persistent volumes.
- `nginx.conf` routes WordPress requests to PHP-FPM and serves static assets.
- `php-uploads.ini` configures PHP upload limits.
- `theme/ipsum/` contains the exported block theme.

## Editing the store

Use **Pages** to edit Home and the three category pages in Gutenberg.
Open **Appearance → Editor** to update the shared header, footer, and Single Product template.
Manage prices, stock, and galleries under **Products** in WooCommerce.
The Single Product template uses a native Upsells product collection, showing up to three recommendations configured under **Product data → Linked Products → Upsells**.

Keep the original orange (`#d87d4a`) for large decorative surfaces and use the darker orange (`#ad562d`) behind normal-sized white button text for contrast. The layout and typography remain managed as Gutenberg blocks.

## Testing WordPress checkout

Use PayPal Sandbox for test payments. The demo charges $50 shipping per order
and applies 20% VAT to the product subtotal. One $599 item should total $768.80.
Increase the quantity to two and verify that the total is $1,487.60 with shipping charged once.

Author- [Yehuda Hason](https://github.com/yehudahason)
