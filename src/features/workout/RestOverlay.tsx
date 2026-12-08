import { Plus, Radar } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProgressRing } from '@/components/ProgressRing';
import { useAppStore } from '@/features/store/useAppStore';
import { restDoneFeedback } from '@/lib/feedback';
import { useRestTimer } from './useRestTimer';

interface RestOverlayProps {
  seconds: number;
  nextLabel?: string;
  onDone: () => void;
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

export function RestOverlay({ seconds, nextLabel, onDone }: RestOverlayProps) {
  const settings = useAppStore((state) => state.settings);
  const [finished, setFinished] = useState(false);
  const timer = useRestTimer({
    onFinish: () => {
      setFinished(true);
      restDoneFeedback(settings);
    },
  });

  useEffect(() => {
    timer.start(seconds);
    // Отдых запускается один раз для переданной длительности.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);

  const ratio = timer.totalSec > 0 ? timer.remainingSec / timer.totalSec : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Отдых"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-bg/95 px-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.5rem)] pt-[calc(env(safe-area-inset-top,0px)+1.5rem)] backdrop-blur-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 size-72 -translate-x-1/2 rounded-full bg-cyan/10 blur-3xl"
      />

      <p className="relative text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
        {finished ? 'Отдых закончен' : 'Отдых'}
      </p>

      <div className="relative mt-7">
        <ProgressRing value={ratio} size={232} stroke={11}>
          <div className="text-center">
            <p className="font-display text-5xl font-extrabold tabular-nums tracking-tight">
              {formatClock(timer.remainingSec)}
            </p>
            <p className="mt-1 text-xs text-muted">{finished ? 'пора продолжать' : 'восстановление'}</p>
          </div>
        </ProgressRing>
      </div>

      <div className="relative mt-8 w-full max-w-sm text-center">
        {nextLabel ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Следующее
            </p>
            <p className="mt-1 font-display text-lg font-bold">{nextLabel}</p>
          </>
        ) : (
          <p className="text-sm text-muted">Подходы выполнены. Можно переходить к заминке.</p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Дыши ровно. Если нужно больше времени — добавь 15 секунд.
        </p>
      </div>

      <div className="relative mt-8 grid w-full max-w-sm gap-2.5">
        {finished ? (
          <button
            type="button"
            onClick={onDone}
            className="tap inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-accent-gradient px-5 font-display text-base font-bold text-white shadow-[0_12px_32px_rgba(94,110,255,0.35)]"
          >
            <Radar size={18} />
            Продолжить
          </button>
        ) : (
          <button
            type="button"
            onClick={() => timer.addTime(15)}
            className="tap inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-line bg-white/6 px-5 font-display text-base font-bold text-ink transition hover:bg-white/10"
          >
            <Plus size={18} />
            Добавить 15 секунд
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            timer.skip();
            onDone();
          }}
          className="tap min-h-12 rounded-2xl text-sm font-semibold text-muted transition hover:text-ink"
        >
          Пропустить отдых
        </button>
      </div>
    </div>
  );
}
