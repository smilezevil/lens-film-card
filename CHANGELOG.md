# Changelog · Lens FilmCard

Формат — [Keep a Changelog](https://keepachangelog.com/uk/1.1.0/), версії — SemVer.

## [1.1.0] — Token update: статус alert до WCAG AAA

Гілка `feat/ds-film-card-v1.1` · Figma Version History: `v1.1-token-update`.

### Changed
- Новий примітив `color.red.800` = `#8A2424`.
- Семантичний `color-status-alert`: `{color.red.700}` → `{color.red.800}`. Каскадом оновлюються `film-card-tag-alert-text`, `film-card-tag-alert-border` і кнопка «Сповістити мене».
- Контраст тексту тегу «Немає в підписках» на `color-status-alert-bg`: **6.1:1 → 7.7:1** (WCAG AAA ≥ 7:1).

### Fixed
- Бейдж платформи по центру постера, як у Figma (`left-1/2 -translate-x-1/2`); раніше був притиснутий ліворуч.

### Compatibility
- `FilmCardProps` без змін — Breaking Changes немає.
- Ризик каскаду: `color-status-alert` використовують і екрани ЛР 20 — перевірено в Figma, контраст там теж зріс.

### Regression
- Design QA Test Run LENS-DQA-01…06: **6/6 Pass** (`tests/results/design-qa.md`).

## [1.0.0] — Component Release

### Added
- **Design Tokens:** `tokens/tokens.json` у форматі W3C DTCG, 3 рівні: Primitive (42) → Semantic (49) → Component · FilmCard (31). Збірка Style Dictionary → `src/styles/tokens.css` (`:root`, посилання як `var(--…)`) і `tailwind.tokens.cjs` → `tailwind.config.js`.
- **FilmCard:** React + TypeScript + Tailwind. Стани `included` / `rent` / `unavailable` / `loading`, `isDisabled`, `isWatched`, `isNotifyOn`. Колбеки `onWatch`, `onRent`, `onNotifyChange`, `onWatchedChange`, `onOpen`.
- **Props API:** `FilmCardProps` з JSDoc. Назви 1:1 з Component Properties у Figma (camelCase).
- **Responsive:** container queries. ≥ 800 px — рядок з колонкою «рейтинг + CTA», 360–799 — компактний, < 360 — вертикальний футер. Назва — `line-clamp-2`.
- **Accessibility:** `<article aria-labelledby>`, `aria-pressed`, `aria-busy`, `aria-live="polite"`, зона натискання 44×44, кільце `:focus-visible` з `--film-card-focus-ring`.
- **Storybook Playground:** Stories, 5-рівневий стенд (1200 / 960 / 720 / 448 / 288), Controls, Tokens (живий каскад), Actions Log, індикатор горизонтального скролу.

### Fixed (Design QA)
- **BUG-01** · LENS-DQA-06 · A11y · Major / P2 — зона натискання CTA 28 px і бейджа 20 px → 44×44.
- **BUG-02** · LENS-DQA-05 · Responsive · Critical / P1 — горизонтальний скрол на 288 px → футер вертикальний, CTA на всю ширину.
- **BUG-03** · LENS-DQA-02 · Layout · Minor / P3 — бейдж «Apple TV+» переносився на 2 рядки (30 px) → один рядок (19 px).

### Status
- Design QA 6/6 Pass · `tsc` без помилок · готовий до продакшену.
