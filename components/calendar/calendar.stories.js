import '../button/button.css';
import './calendar.css';
import chevronLeft from './assets/chevron-left.svg?raw';
import chevronRight from './assets/chevron-right.svg?raw';
import chevronDown from './assets/chevron-down.svg?raw';

const FIGMA = 'https://www.figma.com/design/jBcdhFBlFM9zJxmqP2cqnO/HGV---Design-System?node-id=610-12727';

/* ───────── Date helpers (local time, no time-zone drift) ───────── */
const parse = (s) => {
  if (!s) return null;
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/* Accessible labels — German default, English fallback */
const LABELS = {
  de: { prev: 'Vorheriger Monat', next: 'Nächster Monat', month: 'Monat', year: 'Jahr' },
  en: { prev: 'Previous month', next: 'Next month', month: 'Month', year: 'Year' },
};
const labelsFor = (locale) => LABELS[locale.slice(0, 2)] ?? LABELS.en;

const icon = (svg, extra = '') => `<span class="button__icon${extra}" aria-hidden="true">${svg.trim()}</span>`;

/** Weeks of a month, padded with days of the previous/next month to full weeks. */
const monthWeeks = (year, month, weekStartsOn) => {
  const first = new Date(year, month, 1);
  const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7));
  const last = new Date(year, month + 1, 0);
  const end = addDays(last, (weekStartsOn + 6 - last.getDay() + 7) % 7);
  const weeks = [];
  for (let d = start; d <= end; d = addDays(d, 7)) weeks.push([0, 1, 2, 3, 4, 5, 6].map((i) => addDays(d, i)));
  return weeks;
};

/* ───────── Pieces ───────── */
const renderDay = (date, { month, monthFirst, monthLast, start, end, locale, focusIso }) => {
  const t = date.getTime();
  const s = start?.getTime();
  const e = (end ?? start)?.getTime();
  const outside = date.getMonth() !== month;
  let isStart = s !== undefined && t === s;
  let isEnd = e !== undefined && t === e;
  let inRange = s !== undefined && t >= s && t <= e;

  // Figma rule for prev/next-month days: never show a start/end circle.
  // If the range runs past this month's edge, the band fills all padding days on that side.
  if (outside) {
    isStart = isEnd = false;
    inRange = false;
    if (s !== undefined) {
      const first = monthFirst.getTime();
      const last = monthLast.getTime();
      if (t > last) inRange = s <= last && e > last; // trailing days
      if (t < first) inRange = s < first && e >= first; // leading days
    }
  }
  const single = isStart && isEnd;

  const cell = ['calendar__day'];
  if (outside) cell.push('is-outside');
  if (single) cell.push('is-selected');
  else if (isStart) cell.push('is-range-start');
  else if (isEnd) cell.push('is-range-end');
  else if (inRange) cell.push('is-range-body');

  const selected = isStart || isEnd;
  const label = date.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const btn = `<button class="button ${selected ? 'button--primary' : 'button--ghost'} button--xs calendar__day-button" type="button" tabindex="${!outside && iso(date) === focusIso ? 0 : -1}" aria-label="${label}"${selected ? ' aria-pressed="true"' : ''} data-date="${iso(date)}"><span class="button__label">${date.getDate()}</span></button>`;
  return `<td class="${cell.join(' ')}" role="gridcell"${inRange ? ' aria-selected="true"' : ''}>${btn}</td>`;
};

const renderGrid = ({ year, month, start, end, weekStartsOn, locale, titleId }) => {
  const weeks = monthWeeks(year, month, weekStartsOn);
  // Roving tabindex: selected day if it's in this month, otherwise the 1st
  const focusIso = start && start.getMonth() === month && start.getFullYear() === year ? iso(start) : iso(new Date(year, month, 1));
  const head = weeks[0]
    .map((d) => {
      const short = d.toLocaleDateString(locale, { weekday: 'short' }).slice(0, 2);
      const long = d.toLocaleDateString(locale, { weekday: 'long' });
      return `<th class="calendar__weekday" scope="col" abbr="${long}">${short}</th>`;
    })
    .join('');
  const body = weeks
    .map((w) => `<tr>${w.map((d) => renderDay(d, { month, monthFirst: new Date(year, month, 1), monthLast: new Date(year, month + 1, 0), start, end, locale, focusIso })).join('')}</tr>`)
    .join('\n      ');
  return `<table class="calendar__grid" role="grid" aria-labelledby="${titleId}">
    <thead><tr>${head}</tr></thead>
    <tbody>
      ${body}
    </tbody>
  </table>`;
};

const navButton = (dir, label) =>
  `<button class="button button--ghost button--xs calendar__nav calendar__nav--${dir}" type="button" aria-label="${label}">${icon(dir === 'prev' ? chevronLeft : chevronRight)}</button>`;

const picker = (text, label) =>
  `<button class="button button--link button--sm" type="button" aria-haspopup="listbox" aria-label="${label}"><span class="button__label">${text}</span>${icon(chevronDown, ' button__icon--right')}</button>`;

