import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export function NotFound() {
  useEffect(() => { document.title = 'Page not found | Audiophile'; }, []);
  return <section className="container empty-state not-found"><h1>Page not found</h1><p>The page you requested is not available.</p><Link className="button" to="/">Back to home</Link></section>;
}
