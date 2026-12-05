import { useState } from 'react';
import { Bell, BellRing, Check, CircleAlert, Play, Star } from 'lucide-react';
import type { FilmCardProps } from './FilmCard.types';

const ring =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-film-card-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-film-card-bg';

// BUG-01: невидима зона натискання 44×44 без зміни вигляду (після DQA-06)
// Псевдоелемент рахується від padding-box, тому для кнопок з рамкою 1 px додаємо ще 1 px.
const hit44y = "relative after:absolute after:inset-x-0 after:-inset-y-2 after:content-['']"; // 28 → 44
const hit44yBordered = "relative after:absolute after:inset-x-0 after:-inset-y-[9px] after:content-['']"; // 26 + 2·9 = 44
const hit44 = "after:absolute after:-inset-[13px] after:content-['']"; // бейдж 18 + 2·13 = 44; елемент уже absolute

const initials = (t: string) => t.split(/[\s:—-]+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('');

export const formatPrice = (price: number) => (price === 0 ? 'Безкоштовно' : `${price} грн`);
const clampRating = (r: number) => Math.max(0, Math.min(5, Math.round(Number.isFinite(r) ? r : 0)));

function Poster({ title, posterUrl, platform, showPlatform }: { title: string; posterUrl?: string; platform?: string; showPlatform: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-film-card-poster bg-film-card-poster-bg" aria-hidden="true">
      {posterUrl && !failed ? (
        <img src={posterUrl} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <span className="grid h-full w-full place-items-center font-display text-heading uppercase text-text-on-inverse">
          {initials(title)}
        </span>
      )}
      {showPlatform && platform && (
        <span className="absolute bottom-2xs left-1/2 max-w-[calc(100%-4px)] -translate-x-1/2 overflow-hidden text-ellipsis whitespace-nowrap rounded-sm bg-surface-hero px-2xs py-2xs text-caption font-semibold leading-none tracking-tight text-text-on-inverse">
          {platform}
        </span>
      )}
    </div>
  );
}

function Rating({ value }: { value: number }) {
  const stars = clampRating(value);
  return (
    <span role="img" aria-label={stars ? `Оцінка ${stars} з 5` : 'Без оцінки'} className="inline-flex gap-film-card-rating-gap">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={12} strokeWidth={0} fill="currentColor" className={i <= stars ? 'text-film-card-rating-on' : 'text-film-card-rating-off'} />
      ))}
    </span>
  );
}

function Skeleton({ id }: { id: string }) {
  const bar = 'rounded-sm bg-film-card-skeleton motion-safe:animate-pulse';
  return (
    <div className="@container w-full">
      <article
        id={id}
        aria-busy="true"
        aria-label="Завантаження фільму"
        data-status="loading"
        className="flex gap-film-card-gap rounded-film-card border border-film-card-border bg-film-card-bg p-film-card-padding"
      >
        <div className={`h-24 w-16 shrink-0 rounded-film-card-poster ${bar}`} />
        <div className="flex min-w-0 flex-1 flex-col gap-film-card-info-gap">
          <div className={`h-4 w-3/5 ${bar}`} />
          <div className={`h-3 w-2/5 ${bar}`} />
          <div className={`h-5 w-24 rounded-pill ${bar}`} />
          <div className="flex items-center justify-between pt-2xs">
            <div className={`h-3 w-16 ${bar}`} />
            <div className={`h-7 w-28 rounded-film-card-cta ${bar}`} />
          </div>
        </div>
      </article>
    </div>
  );
}

