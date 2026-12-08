import { Droplets, ExternalLink, Info, Scale, ShieldAlert, Utensils } from 'lucide-react';
import { useState } from 'react';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { PlateDiagram } from '@/components/PlateDiagram';
import { useAppStore } from '@/features/store/useAppStore';
import { nutritionTargets } from './nutrition';

const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

const SOURCES = [
  {
    label: 'WHO — здоровое питание',
    href: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
  },
  {
    label: 'Harvard — Healthy Eating Plate',
    href: 'https://nutritionsource.hsph.harvard.edu/healthy-eating-plate/',
  },
  {
    label: 'ACE — библиотека упражнений',
    href: 'https://www.acefitness.org/resources/everyone/exercise-library/',
  },
];

export function NutritionPage() {
  const bodyWeights = useAppStore((state) => state.bodyWeights);
  const latest = [...bodyWeights].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  const [draft, setDraft] = useState(() => (latest ? String(latest.kg).replace('.', ',') : ''));

  const parsed = draft.trim() ? Number(draft.replace(',', '.')) : null;
  const weight = parsed != null && Number.isFinite(parsed) ? parsed : null;
  const targets = nutritionTargets(weight);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Спортивное питание"
        title="Питание"
        subtitle="Простые ориентиры на каждый день — без подсчёта калорий и сложных диет"
      />

      <Card className="p-5">
        <h2 className="flex items-center gap-2 font-display text-base font-bold">
          <Scale size={17} className="text-cyan" />
          Твои ориентиры
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">
          Укажи вес тела — посчитаем примерную норму белка и воды. Можно взять вес из журнала.
        </p>
        <label htmlFor="nutrition-weight" className="mt-4 block">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Вес, кг
          </span>
          <input
            id="nutrition-weight"
            type="text"
            inputMode="decimal"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Например, 70"
            className="w-full rounded-2xl border border-line bg-white/4 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-cyan/60"
          />
        </label>

        {targets ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-line bg-white/3 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Белок в день
              </p>
              <p className="mt-1.5 font-display text-lg font-extrabold text-ink">
                {number.format(targets.proteinMin)}–{number.format(targets.proteinMax)} г
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                1,2–2,0 г на кг веса при силовых тренировках
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white/3 p-4">
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                <Droplets size={12} />
                Вода в день
              </p>
              <p className="mt-1.5 font-display text-lg font-extrabold text-ink">
                {number.format(targets.waterMin)}–{number.format(targets.waterMax)} л
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                25–35 мл на кг веса, больше в жару и при тренировке
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-4 rounded-2xl border border-warning/20 bg-warning/[0.06] px-4 py-3 text-xs leading-relaxed text-warning">
            Укажи вес от 20 до 300 кг, чтобы увидеть ориентиры по белку и воде.
          </p>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="flex items-center gap-2 font-display text-base font-bold">
          <Utensils size={17} className="text-cyan" />
          Тарелка на каждый день
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">
          Простая схема: половина тарелки — овощи и фрукты, четверть — цельные злаки, четверть —
          белок (рыба, птица, бобовые, орехи).
        </p>
        <PlateDiagram className="mt-4" />
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-base font-bold">Чего ограничивать</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
          <li className="flex gap-2">
            <Info size={16} className="mt-0.5 shrink-0 text-warning" />
            Свободный сахар — менее 10% дневной энергии (ВОЗ).
          </li>
          <li className="flex gap-2">
            <Info size={16} className="mt-0.5 shrink-0 text-warning" />
            Соль — менее 5 г в день (ВОЗ).
          </li>
          <li className="flex gap-2">
            <Info size={16} className="mt-0.5 shrink-0 text-warning" />
            Овощи и фрукты — от 400 г, клетчатка — от 25 г в день (ВОЗ).
          </li>
        </ul>
      </Card>

      <Card className="p-5">
        <h2 className="font-display text-base font-bold">Источники</h2>
        <ul className="mt-3 space-y-2">
          {SOURCES.map((source) => (
            <li key={source.href}>
              <a
                href={source.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-cyan underline decoration-cyan/30 underline-offset-2"
              >
                {source.label}
                <ExternalLink size={13} />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Нормы белка и воды — ориентиры по позициям ISSN/ACSM и EFSA/WHO. Это не персональная
          диета: при заболеваниях, беременности или приёме лекарств посоветуйся с врачом.
        </p>
      </Card>

      <Card className="border border-warning/20 bg-warning/[0.04] p-4">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold">
          <ShieldAlert size={16} className="text-warning" />
          Важно
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Это не медицинская рекомендация. Питание не заменяет тренировку и не лечит болезни. Не сиди
          на жёстких диетах ради быстрого результата: новичку важнее регулярность, сон и спокойный
          прогресс.
        </p>
      </Card>
    </div>
  );
}
