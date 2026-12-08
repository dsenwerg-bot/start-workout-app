interface StepperProps {
  current: number;
  total: number;
  className?: string;
}

export function Stepper({ current, total, className = '' }: StepperProps) {
  return (
    <div
      className={`flex items-center gap-1.5 ${className}`}
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={current + 1}
      aria-label={`Шаг ${current + 1} из ${total}`}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-1.5 rounded-full transition-all duration-300 ${
            index === current
              ? 'w-6 bg-accent-gradient'
              : index < current
                ? 'w-1.5 bg-cyan/70'
                : 'w-1.5 bg-white/15'
          }`}
        />
      ))}
    </div>
  );
}
