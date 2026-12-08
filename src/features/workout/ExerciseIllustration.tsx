import { EXERCISES } from '@/data/exercises';
import type { MovementPattern } from '@/types';

interface ExerciseIllustrationProps {
  exerciseId: string;
  className?: string;
}

/** Скелет фигуры в координатах одной панели (0..100 x, 0..108 y). */
interface Skeleton {
  head: [number, number];
  neck: [number, number];
  hip: [number, number];
  shoulder: [number, number];
  elbow: [number, number];
  wrist: [number, number];
  knee: [number, number];
  ankle: [number, number];
}

interface Illustration {
  start: Skeleton;
  motion: Skeleton;
  /** Оборудование / опора (рисуется бирюзовым). */
  props?: string[];
  /** Стрелки направления движения (фиолетовые). */
  arrows: string[];
}

const BODY = '#DDE3FF';
const BODY_DIM = '#8F97C9';
const EQUIP = '#35E0D0';
const ARROW = '#A78BFA';
const FLOOR = 'M8 100h84';

function line(a: [number, number], b: [number, number], width: number, color: string, key: string) {
  return (
    <path
      key={key}
      d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function Figure({ s, offset, props = [] }: { s: Skeleton; offset: number; props?: string[] }) {
  return (
    <g transform={`translate(${offset},0)`} data-illustration-pose>
      {props.map((p) => (
        <path
          key={p}
          d={p}
          data-equipment
          stroke={EQUIP}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
      {/* дальняя рука/нога для объёма */}
      {line(s.shoulder, [s.elbow[0] - 3, s.elbow[1] + 2], 5, BODY_DIM, 'armB')}
      {line(s.hip, [s.knee[0] - 3, s.knee[1] + 2], 6, BODY_DIM, 'legB')}
      {/* корпус */}
      {line(s.neck, s.hip, 11, BODY, 'torso')}
      {/* ближняя рука */}
      <path
        d={`M${s.shoulder[0]} ${s.shoulder[1]}L${s.elbow[0]} ${s.elbow[1]}L${s.wrist[0]} ${s.wrist[1]}`}
        stroke={BODY}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* ближняя нога */}
      <path
        d={`M${s.hip[0]} ${s.hip[1]}L${s.knee[0]} ${s.knee[1]}L${s.ankle[0]} ${s.ankle[1]}`}
        stroke={BODY}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx={s.head[0]} cy={s.head[1]} r={7.5} fill={BODY} />
    </g>
  );
}

/** Присед / гоблет-присед. */
const SQUAT: Illustration = {
  start: {
    head: [46, 18], neck: [46, 27], hip: [46, 58], shoulder: [46, 31],
    elbow: [56, 40], wrist: [64, 36], knee: [46, 79], ankle: [46, 100],
  },
  motion: {
    head: [42, 42], neck: [43, 51], hip: [38, 76], shoulder: [43, 55],
    elbow: [54, 60], wrist: [62, 56], knee: [56, 86], ankle: [46, 100],
  },
  props: [FLOOR, 'M58 32h12v10H58z', 'M56 52h12v10H56z'],
  arrows: ['M78 30v34m-6-8 6 8 6-8'],
};

/** Выпад. */
const LUNGE: Illustration = {
  start: {
    head: [48, 18], neck: [48, 27], hip: [48, 58], shoulder: [48, 31],
    elbow: [44, 46], wrist: [44, 58], knee: [48, 79], ankle: [48, 100],
  },
  motion: {
    head: [48, 30], neck: [48, 39], hip: [48, 68], shoulder: [48, 43],
    elbow: [44, 56], wrist: [44, 66], knee: [62, 84], ankle: [62, 100],
  },
  props: [FLOOR, 'M30 100h14'],
  arrows: ['M74 40v30m-6-8 6 8 6-8'],
};

/** Наклон / румынская тяга. */
const HINGE: Illustration = {
  start: {
    head: [48, 18], neck: [48, 27], hip: [48, 58], shoulder: [48, 31],
    elbow: [46, 46], wrist: [46, 60], knee: [48, 79], ankle: [48, 100],
  },
  motion: {
    head: [62, 40], neck: [58, 46], hip: [40, 60], shoulder: [56, 49],
    elbow: [54, 62], wrist: [52, 76], knee: [44, 80], ankle: [46, 100],
  },
  props: [FLOOR, 'M42 58h8', 'M48 74h8'],
  arrows: ['M74 34q12 16 0 32m-6-26 6 26 7-25'],
};

/** Горизонтальный жим (гантели лёжа). */
const PUSH_H: Illustration = {
  start: {
    head: [26, 62], neck: [33, 62], hip: [66, 62], shoulder: [38, 60],
    elbow: [40, 46], wrist: [46, 40], knee: [80, 78], ankle: [86, 96],
  },
  motion: {
    head: [26, 62], neck: [33, 62], hip: [66, 62], shoulder: [38, 60],
    elbow: [42, 40], wrist: [46, 26], knee: [80, 78], ankle: [86, 96],
  },
  props: ['M18 72h72', 'M26 72v22', 'M82 72v22', 'M40 36h12', 'M40 22h12'],
  arrows: ['M66 22v26m-6-7 6 7 6-7'],
};

/** Вертикальный жим (гантели вверх). */
const PUSH_V: Illustration = {
  start: {
    head: [48, 34], neck: [48, 43], hip: [48, 72], shoulder: [48, 47],
    elbow: [40, 40], wrist: [42, 30], knee: [48, 86], ankle: [48, 100],
  },
  motion: {
    head: [48, 34], neck: [48, 43], hip: [48, 72], shoulder: [48, 47],
    elbow: [46, 30], wrist: [48, 16], knee: [48, 86], ankle: [48, 100],
  },
  props: [FLOOR, 'M36 26h12', 'M42 12h12'],
  arrows: ['M68 16v26m-6-7 6 7 6-7'],
};

/** Горизонтальная тяга (тяга гантели в наклоне). */
const PULL_H: Illustration = {
  start: {
    head: [60, 40], neck: [56, 46], hip: [38, 60], shoulder: [54, 49],
    elbow: [52, 62], wrist: [50, 76], knee: [42, 80], ankle: [44, 100],
  },
  motion: {
    head: [60, 40], neck: [56, 46], hip: [38, 60], shoulder: [54, 49],
    elbow: [44, 56], wrist: [46, 48], knee: [42, 80], ankle: [44, 100],
  },
  props: [FLOOR, 'M46 74h8', 'M42 46h8', 'M20 70h20v6H20z'],
  arrows: ['M66 74V50m-6 7 6-7 6 7'],
};

/** Вертикальная тяга (тяга верхнего блока). */
const PULL_V: Illustration = {
  start: {
    head: [46, 36], neck: [46, 45], hip: [46, 74], shoulder: [46, 49],
    elbow: [36, 30], wrist: [34, 16], knee: [52, 88], ankle: [58, 100],
  },
  motion: {
    head: [46, 36], neck: [46, 45], hip: [46, 74], shoulder: [46, 49],
    elbow: [36, 42], wrist: [40, 50], knee: [52, 88], ankle: [58, 100],
  },
  props: ['M22 12h44', 'M20 12v-6', 'M68 12v-6', 'M22 46h44', 'M46 74h20v8H46z'],
  arrows: ['M78 20v26m-6-7 6 7 6-7'],
};

/** Кор / планка. */
const CORE: Illustration = {
  start: {
    head: [28, 52], neck: [36, 56], hip: [66, 68], shoulder: [40, 58],
    elbow: [38, 78], wrist: [34, 92], knee: [84, 82], ankle: [94, 96],
  },
  motion: {
    head: [28, 44], neck: [36, 48], hip: [66, 58], shoulder: [40, 50],
    elbow: [38, 72], wrist: [34, 90], knee: [84, 74], ankle: [94, 92],
  },
  props: [FLOOR, 'M24 96h72'],
  arrows: ['M52 26h30m-8-6 8 6-8 6'],
};

/** Руки / сгибания. */
const ARMS: Illustration = {
  start: {
    head: [48, 20], neck: [48, 29], hip: [48, 60], shoulder: [48, 33],
    elbow: [46, 48], wrist: [46, 62], knee: [48, 80], ankle: [48, 100],
  },
  motion: {
    head: [48, 20], neck: [48, 29], hip: [48, 60], shoulder: [48, 33],
    elbow: [46, 48], wrist: [52, 36], knee: [48, 80], ankle: [48, 100],
  },
  props: [FLOOR, 'M42 60h8', 'M48 32h8'],
  arrows: ['M66 58q10-14 2-26m-7 20 7-20 8 18'],
};

/** Плечи / махи. */
const SHOULDERS: Illustration = {
  start: {
    head: [48, 22], neck: [48, 31], hip: [48, 62], shoulder: [48, 35],
    elbow: [44, 50], wrist: [42, 62], knee: [48, 81], ankle: [48, 100],
  },
  motion: {
    head: [48, 22], neck: [48, 31], hip: [48, 62], shoulder: [48, 35],
    elbow: [60, 36], wrist: [72, 34], knee: [48, 81], ankle: [48, 100],
  },
  props: [FLOOR, 'M38 60h8', 'M70 30h8'],
  arrows: ['M62 56q14-8 16-22m-9 16 9-16 3 18'],
};

/** Икры / подъёмы на носки. */
const CALVES: Illustration = {
  start: {
    head: [48, 18], neck: [48, 27], hip: [48, 58], shoulder: [48, 31],
    elbow: [44, 46], wrist: [44, 58], knee: [48, 79], ankle: [48, 100],
  },
  motion: {
    head: [48, 12], neck: [48, 21], hip: [48, 52], shoulder: [48, 25],
    elbow: [44, 40], wrist: [44, 52], knee: [48, 73], ankle: [48, 92],
  },
  props: ['M30 100h36v6H30z', 'M44 92h8'],
  arrows: ['M70 40v30m-6-8 6 8 6-8'],
};

/** Кардио / ходьба. */
const CARDIO: Illustration = {
  start: {
    head: [46, 20], neck: [46, 29], hip: [46, 60], shoulder: [46, 33],
    elbow: [38, 46], wrist: [34, 56], knee: [52, 80], ankle: [58, 100],
  },
  motion: {
    head: [48, 20], neck: [48, 29], hip: [48, 60], shoulder: [48, 33],
    elbow: [56, 46], wrist: [60, 56], knee: [42, 80], ankle: [36, 100],
  },
  props: [FLOOR],
  arrows: ['M70 34q12 14 0 28m-6-22 6 22 7-21'],
};

const PATTERN_ILLUSTRATIONS: Record<MovementPattern, Illustration> = {
  squat: SQUAT,
  lunge: LUNGE,
  hinge: HINGE,
  push_h: PUSH_H,
  push_v: PUSH_V,
  pull_h: PULL_H,
  pull_v: PULL_V,
  core: CORE,
  arms: ARMS,
  shoulders: SHOULDERS,
  calves: CALVES,
  cardio: CARDIO,
};

/** Точные машины для самых частых упражнений зала. */
const EXERCISE_OVERRIDES: Record<string, Illustration> = {
  'leg-press': {
    start: {
      head: [30, 30], neck: [32, 38], hip: [36, 66], shoulder: [33, 42],
      elbow: [24, 54], wrist: [20, 62], knee: [54, 56], ankle: [66, 74],
    },
    motion: {
      head: [30, 30], neck: [32, 38], hip: [36, 66], shoulder: [33, 42],
      elbow: [24, 54], wrist: [20, 62], knee: [60, 66], ankle: [80, 72],
    },
    props: ['M18 74h26v8H18z', 'M20 40v34', 'M66 40v52', 'M60 74h24', 'M72 72h24'],
    arrows: ['M84 50l16 16m-12-2 12 2-2-12'],
  },
  'lat-pulldown': PULL_V,
  'db-bench-press': PUSH_H,
  'db-rdl': HINGE,
  'goblet-squat': SQUAT,
  plank: CORE,
  pushup: {
    start: {
      head: [26, 60], neck: [34, 62], hip: [66, 70], shoulder: [38, 64],
      elbow: [38, 80], wrist: [38, 94], knee: [84, 80], ankle: [94, 94],
    },
    motion: {
      head: [26, 74], neck: [34, 76], hip: [66, 80], shoulder: [38, 78],
      elbow: [30, 86], wrist: [38, 94], knee: [84, 86], ankle: [94, 94],
    },
    props: [FLOOR],
    arrows: ['M60 40v26m-6-7 6 7 6-7'],
  },
};

export function hasExerciseIllustration(exerciseId: string): boolean {
  const exercise = EXERCISES[exerciseId as keyof typeof EXERCISES];
  return Boolean(exercise) || exerciseId in EXERCISE_OVERRIDES;
}

function pickIllustration(exerciseId: string): Illustration | null {
  if (EXERCISE_OVERRIDES[exerciseId]) return EXERCISE_OVERRIDES[exerciseId];
  const exercise = EXERCISES[exerciseId as keyof typeof EXERCISES];
  if (!exercise) return null;
  return PATTERN_ILLUSTRATIONS[exercise.pattern] ?? null;
}

/** Пошаговая иллюстрация в стиле библиотек упражнений: старт → движение, со стрелками. */
export function ExerciseIllustration({ exerciseId, className = '' }: ExerciseIllustrationProps) {
  const illustration = pickIllustration(exerciseId);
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
        <path d="M100 6v92" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeDasharray="3 3" />
        <Figure s={illustration.start} offset={-4} props={illustration.props} />
        <Figure s={illustration.motion} offset={96} props={illustration.props} />
        {illustration.arrows.map((arrow) => (
          <path
            key={arrow}
            d={arrow}
            stroke={ARROW}
            strokeWidth={3}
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
