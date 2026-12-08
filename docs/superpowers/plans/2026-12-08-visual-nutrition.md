# Визуальные инструкции, питание и покрытие тестами — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Добавить в «СТАРТ» визуальные схемы техники упражнений, раздел «Питание» на проверенных источниках и тесты на весь функционал, затем обновить публикацию.

**Architecture:** Схемы — один SVG‑компонент по паттерну движения, встроенный в уже существующий ExerciseSheet. Питание — чистые функции расчёта + один экран с вкладкой в нижней навигации. Состояние и данные остаются локальными (Zustand persist), новых зависимостей нет.

**Tech Stack:** React 19, TypeScript, Vite 8, Tailwind 4, Zustand, React Router (HashRouter), Vitest + Testing Library, lucide-react, vite-plugin-pwa.

**Spec:** `docs/superpowers/specs/2026-12-08-visual-nutrition-design.md`

## Global Constraints

- UI на русском; phone-first; без пустых кнопок и фиктивных действий.
- Никаких новых npm-зависимостей и внешних медиа; всё работает офлайн.
- Дни недели: понедельник = 0; даты программ — от понедельника (`startOfWeek`).
- Данные пользователя только в `start.app.v1`; схема хранилища без миграции.
- Проверка перед завершением: `npm.cmd run verify`; публикация — GitHub Pages из `docs/` ветки `master`.
- Расчёты питания — ориентиры, не медицинские рекомендации; источники указаны в приложении.

## Review Focus

- Нет веса тела: экран питания должен предлагать ввести вес и не показывать NaN/бесконечность — тест в Task 2/3.
- Неверный вес (0, отрицательный, текст): расчёты возвращают null/ошибку, UI показывает подсказку — тест в Task 2/3.
- Схема техники недоступна screen reader: `role="img"` + `aria-label` с названием паттерна — тест в Task 1.
- Переход без профиля: `/nutrition` ведёт на `/onboarding` как и другие защищённые экраны — тест в Task 4.
- Обновление PWA на подпути `/start-workout-app/`: манифест/_scope/иконки не ломаются — тест `src/pwa.test.ts` и ручная проверка в Task 5.

---

### Task 1: Визуальная схема движения в технике упражнения

**Files:**
- Create: `src/components/MotionDiagram.tsx`, `src/components/MotionDiagram.test.tsx`
- Modify: `src/features/workout/ExerciseSheet.tsx`, `src/features/workout/WorkoutPage.test.tsx`

**Interfaces:**
- Consumes: `Exercise` (`pattern`, `name`, `technique`) из `@/types`, `EXERCISES`.
- Produces: `MotionDiagram({ pattern, className? })`: SVG `role="img"` с `aria-label`, анимированный через CSS `animate-[pulse]`/`transition`; импортируется в `ExerciseSheet`.

- [ ] **Step 1: Write the failing test** — `MotionDiagram.test.tsx`: для patterns `squat`, `hinge`, `push_h`, `pull_v`, `core` рендерится `role="img"` с aria-label содержащим русское название паттерна; для неизвестного pattern — fallback.
- [ ] **Step 2: Run it** — `npm.cmd test -- src/components/MotionDiagram.test.tsx`; ожидается FAIL (модуля нет).
- [ ] **Step 3: Implement** — `MotionDiagram`: `Record<MovementPattern | string, {label, path}>`; одна SVG-фигура и линия движения для каждого паттерна; анимация через Tailwind `animate-pulse` на стрелке; fallback с надписью «Упражнение».
- [ ] **Step 4: Integrate** — в `ExerciseSheet` выше `exercise.technique` добавить `<MotionDiagram pattern={exercise.pattern} />`; в `WorkoutPage.test.tsx` проверить открытие «Техники» и наличие схемы.
- [ ] **Step 5: Run** — `npm.cmd test -- src/components/MotionDiagram.test.tsx src/features/workout/WorkoutPage.test.tsx`; ожидается PASS.
- [ ] **Step 6: Commit** — `git commit -m "feat: visual motion diagrams in technique sheet"`.

### Task 2: Чистые расчёты питания

**Files:**
- Create: `src/features/nutrition/nutrition.ts`, `src/features/nutrition/nutrition.test.ts`

