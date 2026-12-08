import { EXERCISES } from '@/data/exercises';

interface ExerciseIllustrationProps {
  exerciseId: string;
  className?: string;
}

interface Pose {
  head: [number, number];
  spine: [number, number, number, number];
  limbs: string[];
  props?: string[];
}

interface Illustration {
  start: Pose;
  motion: Pose;
  arrows: string[];
}

const SEAT = 'M18 78h34v8H18z';
const FLOOR = 'M12 100h70';

const ILLUSTRATIONS: Record<string, Illustration> = {
  'leg-press': {
    start: {
      head: [34, 28],
      spine: [34, 36, 38, 68],
      limbs: ['M36 42 18 58', 'M38 68 58 58 70 78', 'M38 68 52 76 66 82'],
      props: [SEAT, 'M72 42v52', 'M66 82h20'],
    },
    motion: {
      head: [34, 28],
      spine: [34, 36, 38, 68],
      limbs: ['M36 42 18 58', 'M38 68 62 72 86 78', 'M38 68 60 78 84 82'],
      props: [SEAT, 'M72 42v52', 'M78 78h24'],
    },
    arrows: ['M84 52 104 70m-12-2 12 2-1-12'],
  },
  'lat-pulldown': {
    start: {
      head: [36, 34],
      spine: [36, 42, 36, 74],
      limbs: ['M36 48 16 24 36 14', 'M36 48 56 24 38 14', 'M36 74 24 96', 'M36 74 50 96'],
      props: ['M18 12h38', 'M14 12v-6', 'M60 12v-6'],
    },
    motion: {
      head: [36, 34],
      spine: [36, 42, 36, 74],
      limbs: ['M36 48 18 30 34 40', 'M36 48 54 30 38 40', 'M36 74 24 96', 'M36 74 50 96'],
      props: ['M18 40h38', 'M14 12v32', 'M60 12v32'],
    },
    arrows: ['M76 22v22m-6-7 6 7 6-7'],
  },
  'db-bench-press': {
    start: {
      head: [26, 66],
      spine: [32, 66, 70, 66],
      limbs: ['M40 64 42 46 50 40', 'M56 64 58 46 50 40', 'M70 66 88 84', 'M70 66 86 94'],
      props: ['M18 76h78', 'M28 76v20', 'M86 76v20', 'M44 36h12', 'M44 44h12'],
    },
    motion: {
      head: [26, 66],
      spine: [32, 66, 70, 66],
      limbs: ['M40 64 44 40 52 26', 'M56 64 60 40 52 26', 'M70 66 88 84', 'M70 66 86 94'],
      props: ['M18 76h78', 'M28 76v20', 'M86 76v20', 'M46 22h12', 'M46 30h12'],
    },
    arrows: ['M78 24V48m-6-7 6 7 6-7'],
  },
  plank: {
    start: {
      head: [30, 40],
      spine: [38, 46, 70, 66],
      limbs: ['M44 52 40 82 32 94', 'M70 66 96 86', 'M70 66 92 96'],
      props: [FLOOR],
    },
    motion: {
      head: [30, 32],
      spine: [38, 40, 70, 58],
      limbs: ['M44 46 40 76 32 90', 'M70 58 96 80', 'M70 58 92 90'],
      props: [FLOOR, 'M28 94h72'],
    },
    arrows: ['M52 24h32m-9-6 9 6-9 6'],
  },
  'db-rdl': {
    start: {
      head: [38, 26],
      spine: [38, 34, 38, 70],
      limbs: ['M38 44 24 72', 'M38 44 54 72', 'M38 70 28 96', 'M38 70 50 96'],
      props: ['M18 70h8', 'M50 70h8'],
    },
    motion: {
      head: [58, 38],
      spine: [58, 46, 28, 62],
      limbs: ['M52 50 44 80', 'M34 60 26 90', 'M28 62 26 96', 'M28 62 44 96'],
      props: ['M38 80h8', 'M20 90h8'],
    },
    arrows: ['M72 36q14 18 0 36m-6-28 6 28 7-27'],
  },
  'goblet-squat': {
    start: {
      head: [38, 24],
      spine: [38, 32, 38, 68],
      limbs: ['M38 42 28 62 38 54', 'M38 42 48 62 38 54', 'M38 68 26 96', 'M38 68 50 96'],
      props: ['M30 48h16v12H30z'],
    },
    motion: {
      head: [38, 46],
      spine: [38, 54, 38, 82],
      limbs: ['M38 62 24 78 38 70', 'M38 62 52 78 38 70', 'M38 82 18 96', 'M38 82 58 96'],
      props: ['M30 70h16v12H30z'],
    },
    arrows: ['M72 30v30m-6-8 6 8 6-8'],
  },
  pushup: {
    start: {
      head: [30, 58],
      spine: [38, 60, 78, 72],
      limbs: ['M46 62 44 94', 'M78 72 98 94', 'M78 72 94 96'],
      props: [FLOOR],
    },
    motion: {
      head: [30, 74],
      spine: [38, 76, 78, 82],
      limbs: ['M46 78 44 96', 'M78 82 98 96', 'M78 82 94 96'],
      props: [FLOOR],
    },
    arrows: ['M74 44v24m-6-7 6 7 6-7'],
  },
};

export function hasExerciseIllustration(exerciseId: string): boolean {
  return exerciseId in ILLUSTRATIONS;
}

function Figure({ pose, offset }: { pose: Pose; offset: number }) {
  return (
    <g transform={`translate(${offset},0)`}>
      <circle cx={pose.head[0]} cy={pose.head[1]} r="8" fill="#C7D2FE" />
      <path
        d={`M${pose.spine[0]} ${pose.spine[1]}L${pose.spine[2]} ${pose.spine[3]}`}
        stroke="#C7D2FE"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {pose.limbs.map((path) => (
        <path key={path} d={path} stroke="#C7D2FE" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
      {pose.props?.map((path) => (
        <path key={path} d={path} stroke="#35E0D0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
    </g>
  );
}

/** Пошаговая иллюстрация в стиле библиотек упражнений: старт → движение, со стрелками. */
export function ExerciseIllustration({ exerciseId, className = '' }: ExerciseIllustrationProps) {
  const illustration = ILLUSTRATIONS[exerciseId];
  if (!illustration) return null;

  const name = EXERCISES[exerciseId as keyof typeof EXERCISES]?.name ?? 'Упражнение';

  return (
    <div className={`rounded-2xl border border-line bg-white/[0.03] p-2 ${className}`}>
      <svg
        viewBox="0 0 200 108"
        className="mx-auto h-auto w-full max-w-[320px]"
        role="img"
        aria-label={`Иллюстрация техники: ${name}. Исходное положение и рабочее движение.`}
      >
        <path d="M100 8v88" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
        <Figure pose={illustration.start} offset={-6} />
        <Figure pose={illustration.motion} offset={94} />
        {illustration.arrows.map((arrow) => (
          <path
            key={arrow}
            d={arrow}
            stroke="#A78BFA"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            className="animate-pulse"
          />
        ))}
      </svg>
      <div className="mt-1 flex justify-between px-2 text-[10px] font-semibold uppercase tracking-wider text-muted">
        <span>Старт</span>
        <span>Движение</span>
      </div>
    </div>
  );
}
