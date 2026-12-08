import {
  CalendarDays,
  ChevronRight,
  Info,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Target,
  Volume2,
  Vibrate,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/Card';
import { PageHeader } from '@/components/PageHeader';
import { Sheet } from '@/components/Sheet';
import {
  goalLabel,
  locationLabel,
  weeksLabel,
  workoutCountLabel,
} from '@/features/onboarding/steps';
import { PHASE_LABELS } from '@/features/program/labels';
import { getCurrentWeekIndex } from '@/features/store/selectors';
import { useAppStore } from '@/features/store/useAppStore';
import { WEEKDAY_SHORT } from '@/lib/dates';
import { workoutWord } from '@/lib/plural';
import { BackupCard } from './BackupCard';

const APP_VERSION = '0.1.0';

export function ProfilePage({ now = new Date() }: { now?: Date }) {
  const state = useAppStore();
  const navigate = useNavigate();
  const [changeOpen, setChangeOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const { profile, program, sessions, settings } = state;
  if (!profile || !program) return null;

  const currentWeek = getCurrentWeekIndex(program, now);
  const currentPhase = program.weeks[currentWeek]?.phase ?? 'adaptation';
  const doneCount = sessions.filter(
    (session) => session.programId === program.id && session.status === 'completed',
  ).length;
  const initial = profile.name?.trim().charAt(0).toUpperCase();

  const restart = () => {
    state.restartOnboarding();
    navigate('/onboarding', { replace: true });
  };

  const resetEverything = () => {
    state.resetAll();
    navigate('/onboarding', { replace: true });
  };

  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Профиль" title={profile.name?.trim() || 'Новичок'} subtitle="Твои настройки и данные" />

      <Card className="p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent-gradient font-display text-xl font-extrabold text-white shadow-[0_10px_28px_rgba(94,110,255,0.3)]">
            {initial || 'С'}
          </div>
          <div className="min-w-0">
            <p className="font-display text-lg font-bold">{profile.name?.trim() || 'Новичок'}</p>
            <p className="mt-0.5 text-xs text-muted">
              {goalLabel(profile.goal)} · {locationLabel(profile.location)}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
          <ProfileFact
            icon={<Target size={14} />}
            label="Ритм"
            value={workoutCountLabel(profile.daysPerWeek)}
          />
          <ProfileFact
            icon={<CalendarDays size={14} />}
            label="Срок"
            value={weeksLabel(profile.weeks)}
          />
          <ProfileFact
            icon={<MapPin size={14} />}
            label="Дни"
            value={profile.trainingDays.map((day) => WEEKDAY_SHORT[day]).join(', ')}
          />
          <ProfileFact
            icon={<Sparkles size={14} />}
            label="Выполнено"
            value={`${doneCount} ${workoutWord(doneCount)}`}
          />
        </div>
      </Card>

      <Card className="relative overflow-hidden p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-14 size-40 rounded-full bg-violet/25 blur-3xl"
        />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Активная программа
            </p>
            <span className="rounded-full border border-cyan/25 bg-cyan/10 px-2.5 py-1 text-[10px] font-semibold text-cyan">
              {PHASE_LABELS[currentPhase]}
            </span>
          </div>
          <h2 className="mt-2 font-display text-xl font-extrabold">
            Неделя {currentWeek + 1} из {program.weeks.length}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {program.profile.daysPerWeek} тренировки в неделю · {locationLabel(program.profile.location)}
          </p>

          <button
            type="button"
            onClick={() => setChangeOpen(true)}
            className="tap mt-4 flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-line bg-white/4 px-4 text-sm font-semibold transition hover:border-cyan/40"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw size={16} className="text-cyan" />
              Изменить программу
            </span>
            <ChevronRight size={16} className="text-muted" />
          </button>
        </div>
      </Card>

      <Card className="divide-y divide-line p-0">
        <div className="flex items-center gap-2.5 px-5 py-3.5">
          <Volume2 size={16} className="text-cyan" />
          <h2 className="font-display text-base font-bold">Подсказки тренера</h2>
        </div>
        <ToggleRow
          icon={<Volume2 size={16} />}
          label="Звук"
          hint="Мягкий сигнал в конце отдыха"
          checked={settings.sound}
          onChange={(sound) => state.updateSettings({ sound })}
        />
        <ToggleRow
          icon={<Vibrate size={16} />}
          label="Вибрация"
          hint="Короткая вибрация на поддерживаемых телефонах"
          checked={settings.vibration}
          onChange={(vibration) => state.updateSettings({ vibration })}
        />
      </Card>

      <BackupCard />

      <Card className="border border-warning/20 bg-warning/[0.04] p-4">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold">
          <ShieldAlert size={16} className="text-warning" />
          Безопасность
        </h2>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-muted">
          <li>Это не медицинская рекомендация. При травмах, беременности или хронических болезнях сначала посоветуйся с врачом.</li>
          <li>Остановись, если чувствуешь острую боль, головокружение или нехватку дыхания.</li>
          <li>Не работай до отказа и не пытайся поднять максимум. Техника важнее веса.</li>
          <li>Если тренировка не подходит — сделай легче или пропусти упражнение.</li>
        </ul>
      </Card>

      <Card className="flex items-start gap-3 p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cyan/10 text-cyan">
          <Smartphone size={17} />
        </span>
        <div>
          <h2 className="font-display text-sm font-bold">Установить на телефон</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Открой приложение в браузере телефона и добавь его на главный экран. После первого
            запуска оно работает офлайн.
          </p>
          <p className="mt-1.5 text-[11px] text-muted">
            Android: меню ⋮ → «Установить приложение». iPhone: «Поделиться» → «На экран Домой».
          </p>
        </div>
      </Card>

      <button
        type="button"
        onClick={() => setResetOpen(true)}
        className="tap min-h-12 w-full rounded-2xl border border-danger/25 bg-danger/[0.06] text-sm font-semibold text-danger transition hover:bg-danger/10"
      >
        Сбросить все данные
      </button>

      <p className="flex items-start justify-center gap-1.5 pb-1 text-center text-[11px] text-muted">
        <Info size={13} className="mt-0.5 shrink-0" />
        СТАРТ · версия {APP_VERSION} · данные только на этом устройстве
      </p>

      <Sheet open={changeOpen} onClose={() => setChangeOpen(false)} title="Изменить программу">
        <p className="text-sm leading-relaxed text-muted">
          Настройка начнётся заново: заново выберешь цель, место, дни и срок. История тренировок и
          журнал веса сохранятся, но недели старой программы больше не будут активными.
        </p>
        <div className="mt-5 grid gap-2.5">
          <button
            type="button"
            onClick={restart}
            className="tap inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-accent-gradient px-5 font-display text-base font-bold text-white shadow-[0_12px_32px_rgba(94,110,255,0.35)]"
          >
            <RefreshCw size={17} />
            Настроить заново
          </button>
          <button
            type="button"
            onClick={() => setChangeOpen(false)}
            className="tap min-h-12 rounded-2xl text-sm font-semibold text-muted transition hover:text-ink"
          >
            Оставить как есть
          </button>
        </div>
      </Sheet>

      <Sheet open={resetOpen} onClose={() => setResetOpen(false)} title="Сбросить всё?">
        <p className="text-sm leading-relaxed text-muted">
          Удалятся программа, история тренировок, вес тела и настройки. Это действие нельзя
          отменить. Если хочешь сохранить прогресс — сначала скачай резервную копию.
        </p>
        <div className="mt-5 grid gap-2.5">
          <button
            type="button"
            onClick={resetEverything}
            className="tap min-h-13 rounded-2xl border border-danger/30 bg-danger/15 font-display text-base font-bold text-danger"
          >
            Удалить все данные
          </button>
          <button
            type="button"
            onClick={() => setResetOpen(false)}
            className="tap min-h-12 rounded-2xl text-sm font-semibold text-muted transition hover:text-ink"
          >
            Отмена
          </button>
        </div>
      </Sheet>
    </div>
  );
}

function ProfileFact({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-white/3 px-3 py-2.5">
      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold">{value}</p>
    </div>
  );
}

function ToggleRow({
  icon,
  label,
  hint,
  checked,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-white/[0.02]"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/5 text-muted">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">{hint}</span>
      </span>
      <span
        aria-hidden="true"
        className={`relative h-6 w-10 shrink-0 rounded-full transition ${
          checked ? 'bg-cyan/80' : 'bg-white/12'
        }`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}
