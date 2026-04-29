"use client";

type QuantityPickerProps = {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
};

export function QuantityPicker({ value, min = 1, max = 99, onChange }: QuantityPickerProps) {
  return (
    <div className="quantity-picker">
      <button aria-label="Decrease quantity" type="button" onClick={() => onChange(Math.max(min, value - 1))}>
        -
      </button>
      <span>{value}</span>
      <button aria-label="Increase quantity" type="button" onClick={() => onChange(Math.min(max, value + 1))}>
        +
      </button>
    </div>
  );
}

