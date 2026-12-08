# СТАРТ — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Собрать устанавливаемое офлайн-приложение «СТАРТ», которое ведёт новичка от настройки до готовой тренировки в зале или дома.

**Architecture:** Одностраничное PWA на React + TypeScript + Vite. Чистая логика программ (генератор, прогрессия, статистика) отделена от UI и покрыта unit-тестами. Состояние — Zustand с persist в localStorage; роутинг — React Router (HashRouter). PWA-слой — vite-plugin-pwa.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Zustand + persist, React Router, Lucide, Manrope/Inter через @fontsource, vite-plugin-pwa, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-start-workout-app-design.md`

## Global Constraints

- Интерфейс только на русском; килограммы, секунды, минуты.
- Мобильный портрет 360–430 px; на десктопе центрированная колонка до 480 px.
- Тёмная тема «Пульс»: фон `#07080F`, поверхность `#0F1120`, текст `#F2F3FF`, вторичный `#8B90B5`, градиент `#7C5CFF → #4E8CFF → #35E0D0`.
- Шрифты Manrope + Inter подключаются локально через @fontsource, без внешних запросов.
- Никаких аккаунтов, бэкенда, аналитики и внешних API в runtime.
- Домашняя программа использует только выбранные пользователем движения (плюс более лёгкие/сложные варианты выбранного движения).
- Зал считается полностью оборудованным.
- Прогрессия консервативная: новичковые объёмы, RPE ≤ 8, разгрузки, без 1ПМ и отказа.
- Все данные сохраняются локально; есть экспорт/импорт JSON.
- Git-идентичность пользователя не настроена: коммиты в плане выполнять только после её получения; до этого не выдумывать имя и email.

## Review Focus

1. **Слишком мало домашних движений** — программа должна оставаться сбалансированной и не добавлять невыбранное без подтверждения.
2. **Старт в середине недели / смена дней** — «Сегодня» и статусы недели не должны путать прошедшие, сегодняшние и будущие дни.
3. **Закрытие вкладки во время тренировки и таймера** — активная сессия и отдых восстанавливаются, таймер не врёт после блокировки экрана.
4. **Битый или старый JSON при импорте** — понятная ошибка, текущие данные не уничтожаются.
5. **Двойное нажатие «Подход выполнен» / повторное завершение** — нет дублей, серия и объём не удваиваются.

---

### Task 1: Каркас проекта, Tailwind, тесты

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `.gitignore`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `src/test/setup.ts`, `vitest.config.ts`
- Test: `src/smoke.test.ts`

**Interfaces:**
- Produces: рабочая команда `npm run dev`, `npm run build`, `npm run test`; CSS-токены Tailwind (`bg-surface`, `text-muted`, `accent-gradient` и т.п.).

- [ ] Создать `package.json` со скриптами `dev`, `build`, `preview`, `test`, `test:watch`, зависимостями React, Router, Zustand, Lucide, Fontsource; dev: Vite, TypeScript, Tailwind, Vitest, Testing Library, jsdom.
- [ ] Настроить `vite.config.ts` с `@vitejs/plugin-react` и `@tailwindcss/vite`; `vitest.config.ts` с `environment: 'jsdom'`, setup-файлом и алиасом `@`.
- [ ] В `src/index.css` подключить `@import "tailwindcss"`, шрифты, CSS-переменные палитры, глобальные стили, `prefers-reduced-motion`.
- [ ] Написать smoke-тест: рендер `<App />` содержит текст «СТАРТ»; запустить — падает, пока нет компонента.
- [ ] Реализовать минимальный `App.tsx` с заголовком «СТАРТ», смонтировать в `main.tsx`; тест проходит.
- [ ] `npm install`, `npm run test`, `npm run build` — все зелёные.

### Task 2: Типы, база упражнений, домашние умения

**Files:**
- Create: `src/types.ts`, `src/data/exercises.ts`, `src/data/abilities.ts`
- Test: `src/data/exercises.test.ts`

