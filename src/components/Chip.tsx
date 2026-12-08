import type { ButtonHTMLAttributes } from 'react';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export function Chip({ selected = false, className = '', ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`tap inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition duration-150 ${
        selected
          ? 'border-transparent bg-accent-gradient text-white shadow-[0_8px_24px_rgba(94,110,255,0.3)]'
          : 'border-line bg-white/4 text-muted hover:text-ink'
      } ${className}`}
      {...props}
    />
  );
}