/**
 * Returns the calendar's HTML string (canonical markup).
 * @param {object} o
 * @param {string} o.month         'YYYY-MM' first visible month
 * @param {string} [o.start]       'YYYY-MM-DD' selected day / range start
 * @param {string} [o.end]         'YYYY-MM-DD' range end (omit for a single day)
 * @param {1|2}    [o.months]      1 = single (with month/year pickers), 2 = side-by-side range view
 * @param {0|1}    [o.weekStartsOn] 1 = Monday (default), 0 = Sunday (as drawn in Figma)
 * @param {string} [o.locale]      'de-DE' (default), 'en-US', …
 */
export const renderCalendar = ({ month = '2026-11', start, end, months = 1, weekStartsOn = 1, locale = 'de-DE' } = {}) => {
  const [y, m] = month.split('-').map(Number);
  const L = labelsFor(locale);
  const s = parse(start);
  const e = parse(end);
  const uid = `cal-${Math.random().toString(36).slice(2, 8)}`;

  if (Number(months) === 1) {
    const d = new Date(y, m - 1, 1);
    const titleId = `${uid}-title`;
    return `<div class="calendar">
  <div class="calendar__header">
    ${navButton('prev', L.prev)}
    <div class="calendar__pickers" id="${titleId}" aria-live="polite">
      ${picker(d.toLocaleDateString(locale, { month: 'short' }), `${L.month}: ${d.toLocaleDateString(locale, { month: 'long' })}`)}
      ${picker(String(y), `${L.year}: ${y}`)}
    </div>
    ${navButton('next', L.next)}
  </div>
  ${renderGrid({ year: y, month: m - 1, start: s, end: e, weekStartsOn, locale, titleId })}
</div>`;
  }

  const cols = [0, 1].map((i) => {
    const d = new Date(y, m - 1 + i, 1);
    const titleId = `${uid}-title-${i}`;
    return `<div class="calendar__month">
    <div class="calendar__header">
      ${i === 0 ? navButton('prev', L.prev) : ''}
      <h2 class="calendar__title" id="${titleId}" aria-live="polite">${d.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</h2>
      ${i === 1 ? navButton('next', L.next) : ''}
    </div>
    ${renderGrid({ year: d.getFullYear(), month: d.getMonth(), start: s, end: e, weekStartsOn, locale, titleId })}
  </div>`;
  });
  return `<div class="calendar calendar--range">
  ${cols.join('\n  ')}
</div>`;
};

/* ───────── Day variants (Figma: Component/Calendar/Day) ───────── */
const dayCell = (cls, primary, n) =>
  `<table class="calendar__grid" style="width:40px"><tbody><tr><td class="calendar__day ${cls}"><button class="button ${primary ? 'button--primary' : 'button--ghost'} button--xs calendar__day-button" type="button"><span class="button__label">${n}</span></button></td></tr></tbody></table>`;

export default {
  title: 'Components/Calendar',
  tags: ['!autodocs'], // docs page comes from calendar.mdx
  excludeStories: /^render[A-Z]/, // renderCalendar() is a helper, not a story
  render: (args) => renderCalendar(args),
  parameters: { design: { type: 'figma', url: FIGMA }, layout: 'centered' },
  argTypes: {
    month: { control: 'text', description: "First visible month, `'YYYY-MM'`" },
    start: { control: 'text', description: "Selected day or range start, `'YYYY-MM-DD'`" },
    end: { control: 'text', description: "Range end, `'YYYY-MM-DD'` (empty = single day)" },
    months: { control: 'inline-radio', options: [1, 2], description: '1 = single month with pickers, 2 = two-month range view' },
    weekStartsOn: { control: 'inline-radio', options: [1, 0], description: '1 = Monday (default), 0 = Sunday (as drawn in Figma)' },
    locale: { control: 'text', description: "Locale for weekday/month names and labels. Default `'de-DE'`" },
  },
  args: { month: '2026-11', start: '2026-11-17', end: '2026-11-23', months: 1, weekStartsOn: 1, locale: 'de-DE' },
};

export const Playground = {};

export const SingleDay = { args: { start: '2026-11-17', end: '' } };

export const Range = { args: { start: '2026-11-17', end: '2026-11-23' } };

export const TwoMonths = {
  name: 'Two months (range across months)',
  args: { months: 2, start: '2026-11-26', end: '2026-12-03' },
};

export const EnglishSundayStart = {
  name: 'Locale: en-US, Sunday start (as in Figma)',
  args: { locale: 'en-US', weekStartsOn: 0 },
};

export const DayVariants = {
  name: 'Day variants',
  render: () => {
    const items = [
      ['Default', '', false],
      ['Active Body', 'is-range-body', false],
      ['Active', 'is-selected', true],
      ['Active Head', 'is-range-start', true],
      ['Active Tail', 'is-range-end', true],
    ];
    return `<div style="display:flex;gap:16px;">${items
      .map(
        ([name, cls, primary]) =>
          `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;">${dayCell(cls, primary, 17)}<code style="font-size:11px;color:var(--color-muted-fg)">${name}</code></div>`,
      )
      .join('')}</div>`;
  },
  parameters: { controls: { disable: true } },
};
