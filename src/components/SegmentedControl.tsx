import type { ReactNode } from 'react';

interface Option<T> {
  value: T;
  label: ReactNode;
}

interface SegmentedControlProps<T extends string | number> {
  options: Array<Option<T>>;
  value: T;
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
  className = '',
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`grid gap-2 ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`tap flex min-h-14 items-center justify-center rounded-2xl border px-2 py-2 font-display text-sm font-bold transition duration-150 ${
              selected
                ? 'border-transparent bg-accent-gradient text-white shadow-[0_10px_28px_rgba(94,110,255,0.3)]'
                : 'border-line bg-white/4 text-muted hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
