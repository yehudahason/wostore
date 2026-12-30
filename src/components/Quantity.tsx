import { MAX_QUANTITY } from '../cart';

export function Quantity({ value, onChange, name, min = 1, max = MAX_QUANTITY }: {
  value: number; onChange: (value: number) => void; name: string; min?: number; max?: number;
}) {
  return <div className="quantity" role="group" aria-label={`Quantity of ${name}`}>
    <button type="button" aria-label={`Decrease quantity of ${name}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
    <output aria-label={`Quantity of ${name}`}>{value}</output>
    <button type="button" aria-label={`Increase quantity of ${name}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
  </div>;
}
