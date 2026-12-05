/**
 * Контракт компонента FilmCard (Dev-Ready Blueprint, ЛР 21 · Завдання 2).
 * Назви пропсів 1:1 збігаються з Component Properties у Figma (camelCase).
 */

/** Стан доступності фільму. Figma: variant `status`. */
export type FilmCardStatus = 'included' | 'rent' | 'unavailable' | 'loading';

export interface FilmCardProps {
  // ── Data Props ────────────────────────────────────────────────
  /** Стабільний ідентифікатор фільму; передається в усі колбеки. */
  id: string;
  /**
   * Назва фільму. Figma: TEXT `title`.
   * Overflow: максимум 2 рядки (`line-clamp-2`), далі «…»; повна назва лишається в DOM
   * (її читає скрінрідер) і дублюється в атрибуті `title`. Порожній рядок → «Без назви».
   */
  title: string;
  /** Рік виходу. Figma: TEXT `year` (у макеті — рядок, у коді — число). */
  year: number;
  /** Жанр одним словом. Figma: TEXT `genre`. */
  genre: string;
  /** Тривалість у вигляді «2г 12хв». Figma: TEXT `duration`. */
  duration: string;
  /** Стрімінгова платформа (Netflix, Apple TV+…). Figma: TEXT `platform`. Для `unavailable` не показується. */
  platform?: string;
  /**
   * Ціна оренди в гривнях. Figma: TEXT `price` («99 грн»).
   * Обов'язкова для `status="rent"`; `0` → тег «Безкоштовно» і кнопка «Дивитися безкоштовно»; відсутня при `rent` → картка
   * поводиться як `unavailable` (нічого не продаємо без ціни). Від'ємні значення → 0.
   */
  price?: number;
  /** Оцінка 0–5, ціле. Поза межами обрізається до 0…5. Figma: зірки rating-on / rating-off. */
  rating: number;
  /** URL постера. Відсутній або помилка завантаження → плейсхолдер з назвою (без зламу розміру 64×96). */
  posterUrl?: string;

  // ── State & Variant Props ─────────────────────────────────────
  /** Стан картки. Figma: variant `status`. `loading` показує skeleton і блокує всі дії. */
  status: FilmCardStatus;
  /** Блокує головну дію (напр., офлайн або йде оплата). Figma: variant `isDisabled`. За замовчуванням `false`. */
  isDisabled?: boolean;
  /** Позначка «переглянуто» на постері. Figma: BOOLEAN `isWatched`. За замовчуванням `false`. */
  isWatched?: boolean;
  /** Чи увімкнено сповіщення для `unavailable`. За замовчуванням `false`. */
  isNotifyOn?: boolean;

  // ── Event Handlers ────────────────────────────────────────────
  /** Натиснуто «Дивитися» (status="included"). */
  onWatch?: (id: string) => void;
  /** Натиснуто «Орендувати · N грн» (status="rent"). */
  onRent?: (id: string, price: number) => void;
  /** Перемкнуто «Сповістити мене» (status="unavailable"). */
  onNotifyChange?: (id: string, next: boolean) => void;
  /** Перемкнуто бейдж «переглянуто». */
  onWatchedChange?: (id: string, next: boolean) => void;
  /** Натиснуто назву — відкрити сторінку фільму. */
  onOpen?: (id: string) => void;
}
