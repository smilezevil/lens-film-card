import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FilmCard } from '../components/FilmCard';
import type { FilmCardProps, FilmCardStatus } from '../components/FilmCard';

type Args = Omit<FilmCardProps, 'onWatch' | 'onRent' | 'onNotifyChange' | 'onWatchedChange' | 'onOpen'>;

const BASE: Args = {
  id: 'past-lives',
  title: 'Past Lives',
  year: 2023,
  genre: 'Романтика',
  duration: '2г 12хв',
  platform: 'Apple TV+',
  price: 99,
  rating: 3,
  status: 'rent',
  isDisabled: false,
  isWatched: false,
  isNotifyOn: false,
};

const LONG_TITLE = 'Залишені: різдвяні канікули в Бартоні — режисерська версія з коментарями і бонусами';

const STORIES: { id: string; name: string; args: Partial<Args> }[] = [
  { id: 'rent', name: 'Rent', args: {} },
  { id: 'included', name: 'Included', args: { id: 'aftersun', title: 'Aftersun', year: 2022, genre: 'Драма', duration: '1г 42хв', platform: 'Netflix', price: undefined, rating: 4, status: 'included' } },
  { id: 'unavailable', name: 'Unavailable (Alert)', args: { id: 'perfect-days', title: 'Perfect Days', year: 2023, genre: 'Драма', duration: '2г 4хв', platform: undefined, price: undefined, rating: 4, status: 'unavailable' } },
  { id: 'loading', name: 'Loading', args: { status: 'loading' } },
  { id: 'disabled', name: 'Disabled', args: { isDisabled: true } },
  { id: 'long', name: 'Long title (80+)', args: { id: 'holdovers', title: LONG_TITLE, platform: 'Megogo', price: 79, rating: 5 } },
];

const STAND = [
  { label: 'Desktop', viewport: 1440, width: 1200 },
  { label: 'Tablet L', viewport: 1024, width: 960 },
  { label: 'Tablet P', viewport: 768, width: 720 },
  { label: 'Mobile L', viewport: 480, width: 448 },
  { label: 'Mobile P Stress', viewport: 320, width: 288 },
] as const;

const TOKENS = ['--color-accent', '--film-card-cta-bg', '--color-status-alert', '--film-card-radius'] as const;

type LogEntry = { t: string; text: string };
const fmt = (v: unknown) => (typeof v === 'string' ? JSON.stringify(v) : String(v));

const ring = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2';

