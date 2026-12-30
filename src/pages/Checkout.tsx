import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../CartProvider';
import { asset } from '../catalog';
import { type Cart, money, totals } from '../cart';
import { OrderTotals, SummaryItems } from '../components/CartItems';
import { BackLink, EmptyCart } from '../components/Shared';

type Field = { name: string; label: string; autocomplete: string; type?: string; placeholder?: string; wide?: boolean; optional?: boolean };

const billing: Field[] = [
  { name: 'name', label: 'Full name', autocomplete: 'name', placeholder: 'Alex Smith' },
  { name: 'email', label: 'Email address', autocomplete: 'email', type: 'email', placeholder: 'alex@example.com' },
  { name: 'phone', label: 'Phone number', autocomplete: 'tel', type: 'tel', placeholder: '+1 202-555-0136' },
];
const shipping: Field[] = [
  { name: 'address', label: 'Street address', autocomplete: 'street-address', wide: true, placeholder: '123 Main Street' },
  { name: 'apartment', label: 'Apartment, suite, etc. (optional)', autocomplete: 'address-line2', wide: true, optional: true },
  { name: 'zip', label: 'ZIP / postal code', autocomplete: 'postal-code', placeholder: '10001' },
  { name: 'city', label: 'City', autocomplete: 'address-level2', placeholder: 'New York' },
  { name: 'country', label: 'Country / region', autocomplete: 'country-name', placeholder: 'United States' },
];

function CheckoutField({ field, error, onInput }: { field: Field; error?: string; onInput: (event: FormEvent<HTMLInputElement>) => void }) {
  const id = `checkout-${field.name}`;
  return <div className={`field ${field.wide ? 'wide' : ''}`}>
    <label htmlFor={id}>{field.label}</label>
    <input id={id} name={field.name} autoComplete={field.autocomplete} type={field.type ?? 'text'} required={!field.optional}
      placeholder={field.placeholder} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} onInput={onInput} />
    {error && <span id={`${id}-error`} className="field-error">{error}</span>}
  </div>;
}

function validationMessage(input: HTMLInputElement) {
  if (input.required && !input.value.trim()) return 'This field is required.';
  if (input.validity.typeMismatch) return 'Enter a valid email address.';
  return input.validity.valid ? '' : 'Check this value.';
}

function Confirmation({ order }: { order: Cart }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { titleRef.current?.focus(); document.title = 'Demo order confirmed | Audiophile'; }, []);
  return <section className="panel confirmation-panel">
    <img src={asset('assets/checkout/icon-order-confirmation.svg')} alt="" width="64" height="64" />
    <h1 ref={titleRef} tabIndex={-1}>Thank you for your order</h1>
    <p>This is a simulated order. No payment was processed, no email was sent and nothing will be shipped.</p>
    <div className="confirmation-summary">
      <SummaryItems cart={order} />
      <div><span>Grand total</span><strong>{money(totals(order).grandTotal)}</strong></div>
    </div>
    <Link className="button full-width" to="/">Back to home</Link>
  </section>;
}

export function Checkout() {
  const { cart, count, clear } = useCart();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<Cart | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitted = useRef(false);
  useEffect(() => { document.title = 'Checkout | Audiophile'; }, []);

  function handleInput(event: FormEvent<HTMLInputElement>) {
    if (!submitted.current) return;
    const input = event.currentTarget;
    setErrors(current => ({ ...current, [input.name]: validationMessage(input) }));
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!count) return;
    submitted.current = true;
    const inputs = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>('input'));
    const invalid = inputs.map(input => ({ input, message: validationMessage(input) })).filter(({ message }) => message);
    setErrors(Object.fromEntries(invalid.map(({ input, message }) => [input.name, message])));
    if (invalid.length) {
      requestAnimationFrame(() => invalid[0]?.input.focus());
      return;
    }
    setOrder({ ...cart });
    clear();
  }

  if (order) return <div className="container checkout-container"><Confirmation order={order} /></div>;
  if (!count) return <div className="container checkout-container"><BackLink /><h1 className="page-heading">Checkout</h1><div className="panel"><EmptyCart /></div></div>;
  return <div className="container checkout-container">
    <BackLink to="/cart">Return to cart</BackLink>
    <form className="checkout-layout" ref={formRef} onSubmit={submit} noValidate>
      <section className="panel checkout-form" aria-labelledby="checkout-heading">
        <h1 id="checkout-heading">Checkout</h1>
        <p className="muted">Demo checkout. Use fictional billing details; no data is sent to a server.</p>
        {Object.values(errors).some(Boolean) && <p className="error-summary" role="alert">Please correct the highlighted fields before continuing.</p>}
        <fieldset>
          <legend>Billing details</legend>
          <div className="field-grid">{billing.map(field => <CheckoutField key={field.name} field={field} error={errors[field.name]} onInput={handleInput} />)}</div>
        </fieldset>
        <fieldset>
          <legend>Shipping information</legend>
          <div className="field-grid">{shipping.map(field => <CheckoutField key={field.name} field={field} error={errors[field.name]} onInput={handleInput} />)}</div>
        </fieldset>
        <fieldset>
          <legend>Payment method</legend>
          <div className="payment-method">
            <strong>PayPal (demo)</strong>
            <p>Simulate the PayPal checkout used in the WordPress store. No PayPal account or payment information is required.</p>
          </div>
        </fieldset>
      </section>
      <aside className="panel summary-panel" aria-labelledby="summary-heading">
        <h2 id="summary-heading">Summary</h2>
        <SummaryItems cart={cart} />
        <OrderTotals cart={cart} />
        <button type="submit" className="paypal-button" aria-label="Simulate payment with PayPal">PayPal <span>Demo</span></button>
        <p className="demo-note">No real payments are processed.</p>
      </aside>
    </form>
  </div>;
}