export function FilmCard({
  id,
  title,
  year,
  genre,
  duration,
  platform,
  price,
  rating,
  posterUrl,
  status,
  isDisabled = false,
  isWatched = false,
  isNotifyOn = false,
  onWatch,
  onRent,
  onNotifyChange,
  onWatchedChange,
  onOpen,
}: FilmCardProps) {
  if (status === 'loading') return <Skeleton id={id} />;

  const safeTitle = title.trim() || 'Без назви';
  const safePrice = price === undefined ? undefined : Math.max(0, price);
  // rent без ціни нічого не продає → поводиться як unavailable
  const view = status === 'rent' && safePrice === undefined ? 'unavailable' : status;
  const tag =
    view === 'included'
      ? { cls: 'bg-film-card-tag-included-bg border-film-card-tag-included-border text-film-card-tag-included-text', text: 'У твоїй підписці' }
      : view === 'rent'
        ? { cls: 'bg-film-card-tag-rent-bg border-film-card-tag-rent-border text-film-card-tag-rent-text', text: safePrice === 0 ? 'Безкоштовно' : `Оренда · ${formatPrice(safePrice!)}` }
        : { cls: 'bg-film-card-tag-alert-bg border-film-card-tag-alert-border text-film-card-tag-alert-text', text: 'Немає в підписках' };

  return (
    <div className="@container w-full">
      <article
        id={id}
        data-status={view}
        aria-labelledby={`${id}-title`}
        className="flex gap-film-card-gap rounded-film-card border border-film-card-border bg-film-card-bg p-film-card-padding"
      >
        <div className="relative shrink-0 self-start">
          <Poster title={safeTitle} posterUrl={posterUrl} platform={platform} showPlatform={view !== 'unavailable'} />
          <button
            type="button"
            data-part="watched"
            aria-pressed={isWatched}
            aria-label={isWatched ? `Зняти позначку «переглянуто» з «${safeTitle}»` : `Позначити «${safeTitle}» як переглянутий`}
            onClick={() => onWatchedChange?.(id, !isWatched)}
            className={`absolute right-2xs top-2xs grid h-5 w-5 place-items-center rounded-pill border ${hit44} ${ring} ${
              isWatched ? 'border-accent bg-accent text-on-accent' : 'border-text-secondary bg-surface-card'
            }`}
          >
            {isWatched && <Check size={12} strokeWidth={3} />}
          </button>
        </div>

        <span className="sr-only" aria-live="polite" data-part="live">
          {view === 'unavailable' && isNotifyOn ? `Сповіщення про «${safeTitle}» увімкнено` : ''}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-film-card-info-gap @[800px]:flex-row @[800px]:items-center @[800px]:gap-film-card-gap">
          <div className="flex min-w-0 flex-1 flex-col gap-film-card-info-gap">
            <h3 className="m-0 text-film-card-title font-semibold leading-5">
              <button
                type="button"
                id={`${id}-title`}
                title={safeTitle}
                onClick={() => onOpen?.(id)}
                className={`line-clamp-2 rounded-sm text-left text-film-card-title-color [overflow-wrap:anywhere] hover:underline ${ring}`}
              >
                {safeTitle}
              </button>
            </h3>
            <p className="m-0 text-film-card-meta leading-4 text-film-card-meta-color">
              {year} · {genre} · {duration}
            </p>
            <span
              data-part="status-tag"
              className={`inline-flex max-w-full items-center gap-2xs self-start rounded-pill border px-sm py-2xs text-film-card-tag font-medium leading-[14px] ${tag.cls}`}
            >
              {view === 'included' && <Check size={10} strokeWidth={3} className="text-status-included-icon" aria-hidden="true" />}
              {view === 'unavailable' && <CircleAlert size={11} aria-hidden="true" />}
              {tag.text}
            </span>
          </div>

          <div data-part="footer" className="flex flex-col items-stretch gap-sm pt-2xs @[360px]:flex-row @[360px]:flex-wrap @[360px]:items-center @[360px]:justify-between @[800px]:flex-col @[800px]:flex-nowrap @[800px]:items-end @[800px]:pt-0">
            <Rating value={rating} />
            {view === 'unavailable' ? (
              <button
                type="button"
                data-part="cta"
                aria-pressed={isNotifyOn}
                onClick={() => onNotifyChange?.(id, !isNotifyOn)}
                className={`inline-flex h-7 items-center justify-center gap-sm whitespace-nowrap rounded-film-card-cta border border-film-card-tag-alert-border bg-surface-card px-md text-film-card-meta font-medium text-film-card-tag-alert-text ${hit44yBordered} ${ring}`}
              >
                {isNotifyOn ? <BellRing size={14} aria-hidden="true" /> : <Bell size={14} aria-hidden="true" />}
                {isNotifyOn ? 'Сповіщення увімкнено' : 'Сповістити мене'}
              </button>
            ) : (
              <button
                type="button"
                data-part="cta"
                disabled={isDisabled}
                onClick={() => (view === 'rent' ? onRent?.(id, safePrice!) : onWatch?.(id))}
                aria-label={view === 'rent' ? `Орендувати «${safeTitle}» за ${formatPrice(safePrice!)}` : `Дивитися «${safeTitle}»${platform ? ` на ${platform}` : ''}`}
                className={`inline-flex h-7 items-center justify-center gap-sm whitespace-nowrap rounded-film-card-cta px-md text-film-card-meta font-medium text-film-card-cta-text ${hit44y} ${ring} ${
                  isDisabled ? 'cursor-not-allowed bg-film-card-cta-disabled-bg' : 'bg-film-card-cta-bg'
                }`}
              >
                <Play size={14} aria-hidden="true" />
                {view === 'rent' ? (safePrice === 0 ? 'Дивитися безкоштовно' : `Орендувати · ${formatPrice(safePrice!)}`) : 'Дивитися'}
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
