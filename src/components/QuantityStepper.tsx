"use client";

type Props = {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
};

/** عدّاد عدد الكراتين مع حد أدنى 1 وحد أقصى هو المخزون */
export function QuantityStepper({ value, min = 1, max, onChange, label = "عدد الكراتين" }: Props) {
  const clamp = (v: number) => Math.min(Math.max(min, v), Math.max(min, max));

  return (
    <div className="inline-flex items-center overflow-hidden rounded-xl border border-sand-200 bg-white">
      <button
        type="button"
        aria-label="إنقاص كرتون"
        disabled={value <= min}
        onClick={() => onChange(clamp(value - 1))}
        className="px-4 py-2.5 text-xl font-black text-ink-700 transition-colors hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        −
      </button>
      <input
        type="number"
        inputMode="numeric"
        aria-label={label}
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const parsed = Number.parseInt(e.target.value, 10);
          if (!Number.isNaN(parsed)) onChange(clamp(parsed));
        }}
        className="w-16 border-x border-sand-200 py-2.5 text-center text-lg font-extrabold text-ink-900 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label="زيادة كرتون"
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1))}
        className="px-4 py-2.5 text-xl font-black text-ink-700 transition-colors hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
