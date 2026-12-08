# Lens · FilmCard — Design-to-Code

Компонент картки фільму застосунку **Lens** і повний конвеєр Design-to-Code: Figma Variables → W3C `tokens.json` → Style Dictionary → CSS-змінні + Tailwind → React-компонент → Storybook-style Playground → Design QA.

ЛР 21 «Design-to-Code та Design Engineering» · курс «UX-проєктування та основи продуктового дизайну».

- **Playground (StackBlitz):** `https://stackblitz.com/github/smilezevil/lens-film-card`
- **Figma:** [секція «лаба 21»](https://www.figma.com/design/vMTe9k7OVKYdHFpn7ZfrmM?node-id=453-14385)

## Запуск

```bash
npm install
npm run dev        # спершу збирає токени (npm run tokens), потім Vite
```

## Структура

| Шлях | Що це |
|---|---|
| `tokens/tokens.json` | Токени у форматі W3C DTCG (`$type`, `$value`, посилання `{…}`): **primitive → semantic → component** |
| `scripts/build-tokens.mjs` | Style Dictionary: `tokens.json` → `src/styles/tokens.css` і `tailwind.tokens.cjs` |
| `src/styles/tokens.css` | Згенеровані CSS Custom Properties у `:root` (посилання лишаються `var(--…)`, остаточне значення — у коментарі) |
| `tailwind.config.js` | `theme.extend` з токенів; primitive-токени в Tailwind не потрапляють |
| `src/components/FilmCard/` | `FilmCard.tsx` і контракт `FilmCard.types.ts` (Props API з JSDoc) |
| `src/playground/StorybookPlayground.tsx` | Вітрина: Stories, 5-рівневий стенд ширин, Controls, Tokens, Actions Log |
| `tests/design-qa.mjs` | Автоматизований Design QA Test Run (LENS-DQA-01…06) |
| `CHANGELOG.md` | Release Notes |

## Рівні токенів

```text
component.film-card.cta-bg  →  semantic.color-accent  →  primitive.color.gold.500 (#C99A48)
--film-card-cta-bg: var(--color-accent);   --color-accent: var(--color-gold-500);   --color-gold-500: #C99A48;
```

Компонент використовує лише `--film-card-*` і семантичні токени. Зміна одного семантичного токена каскадом оновлює всі компонентні, що на нього посилаються. Перевірити можна на вкладці **Tokens** у Playground.

## Design QA

```bash
npm i -D playwright && npx playwright install chromium
npm run build && npx vite preview --port 4173 &
QA_URL=http://localhost:4173 npm run qa      # протокол у tests/results/design-qa.md
```
