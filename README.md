# Audiophile e-commerce website

A WordPress storefront built for the [Frontend Mentor Audiophile e-commerce website challenge](https://www.frontendmentor.io/challenges/audiophile-ecommerce-website-C8cuSd_wx).
I built the responsive layouts in Gutenberg without adding custom CSS or JavaScript.

[View the store](https://wostore.pitron-halomot.org/) · [Yehuda Hason](https://github.com/yehudahason)

## Store features

- Six products across headphones, speakers, and earphones
- Product galleries, specifications, and box contents
- WooCommerce cart and checkout with PayPal Payments

## Local setup

Docker Compose runs WordPress with PHP-FPM, MySQL, and Nginx.

1. If you don’t already have a `.env` file, run `cp .env.example .env` from the project root.
2. Set `MYSQL_ROOT_PASSWORD` and `MYSQL_PASSWORD` in `.env`.
3. Set `WP_PORT=8082` in the same file to use the port below.
4. Run `docker compose up -d` and open [localhost:8082](http://localhost:8082).

Fresh volumes start a new WordPress installation. To reproduce the configured store,
restore the WordPress files and database from backup and update the site URLs for localhost.

## Project files

- `docker-compose.yml` defines the three services and their persistent volumes.
- `nginx.conf` routes WordPress requests to PHP-FPM and serves static assets.
- `php-uploads.ini` configures PHP upload limits.
- `starter-code/data.json` contains the original product catalog.
- `starter-code/assets/` holds the product photography and category images.

## Editing the store

Use **Pages** to edit Home and the three category pages in Gutenberg.
Open **Appearance → Editor** to update the shared header, footer, and Single Product template.
Manage prices, stock, and galleries under **Products** in WooCommerce.

## Testing checkout

Use PayPal Sandbox for test payments. The demo charges $50 shipping per order
and applies 20% VAT to the product subtotal. One $599 item should total $768.80.
Increase the quantity to two and verify that the total is $1,487.60 with shipping charged once.