**Interfaces:**
- Produces: `Exercise`, `ExerciseId`, `HomeAbility`, `Profile`, `Program`, `WorkoutTemplate`, `WorkoutSession`, `SetEntry`, `Feeling`, `AppState`; `EXERCISES: Record<ExerciseId, Exercise>`; `HOME_ABILITIES: HomeAbility[]`; `REQUIRED_EXERCISE_FIELDS`.

- [ ] Написать тест целостности базы: 40–55 упражнений, уникальные ID, заполненные техника (≥3 шага), ошибки (≥2), сложность 1–3, у каждого варианта `easierId/harderId` существует.
- [ ] Тест домашних умений: каждый `HomeAbility` ссылается на существующее упражнение; список покрывает приседания, выпады, отжимания, планку, ягодичный мост, подтягивания, брусья, гантели, эспандер.
- [ ] Реализовать `src/types.ts` строго по дизайну (раздел 9.3) плюс типы для теплой разминки.
- [ ] Заполнить базу: зал — жимы, тяги, ноги, изоляция; дом — тело, турник, брусья, гантели, эспандер; у каждого упражнения русские инструкции, подсказки и ошибки.
- [ ] `npm run test` — зелёный.

### Task 3: Генератор программы и прогрессия

**Files:**
- Create: `src/features/program/generator.ts`, `src/features/program/progression.ts`, `src/features/program/generator.test.ts`, `src/features/program/progression.test.ts`
- Modify: `src/types.ts` (только если тесты выявят нехватку полей)

**Interfaces:**
- Produces: `generateProgram(profile: Profile, now?: Date): Program`; `phaseForWeek(weekIndex, totalWeeks): ProgramPhase`; `suggestNextWeight(input: { lastWeight?: number; allSetsDone: boolean; feeling?: Feeling; isBodyweight: boolean; exerciseId: string }): WeightSuggestion`.
- Consumes: `EXERCISES`, `HOME_ABILITIES`, типы из Task 2.

- [ ] Тест: для `daysPerWeek` 2/3/4 в программе ровно столько тренировочных дней в каждой неделе, остальные — отдых.
- [ ] Тест: зал → все тренировки содержат 5–6 упражнений, включая основное ножное, жим, тягу и кор; домашние — только выбранные умения и их варианты.
- [ ] Тест: для дома с 3 умениями программа не падает; каждое упражнение принадлежит выбранному движению или его цепочке; сбалансированность не хуже 3 разных паттернов.
- [ ] Тест: срок 4/8/12 создаёт ровно столько недель; разгрузка на 4-й и 8-й только для 8/12; последняя неделя — закрепление.
- [ ] Тест: цель «похудеть» добавляет финишер только для зала/дома с кардио и не ломает число упражнений.
- [ ] Реализовать генератор: сплит по дням, назначение на выбранные дни недели (Пн=0), выбор упражнений из доступных, запрет повторов в соседние дни, прескрипции по фазам.
- [ ] Тест прогрессии: «легко» + все подходы → +2,5 кг (или +1–2 повтора для тела); «тяжело» → тот же вес; повтор «тяжело» → −5 %; без последнего веса → стартовое 0/пусто.
- [ ] Реализовать `suggestNextWeight` и `phaseForWeek`; `npm run test` — зелёный.

### Task 4: Store, статистика, экспорт/импорт

**Files:**
- Create: `src/features/store/useAppStore.ts`, `src/features/store/selectors.ts`, `src/features/store/selectors.test.ts`, `src/lib/dates.ts`, `src/lib/validateBackup.ts`, `src/lib/validateBackup.test.ts`
- Test: `src/features/store/useAppStore.test.ts`

**Interfaces:**
- Produces: `useAppStore` с действиями `saveProfile`, `generateNewProgram`, `startSession`, `logSet`, `setFeeling`, `finishSession`, `abandonSession`, `updateBodyWeight`, `importBackup`, `resetAll`; селекторы `selectToday`, `selectWeekProgress`, `selectStreak`, `selectVolumeByWeek`, `selectPRs`.
- Consumes: `generateProgram`, `Program`, `WorkoutSession`, `SetEntry`.

