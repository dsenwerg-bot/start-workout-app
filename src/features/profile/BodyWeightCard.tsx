import { Plus, Scale, Trash2, TrendingDown, TrendingUp } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Card } from '@/components/Card';
import { useAppStore } from '@/features/store/useAppStore';

function formatKg(value: number): string {
  return value.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
}

function formatDay(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

export function BodyWeightCard({ now = new Date() }: { now?: Date }) {
  const bodyWeights = useAppStore((state) => state.bodyWeights);
  const updateBodyWeight = useAppStore((state) => state.updateBodyWeight);
  const removeBodyWeight = useAppStore((state) => state.removeBodyWeight);

  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const rawId = useId();
  const inputId = `body-weight-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const sorted = [...bodyWeights].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted[sorted.length - 1];
  const first = sorted[0];
  const delta = latest && first && sorted.length > 1 ? latest.kg - first.kg : null;
  const chartPoints = sorted.slice(-30);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = Number(value.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed < 20 || parsed > 300) {
      setError('Укажи вес от 20 до 300 кг.');
      return;
    }
    updateBodyWeight(Math.round(parsed * 10) / 10, now);
    setValue('');
    setError('');
  };

  const width = 300;
  const height = 52;
  let path = '';
  if (chartPoints.length >= 2) {
    const values = chartPoints.map((entry) => entry.kg);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    path = chartPoints
      .map((entry, index) => {
        const x = chartPoints.length === 1 ? 0 : (index / (chartPoints.length - 1)) * width;
        const y = height - 4 - ((entry.kg - min) / range) * (height - 8);
        return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-violet/12 text-[#c4b8ff]">
            <Scale size={17} />
          </span>
          <div>
            <h2 className="font-display text-base font-bold">Вес тела</h2>
            <p className="text-[11px] text-muted">Необязательный журнал</p>
          </div>
        </div>
        {latest ? (
          <span className="text-right">
            <span className="font-display text-xl font-extrabold">{formatKg(latest.kg)}</span>
            <span className="text-xs text-muted"> кг</span>
          </span>
        ) : null}
      </div>

      {delta != null ? (
        <p
          className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            delta <= 0 ? 'bg-cyan/10 text-cyan' : 'bg-warning/10 text-warning'
          }`}
        >
          {delta <= 0 ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
          {delta > 0 ? '+' : ''}
          {formatKg(Math.round(delta * 10) / 10)} кг за период
        </p>
      ) : null}

      <form onSubmit={submit} className="mt-3 flex items-end gap-2">
        <label htmlFor={inputId} className="min-w-0 flex-1">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Вес, кг
          </span>
          <input
            id={inputId}
            type="text"
            inputMode="decimal"
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setError('');
            }}
            placeholder="Например, 78,4"
            className="w-full rounded-2xl border border-line bg-white/4 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-cyan/60"
          />
        </label>
        <button
          type="submit"
          aria-label="Добавить вес"
          className="tap grid size-[46px] shrink-0 place-items-center rounded-2xl bg-accent-gradient text-white shadow-[0_8px_24px_rgba(94,110,255,0.3)]"
        >
          <Plus size={20} />
        </button>
      </form>

      {error ? <p className="mt-2 text-xs font-medium text-danger">{error}</p> : null}

      {chartPoints.length >= 2 ? (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="mt-4 w-full"
          role="img"
          aria-label="График веса тела"
        >
          <path d={path} fill="none" stroke="#7C5CFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : null}

      {sorted.length > 0 ? (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {[...sorted]
            .reverse()
            .slice(0, 5)
            .map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-xs text-muted">{formatDay(entry.date)}</span>
                <span className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{formatKg(entry.kg)} кг</span>
                  <button
                    type="button"
                    aria-label={`Удалить запись за ${formatDay(entry.date)}`}
                    onClick={() => removeBodyWeight(entry.id)}
                    className="tap grid size-8 place-items-center rounded-lg text-muted transition hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 size={14} />
                  </button>
                </span>
              </li>
            ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Вес можно не вести. Если решишь — записывай не чаще раза в неделю и смотри на динамику,
          а не на одну цифру.
        </p>
      )}
    </Card>
  );
}
