import type { ButtonHTMLAttributes } from 'react';

interface GradientButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  glow?: boolean;
}

export function GradientButton({
  className = '',
  glow = true,
  children,
  ...props
}: GradientButtonProps) {
  return (
    <button
      className={`tap inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-accent-gradient px-6 font-display text-base font-bold text-white transition duration-200 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none ${
        glow ? 'shadow-[0_14px_40px_rgba(94,110,255,0.38)]' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
