import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { findProduct, relatedProducts, type Product } from '../catalog';
import { MAX_QUANTITY, money } from '../cart';
import { useCart } from '../CartProvider';
import { About, BackLink, CategoryCards, Picture, ProductLink } from '../components/Shared';
import { Quantity } from '../components/Quantity';
import { NotFound } from './NotFound';

function ProductDetails({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const { add, cart } = useCart();
  const available = MAX_QUANTITY - (cart[product.slug] ?? 0);
  const effectiveQuantity = Math.max(1, Math.min(quantity, available));
  useEffect(() => { document.title = `${product.name} | Audiophile`; }, [product.name]);

  return <div className="container product-content">
    <BackLink to={`/category/${product.category}`} />
    <section className="product-detail">
      <Picture className="main-product-image" image={product.image} alt={product.name} eager />
      <div className="product-copy">
        {product.new && <p className="overline accent">New product</p>}
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <p className="price">{money(product.price * 100)}</p>
        <div className="purchase-controls">
          <Quantity value={effectiveQuantity} max={Math.max(1, available)} onChange={setQuantity} name={product.name} />
          <button className="button" disabled={available === 0} onClick={() => {
            add(product.slug, effectiveQuantity);
            setMessage(`Added ${effectiveQuantity} × ${product.name} to your cart.`);
            setQuantity(1);
          }}>{available === 0 ? 'Cart limit reached' : 'Add to cart'}</button>
        </div>
        <p className="purchase-status" role="status">{message}</p>
      </div>
    </section>
    <section className="product-information" aria-label="Product information">
      <div className="features"><h2>Features</h2>{product.features.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      <div className="box-contents"><h2>In the box</h2><ul>{product.includes.map(({ quantity, item }) => <li key={item}><strong className="accent">{quantity}×</strong>{item}</li>)}</ul></div>
    </section>
    <section className="product-gallery" aria-label={`${product.name} gallery`}>
      <Picture image={product.gallery.first} alt={`${product.name}, detail view 1`} />
      <Picture image={product.gallery.second} alt={`${product.name}, detail view 2`} />
      <Picture image={product.gallery.third} alt={`${product.name}, detail view 3`} />
    </section>
    <section className="related-products">
      <h2>You may also like</h2>
      <div className="products-grid">
        {relatedProducts(product.slug).map(item => <article className="product-card" key={item.slug}>
          <Picture image={item.image} alt={item.name} />
          <h3>{item.name}</h3>
          <p className="price">{money(item.price * 100)}</p>
          <ProductLink slug={item.slug} name={item.name} />
        </article>)}
      </div>
    </section>
    <CategoryCards />
    <About />
  </div>;
}

export function ProductPage() {
  const { slug } = useParams();
  const product = findProduct(slug ?? '');
  return product ? <ProductDetails key={product.slug} product={product} /> : <NotFound />;
}
