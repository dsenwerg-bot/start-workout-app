import { ArrowLeft, Check, ChevronRight, Dumbbell, Home } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { GradientButton } from '@/components/GradientButton';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Stepper } from '@/components/Stepper';
import { HOME_ABILITIES } from '@/data/abilities';
import { useAppStore } from '@/features/store/useAppStore';
import { WEEKDAY_SHORT } from '@/lib/dates';
import type { Program, Profile } from '@/types';
import {
  BASE_ABILITY_IDS,
  DAY_PRESETS,
  DEFAULT_DRAFT,
  GOAL_OPTIONS,
  LOCATION_OPTIONS,
  WEEK_OPTIONS,
  goalLabel,
  isStepValid,
  locationLabel,
  visibleSteps,
  weeksLabel,
  workoutCountLabel,
  type OnboardingDraft,
  type OnboardingStepId,
} from './steps';

const STEP_META: Record<Exclude<OnboardingStepId, 'welcome'>, { title: string; subtitle: string }> = {
  name: {
    title: 'Как тебя зовут?',
    subtitle: 'Так будет приятнее. Имя можно пропустить.',
  },
  goal: {
    title: 'Какая цель?',
    subtitle: 'Выбери главное — остальное настроим по пути.',
  },
  location: {
    title: 'Где будешь тренироваться?',
    subtitle: 'От этого зависит, какие упражнения попадут в план.',
  },
  home: {
    title: 'Что ты можешь делать?',
    subtitle: 'Отметь только то, что умеешь и чем располагаешь. Лишнего не добавим.',
  },
  days: {
    title: 'Сколько раз в неделю?',
    subtitle: '2–4 тренировки — безопасный старт для новичка.',
  },
  weeks: {
    title: 'На какой срок?',
    subtitle: '4 недели — попробовать, 8 — привыкнуть, 12 — закрепить.',
  },
  summary: {
    title: 'Твоя программа',
    subtitle: 'Проверь настройки перед созданием.',
  },
};

