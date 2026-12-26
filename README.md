# Audiophile

A WordPress storefront built for the [Frontend Mentor Audiophile challenge](https://www.frontendmentor.io/challenges/audiophile-ecommerce-website-C8cuSd_wx).
I built the responsive layouts in Gutenberg without adding custom CSS or JavaScript.

[View the store](https://wostore.pitron-halomot.org/) · [Yehuda Hason](https://github.com/yehudahason)

## Store features

- Six products across headphones, speakers, and earphones
- Product galleries, specifications, and box contents
- WooCommerce cart and checkout with PayPal Payments

## Local setup

Docker Compose runs WordPress with PHP-FPM, MySQL, and Nginx.

1. Set `MYSQL_ROOT_PASSWORD` and `MYSQL_PASSWORD` in a local `.env` file.
2. Set `WP_PORT=8082` in the same file to use the port below.
3. Run `docker compose up -d` and open [localhost:8082](http://localhost:8082).

Fresh volumes start a new WordPress installation. To reproduce the configured store,
restore the WordPress files and database from backup and update the site URLs for localhost.
