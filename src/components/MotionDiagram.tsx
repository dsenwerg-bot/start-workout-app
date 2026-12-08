import type { MovementPattern } from '@/types';

interface MotionDiagramProps {
  pattern: MovementPattern | string;
  className?: string;
}

interface Diagram {
  label: string;
  body: string[];
  arrow: string;
}

const DIAGRAMS: Record<MovementPattern, Diagram> = {
  squat: {
    label: 'Приседание',
    body: ['M62 26a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M72 36v34', 'M72 44 52 60', 'M72 44 92 60', 'M72 70 56 100', 'M72 70 88 100'],
    arrow: 'M112 34v44m-6-8 6 8 6-8',
  },
  lunge: {
    label: 'Выпад',
    body: ['M62 26a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M72 36v36', 'M72 44 52 58', 'M72 44 92 54', 'M72 72 46 96', 'M72 72 98 96'],
    arrow: 'M110 40h44m-8-6 8 6-8 6',
  },
  hinge: {
    label: 'Наклон/тяга',
    body: ['M46 40a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M56 50 96 64', 'M62 54 48 78', 'M92 63 112 72', 'M96 64 84 100', 'M96 64 110 98'],
    arrow: 'M122 46v44m-6-8 6 8 6-8',
  },
  push_h: {
    label: 'Жим горизонтально',
    body: ['M42 52a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M52 62v44', 'M52 68 76 62', 'M76 62 76 88', 'M52 106 34 116', 'M52 106 70 116'],
    arrow: 'M86 62h44m-8-6 8 6-8 6',
  },
  push_v: {
    label: 'Жим вверх',
    body: ['M62 66a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M72 76v30', 'M72 80 54 52', 'M72 80 90 52', 'M72 106 56 116', 'M72 106 88 116'],
    arrow: 'M120 66V26m-6 8 6-8 6 8',
  },
  pull_h: {
    label: 'Тяга горизонтально',
    body: ['M52 52a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M62 62v44', 'M62 68 88 68', 'M88 68 88 90', 'M62 106 44 116', 'M62 106 80 116'],
    arrow: 'M134 70H90m8-6-8 6 8 6',
  },
  pull_v: {
    label: 'Подтягивание',
    body: ['M72 84a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M82 94v18', 'M82 96 60 68', 'M82 96 104 68', 'M82 112 66 118', 'M82 112 98 118', 'M48 24h68'],
    arrow: 'M130 84V44m-6 8 6-8 6 8',
  },
  core: {
    label: 'Планка/кор',
    body: ['M40 70a9 9 0 1 0 18 0a9 9 0 1 0-18 0', 'M50 78 96 88', 'M52 82 40 104', 'M96 88 120 104', 'M96 88 112 72'],
    arrow: 'M126 60v30m-6-8 6 8 6-8',
  },
  arms: {
    label: 'Руки',
    body: ['M62 60a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M72 70v36', 'M72 76 48 62', 'M72 76 96 62', 'M72 106 58 116', 'M72 106 86 116'],
    arrow: 'M110 62a16 16 0 1 1-14-22m-2-8v10h10',
  },
  shoulders: {
    label: 'Плечи',
    body: ['M62 66a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M72 76v30', 'M72 80 48 52', 'M72 80 96 52', 'M72 106 56 116', 'M72 106 88 116'],
    arrow: 'M110 46a18 18 0 0 1 12 30m2-10-2 10-10-2',
  },
  calves: {
    label: 'Икры',
    body: ['M62 26a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M72 36v50', 'M72 86 56 114', 'M72 86 88 114', 'M56 114h16'],
    arrow: 'M112 60v34m-6-8 6 8 6-8',
  },
  cardio: {
    label: 'Кардио',
    body: ['M72 26a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M82 36v30', 'M82 42 62 58', 'M82 42 102 58', 'M82 66 64 92', 'M82 66 100 92'],
    arrow: 'M120 30c12 14 12 40 0 54m-6-44 6-10 6 10',
  },
};

/** Наглядная схема движения: иллюстрация паттерна, а не фото конкретного упражнения. */
export function MotionDiagram({ pattern, className = '' }: MotionDiagramProps) {
  const diagram = DIAGRAMS[pattern as MovementPattern];
  const label = diagram?.label ?? 'Упражнение';
  const body = diagram?.body ?? [];
  const arrow = diagram?.arrow ?? '';

  return (
    <div className={`rounded-2xl border border-line bg-white/[0.03] p-2 ${className}`}>
      <svg
        viewBox="0 0 200 124"
        className="mx-auto h-auto w-full max-w-[260px]"
        role="img"
        aria-label={`Схема движения: ${label}`}
      >
        <g
          fill="none"
          stroke="#35E0D0"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {body.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
        {arrow ? (
          <path
            d={arrow}
            fill="none"
            stroke="#7C5CFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-pulse"
          />
        ) : null}
      </svg>
      <p className="mt-1 text-center text-[11px] font-semibold text-muted">{label}</p>
    </div>
  );
}