**Interfaces:**
- Consumes: число `weightKg` (положительное, 20–300).
- Produces: `nutritionTargets(weightKg: number | null): NutritionTargets | null`, где
  `NutritionTargets = { proteinMin: number; proteinMax: number; waterMin: number; waterMax: number }`.
  Формулы: белок 1,2–2,0 г/кг; вода 25–35 мл/кг; округление до 1 знака.
  `null` для отсутствующего/невалидного веса; `plate` как константа долей 1/2, 1/4, 1/4.

- [ ] **Step 1: Test** — `nutrition.test.ts`: 70 кг → белок 84–140 г, вода 1,8–2,5 л; `null`, `0`, `-5`, `NaN`, `400` → null; доли тарелки summing to 1.
- [ ] **Step 2: Run** — FAIL (module missing).
- [ ] **Step 3: Implement** — чистые функции без зависимостей.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** — `git commit -m "feat: evidence-based nutrition targets"`.

### Task 3: Экран «Питание» и вкладка навигации

**Files:**
- Create: `src/features/nutrition/NutritionPage.tsx`, `src/features/nutrition/NutritionPage.test.tsx`
- Modify: `src/components/BottomNav.tsx`, `src/app/router.tsx`, `src/components/PlateDiagram.tsx` (новый), `README.md`

**Interfaces:**
- Consumes: `nutritionTargets`, `useAppStore().bodyWeights`, `Salad` icon from lucide; `PageHeader`, `Card`.
- Produces: `NutritionPage({ now? }: { now?: Date })`; маршрут `/nutrition` внутри `RequireProfile` + `MainLayout`; вкладка «Питание» с иконкой `Salad`.

- [ ] **Step 1: Test** — `NutritionPage.test.tsx`: без веса — поле ввода и подсказка, без NaN; с весом 70 — «84–140 г», «1,8–2,5 л», тарелка `role="img"`, ссылки на WHO/ACE/Harvard с `rel="noreferrer"`; Warning-дисклеймер.
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement** — экран: вес из последней записи или поле; цели; `PlateDiagram`; карточки «Тарелка», «Ограничения» (сахар <10%, соль <5 г), «Источники», дисклеймер.
- [ ] **Step 4: Integrate** — BottomNav (5-я вкладка), router (защищённый маршрут).
- [ ] **Step 5: Run** — `npm.cmd test -- src/features/nutrition src/app/router.test.tsx`; PASS.
- [ ] **Step 6: Commit** — `git commit -m "feat: nutrition screen with plate and targets"`.

### Task 4: Покрытие тестами всего приложения и исправление багов

**Files:**
- Create: `src/app/router.test.tsx` (guard + редирект), `src/features/profile/BackupCard.test.tsx` (download/import), `src/components/BottomNav.test.tsx`
- Modify: все найденные баги в затронутых файлах.

**Interfaces:**
- Consumes: `AppRoutes` (HashRouter), `useAppStore`, `exportBackup/parseBackup`.
- Produces: зелёный полный прогон; список исправленных багов в `PROJECT-STATE.md`.

- [ ] **Step 1: Test** — написать тесты для router guard (нет профиля → `/onboarding`), вкладок (активная, переходы), импорта JSON (ошибка/успех), копии (download button вызывает createObjectURL — мок).
- [ ] **Step 2: Run** — зафиксировать падения/пробелы.
- [ ] **Step 3: Fix** — исправить найденные баги; не трогать рабочие сценарии без теста.
- [ ] **Step 4: Run** — `npm.cmd run verify`; ожидается PASS и общее число тестов >100.
- [ ] **Step 5: Commit** — `git commit -m "test: cover remaining app flows and fix bugs"`.

### Task 5: Публикация и финальная проверка

**Files:**
- Modify: `README.md`, `PROJECT-STATE.md`, `docs/` (копия сборки)
- Build: `$env:VITE_BASE='/start-workout-app/'; npm.cmd run build`

**Interfaces:**
- Consumes: Task 1–4, GitHub Pages repo `dsenwerg-bot/start-workout-app`.
- Produces: обновлённый публичный URL, зелёные проверки.

- [ ] **Step 1: Build** — собрать с `VITE_BASE`, скопировать `dist/*` в `docs/`, добавить `.nojekyll`.
- [ ] **Step 2: Verify** — `npm.cmd run verify`, Lighthouse на новом экране, E2E в браузере.
- [ ] **Step 3: Commit & push** — `git add docs README.md PROJECT-STATE.md && git commit -m "deploy: visual instructions and nutrition" && git push`.
- [ ] **Step 4: Confirm** — открыть https://dsenwerg-bot.github.io/start-workout-app/ и убедиться, что новая вкладка и схемы видны.