export function StorybookPlayground() {
  const [story, setStory] = useState('rent');
  const [args, setArgs] = useState<Args>(BASE);
  const [stand, setStand] = useState(2);
  const [tab, setTab] = useState<'controls' | 'tokens'>('controls');
  const [log, setLog] = useState<LogEntry[]>([]);
  const [overflow, setOverflow] = useState(false);
  const [tokenValues, setTokenValues] = useState<Record<string, string>>({});
  const frameRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof Args>(k: K, v: Args[K]) => setArgs((a) => ({ ...a, [k]: v }));
  const action = (name: string) => (...a: unknown[]) =>
    setLog((l) => [{ t: new Date().toLocaleTimeString('uk-UA'), text: `${name}(${a.map(fmt).join(', ')})` }, ...l].slice(0, 30));

  const pickStory = (id: string) => {
    setStory(id);
    setArgs({ ...BASE, ...STORIES.find((s) => s.id === id)!.args });
  };

  // QA-індикатор: чи з'явився горизонтальний скрол у рамці стенду
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const check = () => setOverflow(el.scrollWidth > el.clientWidth + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [args, stand]);

  useEffect(() => {
    const cs = getComputedStyle(document.documentElement);
    setTokenValues(Object.fromEntries(TOKENS.map((t) => [t, cs.getPropertyValue(t).trim()])));
  }, []);

  const setToken = (name: string, value: string) => {
    document.documentElement.style.setProperty(name, value);
    setTokenValues((v) => ({ ...v, [name]: value }));
    action('setToken')(name, value);
  };
  const resetTokens = () => {
    TOKENS.forEach((t) => document.documentElement.style.removeProperty(t));
    const cs = getComputedStyle(document.documentElement);
    setTokenValues(Object.fromEntries(TOKENS.map((t) => [t, cs.getPropertyValue(t).trim()])));
  };

  const s = STAND[stand];

  return (
    <div className="flex min-h-screen flex-col bg-surface-page text-text-primary">
      <header className="flex flex-wrap items-center gap-md border-b border-border bg-surface-card px-lg py-sm">
        <span className="text-label font-bold">Lens · Storybook Playground</span>
        <span className="text-meta text-text-tertiary">Components / FilmCard / {STORIES.find((x) => x.id === story)?.name}</span>
        <div role="radiogroup" aria-label="Ширина робочого поля (5-рівневий стенд)" className="ml-auto flex flex-wrap gap-2xs">
          {STAND.map((b, i) => (
            <button
              key={b.width}
              type="button"
              role="radio"
              aria-checked={stand === i}
              data-stand={b.width}
              onClick={() => setStand(i)}
              className={`rounded-pill border px-md py-xs text-meta ${ring} ${stand === i ? 'border-text-primary bg-text-primary text-surface-card' : 'border-border bg-surface-card'}`}
            >
              {b.label} · {b.width}px <span className="opacity-70">[{b.viewport}]</span>
            </button>
          ))}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <nav aria-label="Stories" className="shrink-0 border-b border-border bg-surface-card p-md lg:w-52 lg:border-b-0 lg:border-r">
          <p className="mb-sm text-caption font-bold uppercase tracking-wide text-text-tertiary">Stories</p>
          <ul className="m-0 flex list-none flex-wrap gap-2xs p-0 lg:flex-col">
            {STORIES.map((st) => (
              <li key={st.id}>
                <button
                  type="button"
                  aria-current={story === st.id ? 'true' : undefined}
                  onClick={() => pickStory(st.id)}
                  className={`w-full rounded-md px-sm py-xs text-left text-label ${ring} ${story === st.id ? 'bg-accent-subtle font-semibold' : 'hover:bg-surface-muted'}`}
                >
                  {st.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="flex min-w-0 flex-1 flex-col">
          <section aria-label="Canvas" className="flex-1 overflow-x-auto p-xl">
            <div className="mb-sm flex flex-wrap items-center gap-sm text-meta text-text-tertiary">
              <span>
                Viewport {s.viewport}px → робоче поле <b className="text-text-primary">{s.width}px</b>
              </span>
              <span
                data-qa="overflow-indicator"
                className={`rounded-pill px-sm py-2xs text-caption font-semibold ${overflow ? 'bg-status-alert-bg text-status-alert' : 'bg-status-included-bg text-status-included-text'}`}
              >
                {overflow ? 'Горизонтальний скрол!' : 'Без горизонтального скролу'}
              </span>
            </div>
            <div
              ref={frameRef}
              data-qa="stand-frame"
              style={{ width: s.width }}
              className="max-w-full overflow-x-auto rounded-md bg-surface-card outline-dashed outline-1 outline-offset-4 outline-accent-strong transition-[width] duration-300"
            >
              <FilmCard
                {...args}
                onWatch={action('onWatch')}
                onRent={action('onRent')}
                onNotifyChange={(id, next) => {
                  action('onNotifyChange')(id, next);
                  set('isNotifyOn', next);
                }}
                onWatchedChange={(id, next) => {
                  action('onWatchedChange')(id, next);
                  set('isWatched', next);
                }}
                onOpen={action('onOpen')}
              />
            </div>
          </section>

          <section aria-label="Actions Log" className="border-t border-border bg-surface-card">
            <div className="flex items-center justify-between px-lg py-xs">
              <h2 className="m-0 text-label font-bold">Actions Log</h2>
              <button type="button" onClick={() => setLog([])} className={`rounded-md px-sm py-2xs text-meta text-text-secondary hover:bg-surface-muted ${ring}`}>
                Очистити
              </button>
            </div>
            <ol data-qa="actions-log" aria-live="polite" className="m-0 max-h-40 list-none overflow-y-auto px-lg pb-md font-mono text-meta">
              {log.length === 0 && <li className="text-text-tertiary">Натисни кнопку в картці — тут з'явиться виклик колбека</li>}
              {log.map((e, i) => (
                <li key={i} className="border-t border-border py-2xs first:border-t-0">
                  <span className="text-text-tertiary">{e.t}</span> {e.text}
                </li>
              ))}
            </ol>
          </section>
        </main>

        <aside aria-label="Controls" className="shrink-0 border-t border-border bg-surface-card lg:w-80 lg:border-l lg:border-t-0">
          <div role="tablist" className="flex border-b border-border">
            {(['controls', 'tokens'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`flex-1 px-md py-sm text-label ${ring} ${tab === t ? 'border-b-2 border-accent font-semibold' : 'text-text-secondary'}`}
              >
                {t === 'controls' ? 'Controls' : 'Tokens'}
              </button>
            ))}
          </div>

          {tab === 'controls' ? (
            <div className="grid grid-cols-[96px_1fr] items-center gap-x-sm gap-y-sm p-md text-label">
              <label htmlFor="c-status" className="font-mono text-meta">status</label>
              <select id="c-status" value={args.status} onChange={(e) => set('status', e.target.value as FilmCardStatus)} className={`rounded-sm border border-border px-xs py-2xs ${ring}`}>
                {(['included', 'rent', 'unavailable', 'loading'] as const).map((v) => <option key={v}>{v}</option>)}
              </select>

              <label htmlFor="c-title" className="font-mono text-meta">title</label>
              <div className="flex min-w-0 gap-2xs">
                <input id="c-title" value={args.title} onChange={(e) => set('title', e.target.value)} className={`min-w-0 flex-1 rounded-sm border border-border px-xs py-2xs ${ring}`} />
                <button type="button" title="Довга назва (80+ символів)" onClick={() => set('title', LONG_TITLE)} className={`rounded-sm border border-border px-xs text-meta ${ring}`}>80+</button>
              </div>

              <label htmlFor="c-year" className="font-mono text-meta">year</label>
              <input id="c-year" type="number" value={args.year} onChange={(e) => set('year', Number(e.target.value))} className={`rounded-sm border border-border px-xs py-2xs ${ring}`} />

              <label htmlFor="c-genre" className="font-mono text-meta">genre</label>
              <input id="c-genre" value={args.genre} onChange={(e) => set('genre', e.target.value)} className={`rounded-sm border border-border px-xs py-2xs ${ring}`} />

              <label htmlFor="c-duration" className="font-mono text-meta">duration</label>
              <input id="c-duration" value={args.duration} onChange={(e) => set('duration', e.target.value)} className={`rounded-sm border border-border px-xs py-2xs ${ring}`} />

              <label htmlFor="c-platform" className="font-mono text-meta">platform</label>
              <input id="c-platform" value={args.platform ?? ''} onChange={(e) => set('platform', e.target.value || undefined)} className={`rounded-sm border border-border px-xs py-2xs ${ring}`} />

              <label htmlFor="c-price" className="font-mono text-meta">price</label>
              <input id="c-price" type="number" min={0} value={args.price ?? ''} placeholder="undefined" onChange={(e) => set('price', e.target.value === '' ? undefined : Number(e.target.value))} className={`rounded-sm border border-border px-xs py-2xs ${ring}`} />

              <label htmlFor="c-rating" className="font-mono text-meta">rating</label>
              <div className="flex items-center gap-xs">
                <input id="c-rating" type="range" min={0} max={5} step={1} value={args.rating} onChange={(e) => set('rating', Number(e.target.value))} className="flex-1 accent-accent-strong" />
                <span className="w-4 text-right font-mono text-meta">{args.rating}</span>
              </div>

              {(['isDisabled', 'isWatched', 'isNotifyOn'] as const).map((k) => (
                <div key={k} className="contents">
                  <label htmlFor={`c-${k}`} className="font-mono text-meta">{k}</label>
                  <input id={`c-${k}`} type="checkbox" checked={!!args[k]} onChange={(e) => set(k, e.target.checked)} className="h-4 w-4 justify-self-start accent-accent-strong" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-md p-md text-label">
              <p className="m-0 text-meta text-text-secondary">
                Зміна CSS-змінної в <code>:root</code> одразу каскадом оновлює картку: <code>--film-card-cta-bg</code> посилається на <code>--color-accent</code>.
              </p>
              {TOKENS.map((t) => (
                <div key={t} className="flex flex-col gap-2xs">
                  <label htmlFor={`t-${t}`} className="font-mono text-meta">{t}</label>
                  <div className="flex gap-xs">
                    {t.includes('radius') ? null : (
                      <input
                        type="color"
                        aria-label={`Колір ${t}`}
                        value={/^#[0-9a-f]{6}$/i.test(tokenValues[t] ?? '') ? tokenValues[t] : '#c99a48'}
                        onChange={(e) => setToken(t, e.target.value)}
                        className="h-8 w-10 cursor-pointer rounded-sm border border-border"
                      />
                    )}
                    <input
                      id={`t-${t}`}
                      value={tokenValues[t] ?? ''}
                      onChange={(e) => setToken(t, e.target.value)}
                      className={`min-w-0 flex-1 rounded-sm border border-border px-xs py-2xs font-mono text-meta ${ring}`}
                    />
                  </div>
                </div>
              ))}
              <button type="button" onClick={resetTokens} className={`self-start rounded-md border border-border px-md py-xs ${ring}`}>
                Скинути токени
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