- [ ] Тест селекторов: сегодняшняя тренировка определяется по календарной неделе и выбранным дням; отдых возвращает следующий тренировочный день; серия считается по завершённым сессиям без дублей.
- [ ] Тест: `startSession` не создаёт вторую активную сессию; `finishSession` идемпотентен; повторный вызов не добавляет сессию и не удваивает объём.
- [ ] Тест: экспорт → импорт возвращает эквивалентное состояние; битый JSON / неверная версия отклоняются и не затирают store.
- [ ] Реализовать store с persist (`name: 'start.app.v1'`, `version: 1`, `partialize` без активных таймеров), датами, селекторами.
- [ ] Реализовать `exportBackup(state)` и `importBackup(json)` с валидацией формы и версии.
- [ ] `npm run test` — зелёный.

### Task 5: Каркас приложения и онбординг

**Files:**
- Create: `src/app/AppShell.tsx`, `src/app/router.tsx`, `src/components/*` (Card, GradientButton, ProgressRing, PageHeader, BottomNav, Chip, Stepper, SegmentedControl, Sheet), `src/features/onboarding/OnboardingPage.tsx`, `src/features/onboarding/steps.ts`
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/features/onboarding/OnboardingPage.test.tsx`

**Interfaces:**
- Produces: маршруты `/onboarding`, `/`, `/plan`, `/progress`, `/profile`, `/workout/:sessionId`, `/workout/:sessionId/summary`; `OnboardingDraft` и `defaultDraft`; сохранение профиля через `saveProfile` + `generateNewProgram`.

- [ ] Тест: онбординг нельзя продолжить без имени? — имя необязательно; нельзя продолжить без цели и места; домашний шаг требует минимум одного умения; итог показывает выбранные дни/срок.
- [ ] Реализовать UI-примитивы в стиле «Пульс»: стеклянные карточки, градиентная кнопка, кольцо, нижняя навигация с safe-area.
- [ ] Реализовать онбординг: приветствие, имя, цель, место, домашние умения, дни в неделю + конкретные дни, срок, итог, генерация.
- [ ] Подключить роутер и guard: без профиля редирект на `/onboarding`; после генерации — на `/`.
- [ ] `npm run test` и `npm run build` — зелёные.

### Task 6: «Сегодня» и «План»

**Files:**
- Create: `src/features/today/TodayPage.tsx`, `src/features/plan/PlanPage.tsx`, `src/components/WeekStrip.tsx`, `src/components/WorkoutCard.tsx`
- Test: `src/features/today/TodayPage.test.tsx`

**Interfaces:**
- Produces: экраны с реальными данными программы; переход на тренировку создаёт сессию через `startSession`.
- Consumes: `selectToday`, `selectWeekProgress`, `selectStreak`, `useAppStore`.

- [ ] Тест: если сегодня тренировочный день — карточка «Сегодня» показывает шаблон и кнопку «Начать»; если отдых — карточку восстановления и дату следующей тренировки.
- [ ] Реализовать «Сегодня»: приветствие, серия, кольцо недели, карточка тренировки/отдыха, полоска дней, мини-статистика.
- [ ] Реализовать «План»: переключатель недель, карточки дней со статусами (сделано/сегодня/впереди/отдых/пропущено), раскрытие упражнений.
- [ ] Реализовать перенос тренировки на свободный день недели с обновлением статусов.
- [ ] `npm run test` — зелёный.

### Task 7: Плеер тренировки

**Files:**
- Create: `src/features/workout/WorkoutPage.tsx`, `src/features/workout/WorkoutSummaryPage.tsx`, `src/features/workout/SetLogger.tsx`, `src/features/workout/RestOverlay.tsx`, `src/features/workout/useRestTimer.ts`, `src/features/workout/ExerciseSheet.tsx`, `src/lib/feedback.ts`
- Test: `src/features/workout/useRestTimer.test.ts`, `src/features/workout/SetLogger.test.tsx`

**Interfaces:**
- Produces: активная тренировка с логированием подходов, таймером по timestamp, вибрацией/звуком, паузой и восстановлением; summary с оценкой самочувствия.
- Consumes: `useAppStore.logSet/finishSession/abandonSession`, `ExerciseSheet`.

- [ ] Тест таймера: расчёт остатка по `endsAt` корректен после «сна» (передан `now`), +15 с добавляет время, повторный старт не плодит интервалы.
- [ ] Тест логгера: двойной клик «Подход выполнен» создаёт один entry; вес скрыт для упражнений с телом; reps обязательны.
- [ ] Реализовать экран тренировки: прогресс, текущее упражнение, техника в шите, подходы, вес/повторы, кнопка «Подход выполнен», отдых оверлеем.
- [ ] Добавить разминку перед первым упражнением (5-минутный чек-лист) и заминку после последнего; они не попадают в лог подходов.
- [ ] Реализовать автосохранение и восстановление активной сессии после перезагрузки; выход с подтверждением.
- [ ] Реализовать финиш: длительность, подходы, тоннаж, оценка, заметка; сохранение идемпотентно.
- [ ] `npm run test` — зелёный.

### Task 8: «Прогресс» и «Профиль»

**Files:**
- Create: `src/features/progress/ProgressPage.tsx`, `src/features/progress/Heatmap.tsx`, `src/features/progress/VolumeChart.tsx`, `src/features/profile/ProfilePage.tsx`, `src/features/profile/BackupCard.tsx`, `src/features/profile/BodyWeightCard.tsx`
- Test: `src/features/progress/ProgressPage.test.tsx`

**Interfaces:**
- Produces: экраны статистики и настроек; экспорт/импорт, журнал веса, сброс с подтверждением, смена программы, дисклеймер.

- [ ] Тест: пустое состояние прогресса показывает «Пока нет тренировок» и не рисует пустые графики; после завершённой сессии появляются серия, объём и запись в heatmap.
- [ ] Реализовать «Прогресс»: метрики, heatmap 8–12 недель, SVG-график объёма, личные рекорды, журнал веса тела.
- [ ] Реализовать «Профиль»: данные, программа, экспорт (скачивание), импорт (файл/текст) с ошибкой без потери данных, сброс, звук/вибрация, безопасность, версия.
- [ ] `npm run test` — зелёный.

### Task 9: PWA, иконки, офлайн

**Files:**
- Modify: `vite.config.ts`, `index.html`
- Create: `public/icons/icon.svg`, `scripts/generate-icons.mjs`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`
- Test: `src/pwa.test.ts` (проверка манифеста в сборке)

