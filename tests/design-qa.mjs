// Design QA Test Run · FilmCard (ЛР 21 · Завдання 4–6)
// Запуск: npm run build && npx vite preview --port 4173 &  →  QA_URL=http://localhost:4173 npm run qa
// Кожен тест-кейс = рядок протоколу LENS-DQA-01…06 і QA-пін у Figma.
import { chromium } from 'playwright';
import fs from 'node:fs';

const URL = process.env.QA_URL ?? 'http://localhost:4173';
const OUT = process.env.QA_OUT ?? 'tests/results';
fs.mkdirSync(OUT, { recursive: true });

const results = [];
const record = (id, dim, expected, actual, pass) => results.push({ id, dim, expected, actual, status: pass ? 'Pass' : 'Fail' });
const px = (v) => Math.round(parseFloat(v));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(URL);
await page.waitForSelector('[data-qa="stand-frame"] article');

const story = (name) => page.getByRole('button', { name, exact: true }).click();
const stand = (w) => page.click(`[data-stand="${w}"]`).then(() => page.waitForTimeout(450));
const card = () => page.locator('[data-qa="stand-frame"] article');

// ── LENS-DQA-01 · Tokens & Visual Fidelity ─────────────────────────────
await story('Rent');
await stand(448);
{
  const r = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const toRgb = (hex) => { const n = parseInt(hex.trim().slice(1), 16); return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`; };
    const resolve = (name) => { let v = root.getPropertyValue(name).trim(); while (v.startsWith('var(')) v = root.getPropertyValue(v.slice(4, -1)).trim(); return v; };
    const art = document.querySelector('[data-qa="stand-frame"] article');
    const cta = art.querySelector('[data-part="cta"]');
    const tag = art.querySelector('[data-part="status-tag"]');
    const cs = (el) => getComputedStyle(el);
    return {
      cardBg: [cs(art).backgroundColor, toRgb(resolve('--film-card-bg'))],
      cardBorder: [cs(art).borderTopColor, toRgb(resolve('--film-card-border'))],
      ctaBg: [cs(cta).backgroundColor, toRgb(resolve('--film-card-cta-bg'))],
      tagText: [cs(tag).color, toRgb(resolve('--film-card-tag-rent-text'))],
      chain: root.getPropertyValue('--film-card-cta-bg').trim(),
    };
  });
  await story('Unavailable (Alert)');
  const alert = await page.evaluate(() => {
    const tag = document.querySelector('[data-qa="stand-frame"] [data-part="status-tag"]');
    const rgb = (s) => s.match(/\d+/g).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const [a, b] = [lum(rgb(getComputedStyle(tag).color)), lum(rgb(getComputedStyle(tag).backgroundColor))];
    return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 10) / 10;
  });
  await story('Rent');
  const ok = ['cardBg', 'cardBorder', 'ctaBg', 'tagText'].every((k) => r[k][0] === r[k][1]) && alert >= 4.5;
  record('LENS-DQA-01', 'Tokens & Visual Fidelity',
    'Computed-кольори = токени: --film-card-cta-bg → var(--color-accent) → #C99A48 (rgb(201, 154, 72)); фон, рамка, тег — з --film-card-*; контраст alert-тегу ≥ 4.5:1',
    `cta ${r.ctaBg[0]} (токен ${r.ctaBg[1]}), bg ${r.cardBg[0]}, border ${r.cardBorder[0]}; --film-card-cta-bg = ${r.chain}; контраст alert-тегу ${alert}:1`, ok);
}

// ── LENS-DQA-02 · Layout & Box Model ──────────────────────────────────
{
  const r = await page.evaluate(() => {
    const art = document.querySelector('[data-qa="stand-frame"] article');
    const cs = getComputedStyle(art);
    const poster = art.querySelector('[aria-hidden="true"]').getBoundingClientRect();
    const badge = art.querySelector('[aria-hidden="true"] span:last-child').getBoundingClientRect();
    const cta = getComputedStyle(art.querySelector('[data-part="cta"]'));
    return { pad: cs.paddingTop, gap: cs.columnGap, radius: cs.borderTopLeftRadius, poster: `${Math.round(poster.width)}×${Math.round(poster.height)}`, badgeH: Math.round(badge.height), ctaRadius: cta.borderTopLeftRadius };
  });
  const ok = px(r.pad) === 12 && px(r.gap) === 12 && px(r.radius) === 12 && r.poster === '64×96' && px(r.ctaRadius) === 8 && r.badgeH >= 19 && r.badgeH <= 21;
  record('LENS-DQA-02', 'Layout & Box Model',
    'padding 12, gap 12, radius 12, постер 64×96, radius CTA 8, бейдж платформи в 1 рядок (у Figma 20 px), похибка ≤ 1 px',
    `padding ${r.pad}, gap ${r.gap}, radius ${r.radius}, постер ${r.poster}, CTA radius ${r.ctaRadius}, бейдж платформи ${r.badgeH} px`, ok);
}

// ── LENS-DQA-03 · States & Variants ───────────────────────────────────
{
  const sel = page.locator('#c-status');
  const st = {};
  for (const s of ['included', 'rent', 'unavailable', 'loading']) {
    await sel.selectOption(s);
    st[s] = await card().evaluate((a) => ({
      status: a.dataset.status, busy: a.getAttribute('aria-busy'),
      tag: a.querySelector('[data-part="status-tag"]')?.textContent.trim() ?? null,
      cta: a.querySelector('[data-part="cta"]')?.textContent.trim() ?? null,
    }));
  }
  await sel.selectOption('rent');
  await page.check('#c-isDisabled');
  const dis = await card().locator('[data-part="cta"]').evaluate((b) => ({ disabled: b.disabled, bg: getComputedStyle(b).backgroundColor }));
  await page.uncheck('#c-isDisabled');
  const ok = st.included.tag === 'У твоїй підписці' && st.included.cta === 'Дивитися' && st.rent.tag === 'Оренда · 99 грн' && st.rent.cta === 'Орендувати · 99 грн'
    && st.unavailable.tag === 'Немає в підписках' && st.unavailable.cta === 'Сповістити мене' && st.loading.busy === 'true' && st.loading.cta === null && dis.disabled;
  record('LENS-DQA-03', 'States & Variants',
    'included → «У твоїй підписці» + «Дивитися»; rent → «Оренда · 99 грн» + «Орендувати · 99 грн»; unavailable → «Немає в підписках» + «Сповістити мене»; loading → aria-busy, без кнопок; isDisabled → disabled + bg --film-card-cta-disabled-bg',
    `included «${st.included.tag}»/«${st.included.cta}»; rent «${st.rent.tag}»/«${st.rent.cta}»; unavailable «${st.unavailable.tag}»/«${st.unavailable.cta}»; loading aria-busy=${st.loading.busy}; disabled=${dis.disabled} (${dis.bg})`, ok);
}

// ── LENS-DQA-04 · Interactive Behavior & Callbacks ────────────────────
{
  await story('Rent');
  await page.getByRole('button', { name: 'Очистити' }).click();
  await card().locator('[data-part="cta"]').click();
  await card().locator('[data-part="watched"]').click();
  await story('Unavailable (Alert)');
  await card().locator('[data-part="cta"]').click();
  const pressed = await card().locator('[data-part="cta"]').getAttribute('aria-pressed');
  await story('Rent');
  await page.check('#c-isDisabled');
  await card().locator('[data-part="cta"]').click({ force: true });
  await page.uncheck('#c-isDisabled');
  await page.fill('#c-price', '0');
  const free = (await card().locator('[data-part="cta"]').textContent()).trim();
  await page.fill('#c-price', '');
  const noPrice = await card().evaluate((a) => a.dataset.status);
  await page.fill('#c-price', '99');
  const log = (await page.locator('[data-qa="actions-log"] li').allTextContents()).map((t) => t.replace(/^\S+\s/, '')).reverse();
  const ok = log[0] === 'onRent("past-lives", 99)' && log[1] === 'onWatchedChange("past-lives", true)' && log[2] === 'onNotifyChange("perfect-days", true)' && log.length === 3 && pressed === 'true' && free === 'Дивитися безкоштовно' && noPrice === 'unavailable';
  record('LENS-DQA-04', 'Interactive Behavior & Callbacks',
    'Actions Log: onRent("past-lives", 99) → onWatchedChange(…, true) → onNotifyChange("perfect-days", true); disabled CTA не викликає колбек; price 0 → «Дивитися безкоштовно»; rent без ціни → unavailable',
    `log: ${log.join(' → ')}; aria-pressed=${pressed}; price 0 → «${free}»; без ціни → ${noPrice}`, ok);
}

// ── LENS-DQA-05 · Responsive & Overflow ───────────────────────────────
{
  await story('Long title (80+)');
  const rows = [];
  for (const w of [1200, 960, 720, 448, 288]) {
    await stand(w);
    rows.push(await page.evaluate((w) => {
      const f = document.querySelector('[data-qa="stand-frame"]');
      const title = f.querySelector('h3 button');
      const lh = parseFloat(getComputedStyle(title).lineHeight);
      return { w, scroll: f.scrollWidth > f.clientWidth + 1, lines: Math.round(title.getBoundingClientRect().height / lh) };
    }, w));
  }
  const ok = rows.every((r) => !r.scroll && r.lines <= 2);
  record('LENS-DQA-05', 'Responsive & Overflow',
    'На 1200 / 960 / 720 / 448 / 288 px немає горизонтального скролу; назва 80+ символів — максимум 2 рядки (line-clamp-2)',
    rows.map((r) => `${r.w}: ${r.scroll ? 'СКРОЛ' : 'ok'}, ${r.lines} рядк.`).join('; '), ok);
}

// ── LENS-DQA-06 · Accessibility & Hit Areas ───────────────────────────
{
  await story('Rent');
  await stand(720);
  const hit = await page.evaluate(() => {
    const a = document.querySelector('[data-qa="stand-frame"] article');
    // Реальна зона натискання: від центру в 4 боки, поки elementFromPoint повертає цей елемент
    const probe = (el) => {
      const b = el.getBoundingClientRect();
      const cx = Math.floor(b.x + b.width / 2), cy = Math.floor(b.y + b.height / 2);
      const hits = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); };
      const reach = (dx, dy) => { let d = 0; while (d < 60 && hits(cx + dx * (d + 1), cy + dy * (d + 1))) d++; return d; };
      return { w: reach(-1, 0) + reach(1, 0) + 1, h: reach(0, -1) + reach(0, 1) + 1 };
    };
    return { cta: probe(a.querySelector('[data-part="cta"]')), watched: probe(a.querySelector('[data-part="watched"]')), live: !!a.querySelector('[aria-live="polite"]') };
  });
  await page.mouse.click(5, 5);
  let ringOk = false;
  for (let i = 0; i < 40 && !ringOk; i++) {
    await page.keyboard.press('Tab');
    ringOk = await page.evaluate(() => {
      const el = document.activeElement;
      return !!el?.closest('[data-qa="stand-frame"]') && el.dataset.part === 'cta' && getComputedStyle(el).boxShadow.includes('rgb(168, 123, 46)');
    });
  }
  const ok = hit.cta.h >= 44 && hit.watched.h >= 44 && hit.watched.w >= 44 && hit.live && ringOk;
  record('LENS-DQA-06', 'Accessibility & Hit Areas',
    'Зона натискання CTA і бейджа «переглянуто» ≥ 44×44 px на робочому полі ≤ 720 px; Tab → кільце 2 px --film-card-focus-ring (#A87B2E); aria-live="polite" для зміни статусу',
    `CTA hit ${hit.cta.w}×${hit.cta.h}, бейдж hit ${hit.watched.w}×${hit.watched.h}; фокус-кільце ${ringOk ? 'є' : 'немає'}; aria-live ${hit.live ? 'є' : 'немає'}`, ok);
}

await page.screenshot({ path: `${OUT}/last-run.png` });
await browser.close();

const md = ['| ID тесту | Вимір перевірки | Очікуваний результат (Figma Spec) | Фактичний результат (Code / DevTools) | Статус |', '|---|---|---|---|---|',
  ...results.map((r) => `| ${r.id} | ${r.dim} | ${r.expected} | ${r.actual} | ${r.status} |`)].join('\n');
fs.writeFileSync(`${OUT}/design-qa.json`, JSON.stringify({ url: URL, date: new Date().toISOString(), results, errors }, null, 2));
fs.writeFileSync(`${OUT}/design-qa.md`, md + '\n');
console.log(results.map((r) => `${r.status.padEnd(4)} ${r.id} · ${r.dim}\n      ${r.actual}`).join('\n'));
console.log(`\n${results.filter((r) => r.status === 'Pass').length}/${results.length} Pass${errors.length ? ' · page errors: ' + errors.join(' | ') : ''}`);
