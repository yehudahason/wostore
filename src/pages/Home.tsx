import { useEffect } from 'react';
import { asset, responsiveAsset } from '../catalog';
import { About, CategoryCards, Picture, ProductLink } from '../components/Shared';

export function Home() {
  useEffect(() => { document.title = 'Audiophile | Premium audio gear'; }, []);
  return <>
    <section className="hero">
      <picture className="hero-image" aria-hidden="true">
        <source media="(max-width: 599px)" srcSet={asset('assets/home/mobile/image-header.jpg')} />
        <source media="(max-width: 899px)" srcSet={asset('assets/home/tablet/image-header.jpg')} />
        <img src={asset('assets/home/desktop/image-hero.jpg')} alt="" fetchPriority="high" />
      </picture>
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="overline">New product</p>
          <h1>XX99 Mark II<br />Headphones</h1>
          <p className="hero-description">Experience natural, lifelike audio and exceptional build quality made for the passionate music enthusiast.</p>
          <ProductLink slug="xx99-mark-two-headphones" name="XX99 Mark II Headphones" />
        </div>
      </div>
    </section>
    <div className="container home-content">
      <CategoryCards />
      <section className="featured-products" aria-label="Featured products">
        <article className="zx9-feature">
          <Picture image={responsiveAsset('home', 'image-speaker-zx9.png')} alt="ZX9 speaker" />
          <div className="feature-copy">
            <h2>ZX9<br />Speaker</h2>
            <p>Upgrade to premium speakers that are phenomenally built to deliver truly remarkable sound.</p>
            <ProductLink slug="zx9-speaker" name="ZX9 Speaker" variant="black" />
          </div>
        </article>
        <article className="zx7-feature">
          <Picture image={responsiveAsset('home', 'image-speaker-zx7.jpg')} alt="" />
          <div className="feature-copy"><h2>ZX7 Speaker</h2><ProductLink slug="zx7-speaker" name="ZX7 Speaker" variant="outline" /></div>
        </article>
        <article className="yx1-feature">
          <Picture image={responsiveAsset('home', 'image-earphones-yx1.jpg')} alt="YX1 wireless earphones" />
          <div className="feature-copy"><h2>YX1 Earphones</h2><ProductLink slug="yx1-earphones" name="YX1 Wireless Earphones" variant="outline" /></div>
        </article>
      </section>
      <About />
    </div>
  </>;
}