const DAYS_OPTIONS: Array<{ value: 2 | 3 | 4; label: string }> = [
  { value: 2, label: '2 дня' },
  { value: 3, label: '3 дня' },
  { value: 4, label: '4 дня' },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const profile = useAppStore((state) => state.profile);
  const program = useAppStore((state) => state.program);
  const generateNewProgram = useAppStore((state) => state.generateNewProgram);

  const [draft, setDraft] = useState<OnboardingDraft>(() => ({
    ...DEFAULT_DRAFT,
    trainingDays: [...DEFAULT_DRAFT.trainingDays],
    homeAbilities: [],
  }));
  const [stepIndex, setStepIndex] = useState(0);
  const [created, setCreated] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile && !created) navigate('/', { replace: true });
  }, [profile, created, navigate]);

  const steps = visibleSteps(draft.location);
  const safeIndex = Math.min(stepIndex, steps.length - 1);
  const step = steps[safeIndex];
  const valid = isStepValid(step, draft);

  const update = (patch: Partial<OnboardingDraft>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setError('');
  };

  const toggleAbility = (id: string) => {
    setDraft((current) => ({
      ...current,
      homeAbilities: current.homeAbilities.includes(id)
        ? current.homeAbilities.filter((item) => item !== id)
        : [...current.homeAbilities, id],
    }));
  };

  const addBasics = () => {
    setDraft((current) => ({
      ...current,
      homeAbilities: [
        ...current.homeAbilities,
        ...BASE_ABILITY_IDS.filter((id) => !current.homeAbilities.includes(id)),
      ],
    }));
  };

  const chooseDaysPerWeek = (count: 2 | 3 | 4) => {
    update({ daysPerWeek: count, trainingDays: [...DAY_PRESETS[count]] });
  };

  const toggleDay = (day: number) => {
    setDraft((current) => {
      if (current.trainingDays.includes(day)) {
        return {
          ...current,
          trainingDays: current.trainingDays.filter((value) => value !== day),
        };
      }
      if (current.trainingDays.length >= current.daysPerWeek) return current;
      return {
        ...current,
        trainingDays: [...current.trainingDays, day].sort((a, b) => a - b),
      };
    });
  };

  const createProgram = () => {
    if (!draft.goal || !draft.location) return;
    const nextProfile: Profile = {
      name: draft.name.trim() || undefined,
      goal: draft.goal,
      location: draft.location,
      homeAbilities: draft.location === 'home' ? [...draft.homeAbilities] : [],
      daysPerWeek: draft.daysPerWeek,
      trainingDays: [...draft.trainingDays].sort((a, b) => a - b),
      weeks: draft.weeks,
      createdAt: new Date().toISOString(),
    };

    try {
      setCreated(true);
      generateNewProgram(nextProfile);
    } catch {
      setCreated(false);
      setError('Не удалось собрать программу. Попробуй выбрать ещё одно движение.');
    }
  };

  const goNext = () => {
    if (!valid) return;
    if (step === 'summary') {
      createProgram();
      return;
    }
    setStepIndex(Math.min(safeIndex + 1, steps.length - 1));
  };

  const goBack = () => {
    setStepIndex(Math.max(safeIndex - 1, 0));
  };

  if (created && profile) {
    return (
      <SuccessView profile={profile} program={program} onContinue={() => navigate('/')} />
    );
  }

  const meta = step === 'welcome' ? null : STEP_META[step];
  const missingBasics = BASE_ABILITY_IDS.filter((id) => !draft.homeAbilities.includes(id));
  const showBasicsHint =
    step === 'home' &&
    draft.homeAbilities.length > 0 &&
    draft.homeAbilities.length < 4 &&
    missingBasics.length > 0;

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-96 -translate-x-1/2 rounded-full bg-violet/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 size-64 rounded-full bg-cyan/10 blur-3xl"
      />

      <header className="relative z-10 px-5 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)]">
        <div className="flex items-center justify-between gap-3">
          {safeIndex > 0 ? (
            <button
              type="button"
              onClick={goBack}
              aria-label="Назад"
              className="tap grid size-11 place-items-center rounded-full border border-line bg-white/4 text-muted transition hover:text-ink"
            >
              <ArrowLeft size={20} />
            </button>
          ) : (
            <span className="grid size-11 place-items-center rounded-2xl bg-accent-gradient font-display text-lg font-extrabold text-white">
              С
            </span>
          )}
          <Stepper current={safeIndex} total={steps.length} />
          <span className="w-11 text-right text-xs font-medium text-muted">
            {safeIndex + 1}/{steps.length}
          </span>
        </div>
      </header>

      <main key={step} className="animate-fade-up relative z-10 flex-1 px-5 pb-6 pt-8">
        {step === 'welcome' ? (
          <WelcomeStep />
        ) : (
          <>
            <h1 className="font-display text-[26px] font-extrabold leading-tight tracking-tight">
              {meta?.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{meta?.subtitle}</p>
            <div className="mt-7">
              {step === 'name' ? (
                <div className="space-y-3">
                  <label
                    htmlFor="onboarding-name"
                    className="block text-xs font-semibold uppercase tracking-[0.18em] text-muted"
                  >
                    Имя
                  </label>
                  <input
                    id="onboarding-name"
                    value={draft.name}
                    onChange={(event) => update({ name: event.target.value })}
                    placeholder="Необязательно"
                    autoComplete="given-name"
                    maxLength={40}
                    className="tap w-full rounded-2xl border border-line bg-white/4 px-4 py-3.5 text-base text-ink outline-none transition placeholder:text-muted/60 focus:border-cyan/60"
                  />
                  <p className="text-xs leading-relaxed text-muted">
                    Можно пропустить — обращение не влияет на программу.
                  </p>
                </div>
              ) : null}

              {step === 'goal' ? (
                <div className="grid gap-2.5">
                  {GOAL_OPTIONS.map((option) => (
                    <OptionButton
                      key={option.value}
                      title={option.title}
                      description={option.description}
                      selected={draft.goal === option.value}
                      onClick={() => update({ goal: option.value })}
                    />
                  ))}
                </div>
              ) : null}

              {step === 'location' ? (
                <div className="grid gap-2.5">
                  {LOCATION_OPTIONS.map((option) => (
                    <OptionButton
                      key={option.value}
                      title={option.title}
                      description={option.description}
                      selected={draft.location === option.value}
                      onClick={() => update({ location: option.value })}
                      icon={
                        option.value === 'gym' ? <Dumbbell size={20} /> : <Home size={20} />
                      }
                    />
                  ))}
                </div>
              ) : null}

              {step === 'home' ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-2.5">
                    {HOME_ABILITIES.map((ability) => {
                      const selected = draft.homeAbilities.includes(ability.id);
                      return (
                        <button
                          key={ability.id}
                          type="button"
                          aria-label={ability.name}
                          aria-pressed={selected}
                          onClick={() => toggleAbility(ability.id)}
                          className={`tap flex min-h-20 flex-col justify-between gap-2 rounded-2xl border p-3 text-left transition duration-150 ${
                            selected
                              ? 'border-cyan/45 bg-cyan/10 shadow-[0_8px_26px_rgba(53,224,208,0.12)]'
                              : 'border-line bg-white/4 hover:border-white/20'
                          }`}
                        >
                          <span className="text-sm font-semibold leading-tight">{ability.name}</span>
                          <span className="flex w-full items-end justify-between gap-2">
                            <span className="text-[11px] leading-tight text-muted">
                              {ability.description}
                            </span>
                            <span
                              className={`grid size-5 shrink-0 place-items-center rounded-full border ${
                                selected
                                  ? 'border-transparent bg-cyan text-bg'
                                  : 'border-white/20 text-transparent'
                              }`}
                            >
                              <Check size={13} strokeWidth={3} />
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {showBasicsHint ? (
                    <Card className="border border-cyan/20 bg-cyan/[0.06] p-4">
                      <p className="text-sm font-semibold">Для баланса можно добавить базовые</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        Приседания, отжимания и планку — только если хочешь. Сама программа их не
                        добавит.
                      </p>
                      <button
                        type="button"
                        onClick={addBasics}
                        className="tap mt-3 inline-flex min-h-11 items-center gap-1 rounded-full bg-white/8 px-4 text-xs font-semibold text-cyan transition hover:bg-white/12"
                      >
                        Добавить базовые
                        <ChevronRight size={14} />
                      </button>
                    </Card>
                  ) : null}

                  <p className="text-xs text-muted">
                    Выбрано {draft.homeAbilities.length} из {HOME_ABILITIES.length}.
                  </p>
                </div>
              ) : null}

              {step === 'days' ? (
                <div className="space-y-6">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                      Дней в неделю
                    </p>
                    <SegmentedControl
                      options={DAYS_OPTIONS}
                      value={draft.daysPerWeek}
                      onChange={chooseDaysPerWeek}
                      label="Дней в неделю"
                    />
                  </div>
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                        Дни
                      </p>
                      <span className="text-xs text-muted">
                        Выбрано {draft.trainingDays.length} из {draft.daysPerWeek}
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {WEEKDAY_SHORT.map((label, day) => (
                        <Chip
                          key={label}
                          selected={draft.trainingDays.includes(day)}
                          onClick={() => toggleDay(day)}
                          className="w-full px-0 text-xs"
                        >
                          {label}
                        </Chip>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-muted">
                    Между тренировками нужен день отдыха. Если пропустишь — план не сломается.
                  </p>
                </div>
              ) : null}

              {step === 'weeks' ? (
                <div className="space-y-4">
                  <SegmentedControl
                    options={WEEK_OPTIONS}
                    value={draft.weeks}
                    onChange={(weeks) => update({ weeks })}
                    label="Срок программы"
                  />
                  <p className="text-xs leading-relaxed text-muted">
                    Каждая четвёртая неделя будет легче — это разгрузка, а не пропуск.
                  </p>
                </div>
              ) : null}

              {step === 'summary' ? (
                <div className="space-y-4">
                  {draft.name.trim() ? (
                    <p className="text-sm text-muted">{draft.name.trim()}, это твой план.</p>
                  ) : null}
                  <Card className="divide-y divide-line p-0">
                    <SummaryRow label="Цель" value={goalLabel(draft.goal)} />
                    <SummaryRow label="Место" value={locationLabel(draft.location)} />
                    {draft.location === 'home' ? (
                      <SummaryRow
                        label="Движения"
                        value={`${draft.homeAbilities.length} из ${HOME_ABILITIES.length}`}
                      />
                    ) : null}
                    <SummaryRow label="Ритм" value={workoutCountLabel(draft.daysPerWeek)} />
                    <SummaryRow
                      label="Дни"
                      value={draft.trainingDays.map((day) => WEEKDAY_SHORT[day]).join(', ')}
                    />
                    <SummaryRow label="Срок" value={weeksLabel(draft.weeks)} />
                  </Card>
                  <p className="text-xs leading-relaxed text-muted">
                    Первые недели — адаптация: два подхода, спокойный темп, без отказных повторений.
                    Тяжесть подберём по самочувствию.
                  </p>
                </div>
              ) : null}
            </div>
          </>
        )}
      </main>

      <footer className="relative z-10 px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] pt-2">
        {error ? <p className="mb-3 text-sm text-danger">{error}</p> : null}
        <GradientButton onClick={goNext} disabled={!valid}>
          {step === 'welcome'
            ? 'Начать настройку'
            : step === 'summary'
              ? 'Создать программу'
              : 'Продолжить'}
        </GradientButton>
      </footer>
    </div>
  );
}

function WelcomeStep() {
  return (
    <div className="flex min-h-[62dvh] flex-col justify-center py-6">
      <div className="grid size-16 place-items-center rounded-[22px] bg-accent-gradient shadow-[0_18px_50px_rgba(94,110,255,0.45)]">
        <Dumbbell size={28} strokeWidth={2} />
      </div>
      <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">СТАРТ</p>
      <h1 className="mt-2 font-display text-[42px] font-extrabold leading-[1.02] tracking-tight">
        Начни
        <br />
        <span className="text-accent-gradient">с нуля</span>
      </h1>
      <p className="mt-4 max-w-[19rem] text-[15px] leading-relaxed text-muted">
        Без опыта — это нормально. Короткая настройка, и у тебя будет понятный план на каждую неделю.
      </p>
      <div className="mt-8 flex flex-wrap gap-2">
        <span className="rounded-full border border-line bg-white/4 px-3 py-1.5 text-xs text-muted">
          2 минуты
        </span>
        <span className="rounded-full border border-line bg-white/4 px-3 py-1.5 text-xs text-muted">
          занятия дома или в зале
        </span>
        <span className="rounded-full border border-line bg-white/4 px-3 py-1.5 text-xs text-muted">
          данные на телефоне
        </span>
      </div>
    </div>
  );
}

interface OptionButtonProps {
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
  icon?: ReactNode;
}

function OptionButton({ title, description, selected, onClick, icon }: OptionButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`tap flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition duration-150 ${
        selected
          ? 'border-cyan/45 bg-cyan/10 shadow-[0_8px_26px_rgba(53,224,208,0.12)]'
          : 'border-line bg-white/4 hover:border-white/20'
      }`}
    >
      {icon ? (
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-xl ${
            selected ? 'bg-cyan/15 text-cyan' : 'bg-white/5 text-muted'
          }`}
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[15px] font-bold">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">{description}</span>
      </span>
      <span
        className={`grid size-6 shrink-0 place-items-center rounded-full border ${
          selected ? 'border-transparent bg-cyan text-bg' : 'border-white/20 text-transparent'
        }`}
      >
        <Check size={14} strokeWidth={3} />
      </span>
    </button>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-right text-sm font-semibold">{value}</span>
    </div>
  );
}

interface SuccessViewProps {
  profile: Profile;
  program: Program | null;
  onContinue: () => void;
}

function SuccessView({ profile, program, onContinue }: SuccessViewProps) {
  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-cyan/15 blur-3xl"
      />
      <main className="relative z-10 flex flex-1 flex-col justify-center px-5 py-10">
        <div className="grid size-16 place-items-center rounded-full bg-accent-gradient text-white shadow-[0_18px_50px_rgba(53,224,208,0.35)]">
          <Check size={30} strokeWidth={2.5} />
        </div>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">СТАРТ</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
          Программа готова
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {workoutCountLabel(profile.daysPerWeek)} · {weeksLabel(profile.weeks)} ·{' '}
          {locationLabel(profile.location)}
        </p>

        <Card className="mt-6 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Первая неделя
          </p>
          <div className="mt-3 space-y-2.5">
            {program?.weeks[0]?.days
              .filter((day) => day.kind === 'workout')
              .map((day) => (
                <div key={day.weekday} className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold">{WEEKDAY_SHORT[day.weekday]}</span>
                  <span className="truncate text-muted">{day.template?.title}</span>
                </div>
              ))}
          </div>
        </Card>

        <p className="mt-4 text-xs leading-relaxed text-muted">
          Данные хранятся только на этом устройстве. Тренировку можно поставить на паузу или
          перенести — план подстроится.
        </p>
      </main>
      <footer className="relative z-10 px-5 pb-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] pt-2">
        <GradientButton onClick={onContinue}>Перейти к плану</GradientButton>
      </footer>
    </div>
  );
}
