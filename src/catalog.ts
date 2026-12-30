import productData from './products.json';

export const categories = ['headphones', 'speakers', 'earphones'] as const;
export type Category = (typeof categories)[number];

export type ResponsiveImage = { mobile: string; tablet: string; desktop: string };
export type Product = {
  id: number;
  slug: string;
  name: string;
  category: Category;
  image: ResponsiveImage;
  categoryImage: ResponsiveImage;
  new: boolean;
  price: number;
  description: string;
  features: string;
  includes: { quantity: number; item: string }[];
  gallery: { first: ResponsiveImage; second: ResponsiveImage; third: ResponsiveImage };
  others: { slug: string; name: string; image: ResponsiveImage }[];
};

export const products = productData as Product[];
export const findProduct = (slug: string) => products.find(product => product.slug === slug);
export function categoryProducts(category: Category) {
  return products.filter(product => product.category === category).sort((a, b) => b.id - a.id);
}

// Matches the upsells configured in the exported WooCommerce catalog.
const upsells: Record<string, string[]> = {
  'yx1-earphones': ['xx59-headphones', 'xx99-mark-one-headphones', 'zx9-speaker'],
  'xx59-headphones': ['xx99-mark-one-headphones', 'xx99-mark-two-headphones', 'zx9-speaker'],
  'xx99-mark-one-headphones': ['xx59-headphones', 'xx99-mark-two-headphones', 'zx9-speaker'],
  'xx99-mark-two-headphones': ['xx59-headphones', 'xx99-mark-one-headphones', 'zx9-speaker'],
  'zx7-speaker': ['xx59-headphones', 'xx99-mark-one-headphones', 'zx9-speaker'],
  'zx9-speaker': ['xx59-headphones', 'xx99-mark-one-headphones', 'zx7-speaker'],
};

export function relatedProducts(slug: string) {
  return (upsells[slug] ?? []).flatMap(id => {
    const product = findProduct(id);
    return product ? [product] : [];
  });
}

export function asset(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\.\//, '').replace(/^\//, '');
}

export function responsiveAsset(directory: string, filename: string): ResponsiveImage {
  return {
    mobile: `assets/${directory}/mobile/${filename}`,
    tablet: `assets/${directory}/tablet/${filename}`,
    desktop: `assets/${directory}/desktop/${filename}`,
  };
}
