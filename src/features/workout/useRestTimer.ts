import { useEffect, useRef, useState } from 'react';

interface UseRestTimerOptions {
  now?: () => number;
  onFinish?: () => void;
}

export interface RestTimer {
  running: boolean;
  remainingSec: number;
  totalSec: number;
  start: (seconds: number) => void;
  addTime: (seconds: number) => void;
  skip: () => void;
}

/**
 * Таймер отдыха по метке времени: переживает блокировку экрана и «сон» вкладки.
 * Интервал обновляет только отображение, поэтому реальное время не уплывает.
 */
export function useRestTimer({ now = Date.now, onFinish }: UseRestTimerOptions = {}): RestTimer {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [totalSec, setTotalSec] = useState(0);

  const nowRef = useRef(now);
  nowRef.current = now;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    if (endsAt === null) return;

    let finished = false;
    const update = () => {
      if (finished) return;
      const remaining = Math.max(0, Math.ceil((endsAt - nowRef.current()) / 1000));
      setRemainingSec(remaining);
      if (remaining <= 0) {
        finished = true;
        setEndsAt(null);
        onFinishRef.current?.();
      }
    };

    update();
    const interval = window.setInterval(update, 250);
    return () => {
      finished = true;
      window.clearInterval(interval);
    };
  }, [endsAt]);

  const start = (seconds: number) => {
    const value = Math.max(0, Math.round(seconds));
    if (value <= 0) return;
    setTotalSec(value);
    setRemainingSec(value);
    setEndsAt(nowRef.current() + value * 1000);
  };

  const addTime = (seconds: number) => {
    setEndsAt((current) => (current === null ? null : current + seconds * 1000));
    setTotalSec((current) => current + seconds);
    setRemainingSec((current) => Math.max(0, current + seconds));
  };

  const skip = () => {
    setEndsAt(null);
    setRemainingSec(0);
  };

  return {
    running: endsAt !== null,
    remainingSec,
    totalSec,
    start,
    addTime,
    skip,
  };
}
