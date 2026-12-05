## Summary of Changes
<!-- Що змінено в токенах, пропсах або стилях і навіщо це користувачеві -->

## Visual Diff (Before / After)
- Playground: https://stackblitz.com/github/OWNER/lens-film-card/tree/BRANCH
- Figma: версія у Version History, посилання на секцію

## Як перевірити
1. `npm install && npm run dev`
2. Playground → Stories → ...
3. `QA_URL=http://localhost:4173 npm run qa` — усі LENS-DQA мають бути Pass

## Design Review (дизайнер)
- [ ] Відповідає новій версії Figma (Version History)
- [ ] Контраст тексту ≥ 4.5:1 (для статусів — ціль вказана в Summary)
- [ ] На стенді 1200 / 960 / 720 / 448 / 288 px немає візуальних поломок
- [ ] Залежні стани (included / rent / unavailable / loading / disabled / focus-visible) виглядають консистентно

## Code Review (розробник)
- [ ] Лише `var(--…)` з токенів, жодного HEX / довільних значень у компоненті
- [ ] Зворотна сумісність `FilmCardProps` (без Breaking Changes)
- [ ] ARIA: aria-label, aria-pressed, aria-live, aria-busy коректні
- [ ] `npm run tokens` відтворює `tokens.css` без ручних правок
- [ ] Design QA Test Run: Pass
