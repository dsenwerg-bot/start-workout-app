interface PlateDiagramProps {
  className?: string;
}

/** Визуальная «тарелка» по Harvard Healthy Eating Plate: 1/2 овощи и фрукты, 1/4 злаки, 1/4 белок. */
export function PlateDiagram({ className = '' }: PlateDiagramProps) {
  return (
    <div className={className}>
      <svg
        viewBox="0 0 120 120"
        className="mx-auto h-auto w-full max-w-[180px]"
        role="img"
        aria-label="Тарелка питания: половина овощей и фруктов, четверть цельных злаков, четверть белка"
      >
        <circle cx="60" cy="60" r="56" fill="#12131A" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
        <path d="M60 60 L60 4 A56 56 0 0 0 60 116 Z" fill="#35E0D0" />
        <path d="M60 60 L60 4 A56 56 0 0 1 116 60 Z" fill="#7C5CFF" />
        <path d="M60 60 L116 60 A56 56 0 0 1 60 116 Z" fill="#4E8CFF" />
        <circle cx="60" cy="60" r="4" fill="#12131A" />
      </svg>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-muted">
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-cyan" /> ½ овощи и фрукты
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-violet" /> ¼ цельные злаки
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#4E8CFF]" /> ¼ белок
        </li>
      </ul>
    </div>
  );
}
