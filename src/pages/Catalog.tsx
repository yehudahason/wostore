import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { categories, categoryProducts, products, type Category, type Product } from '../catalog';
import { money, MAX_QUANTITY } from '../cart';
import { useCart } from '../CartProvider';
import { About, CategoryCards, Picture, ProductLink } from '../components/Shared';
import { NotFound } from './NotFound';

function CategoryListing({ category }: { category: Category }) {
  useEffect(() => { document.title = `${category[0]?.toUpperCase()}${category.slice(1)} | Audiophile`; }, [category]);
  return <>
    <div className="page-banner"><h1>{category}</h1></div>
    <div className="container category-content">
      <div className="category-products">
        {categoryProducts(category).map((product, index) => <section className={`product-preview ${index % 2 ? 'reverse' : ''}`} key={product.slug}>
          <Picture image={product.categoryImage} alt={product.name} eager={index === 0} />
          <div className="product-copy">
            {product.new && <p className="overline accent">New product</p>}
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <ProductLink slug={product.slug} name={product.name} />
          </div>
        </section>)}
      </div>
      <CategoryCards />
      <About />
    </div>
  </>;
}

export function CategoryPage() {
  const { category } = useParams();
  if (!categories.includes(category as Category)) return <NotFound />;
  return <CategoryListing category={category as Category} />;
}

export function ProductCard({ product }: { product: Product }) {
  const { add, cart } = useCart();
  const atLimit = (cart[product.slug] ?? 0) >= MAX_QUANTITY;
  return <article className="product-card">
    <Link to={`/product/${product.slug}`} className="product-card-link">
      <Picture image={product.image} alt="" />
      <h3>{product.name}</h3>
    </Link>
    <p className="price">{money(product.price * 100)}</p>
    <button className="button" type="button" disabled={atLimit} onClick={() => add(product.slug, 1)} aria-label={`Add ${product.name} to cart`}>{atLimit ? 'Cart limit reached' : 'Add to cart'}</button>
  </article>;
}

export function Store() {
  const [params, setParams] = useSearchParams();
  const requestedCategory = params.get('category');
  const category = requestedCategory && categories.includes(requestedCategory as Category) ? requestedCategory : 'all';
  const requestedSort = params.get('sort');
  const sort = requestedSort === 'price-asc' || requestedSort === 'price-desc' ? requestedSort : 'name';
  const shown = products.filter(product => category === 'all' || product.category === category).sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    return a.name.localeCompare(b.name);
  });
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next);
  }
  useEffect(() => { document.title = 'Store | Audiophile'; }, []);
  return <>
    <div className="page-banner"><h1>Store</h1></div>
    <div className="container store-content">
      <div className="store-toolbar">
        <p role="status">Showing {shown.length} {shown.length === 1 ? 'product' : 'products'}</p>
        <div className="store-filters">
          <label>Category<select value={category} onChange={event => update('category', event.target.value)}>
            <option value="all">All products</option>
            {categories.map(name => <option key={name} value={name}>{name[0]?.toUpperCase()}{name.slice(1)}</option>)}
          </select></label>
          <label>Sort by<select value={sort} onChange={event => update('sort', event.target.value)}>
            <option value="name">Name</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option>
          </select></label>
        </div>
      </div>
      <section aria-label="Products" className="products-grid">
        {shown.map(product => <ProductCard key={product.slug} product={product} />)}
      </section>
      {!shown.length && <p>No products match this category.</p>}
      <About />
    </div>
  </>;
}
