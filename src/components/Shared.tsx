import { Link } from 'react-router-dom';
import { asset, categories, responsiveAsset, type ResponsiveImage } from '../catalog';

export function Picture({ image, alt, className, eager = false }: {
  image: ResponsiveImage; alt: string; className?: string; eager?: boolean;
}) {
  return <picture className={className}>
    <source media="(max-width: 599px)" srcSet={asset(image.mobile)} />
    <source media="(max-width: 899px)" srcSet={asset(image.tablet)} />
    <img src={asset(image.desktop)} alt={alt} loading={eager ? 'eager' : 'lazy'} />
  </picture>;
}

export function ProductLink({ slug, variant = '', name }: { slug: string; variant?: string; name?: string }) {
  return <Link className={`button ${variant}`} to={`/product/${slug}`} aria-label={name ? `See product: ${name}` : undefined}>See product</Link>;
}

export function CategoryCards({ onNavigate }: { onNavigate?: () => void }) {
  return <nav className="category-cards" aria-label="Shop by category">
    {categories.map(category => <Link className="category-card" key={category} to={`/category/${category}`} onClick={onNavigate}>
      <img src={asset(`assets/shared/desktop/image-category-thumbnail-${category}.png`)} alt="" />
      <span className="category-name">{category}</span>
      <span className="shop-link">Shop <img src={asset('assets/shared/desktop/icon-arrow-right.svg')} alt="" /></span>
    </Link>)}
  </nav>;
}

export function About() {
  return <section className="about">
    <div>
      <h2>Bringing you the <span className="accent">best</span> audio gear</h2>
      <p>Located at the heart of New York City, Audiophile is the premier store for high end headphones, earphones, speakers, and audio accessories. We have a large showroom and luxury demonstration rooms available for you to browse and experience a wide range of our products. Stop by our store to meet some of the fantastic people who make Audiophile the best place to buy your portable audio equipment.</p>
    </div>
    <Picture image={responsiveAsset('shared', 'image-best-gear.jpg')} alt="A listener enjoying music with Audiophile headphones" />
  </section>;
}

export function BackLink({ to = '/store', children = 'Go back' }: { to?: string; children?: string }) {
  return <Link className="back-link" to={to}>{children}</Link>;
}

export function EmptyCart() {
  return <div className="empty-state"><p>Your cart is empty.</p><Link className="button" to="/store">Browse the store</Link></div>;
}
