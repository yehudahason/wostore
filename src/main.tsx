import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { CartProvider } from './CartProvider';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <HashRouter>
    <CartProvider><App /></CartProvider>
  </HashRouter>,
);