**Interfaces:**
- Produces: установимый манифест «СТАРТ», service worker с precache, офлайн-загрузка, автообновление.

- [ ] Добавить `VitePWA` с `registerType: 'autoUpdate'`, manifest (ru, standalone, theme/background `#07080F`, icons 192/512/maskable), `workbox.globPatterns` с js/css/html/png/svg/woff2.
- [ ] Сгенерировать PNG-иконки из SVG-логотипа (градиент + «С»/стрелка вверх); добавить apple-touch-icon.
- [ ] Тест сборки: в `dist` есть `manifest.webmanifest`, `sw.js`, иконки; манифест содержит корректные поля.
- [ ] `npm run build` и `npm run preview`; в браузере проверить установку и офлайн-перезагрузку.
- [ ] Добавить мягкое уведомление об обновлении и подсказку установки.

### Task 10: Полировка, документация, приёмка

**Files:**
- Create: `AGENTS.md`, `README.md`
- Modify: экраны по результатам проверки

**Interfaces:**
- Produces: готовое приложение, инструкция запуска, список проверок.

- [ ] Проверить 360×800, 390×844, 430×932: нет горизонтального скролла, тап-зоны ≥ 44 px, контраст, фокус, reduced motion.
- [ ] Пройти E2E в браузере: онбординг (зал и дом) → программа → тренировка → все подходы → сохранение → прогресс → перезагрузка.
- [ ] Проверить битый импорт, двойные нажатия, выход из тренировки, офлайн.
- [ ] `npm run test`, `npm run build` — зелёные; консоль без ошибок.
- [ ] Написать `README.md` (запуск, сборка, установка на телефон, хранение данных) и `AGENTS.md` проекта.
- [ ] Показать пользователю адрес запуска и ограничения; дождаться приёмки.
