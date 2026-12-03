import './button.css';
import iconPlaceholder from './assets/icon-placeholder.svg?raw';
import iconLoading from './assets/icon-loading.svg?raw';

const FIGMA = 'https://www.figma.com/design/jBcdhFBlFM9zJxmqP2cqnO/HGV---Design-System?node-id=610-11039';

const VARIANTS = ['primary', 'secondary', 'ghost', 'link'];
const SIZES = ['lg', 'md', 'sm', 'xs'];
const LINK_SIZES = ['md', 'sm'];
const STATES = ['default', 'hover', 'focus', 'loading', 'disabled', 'pressed'];

/**
 * Returns the button's HTML string. This is the canonical markup.
 * `state` only forces a visual state for documentation; in production the
 * real :hover / :focus-visible / :active / disabled handle it.
 */
export const renderButton = ({
  variant = 'primary',
  size = 'md',
  label = 'Label',
  showLabel = true,
  showLeftIcon = true,
  showRightIcon = true,
  state = 'default',
} = {}) => {
  const classes = ['button', `button--${variant}`, `button--${size}`];
  if (['hover', 'focus', 'pressed'].includes(state)) classes.push(`is-${state === 'pressed' ? 'pressed' : state}`);
  if (state === 'loading') classes.push('is-loading');

  const attrs = [`class="${classes.join(' ')}"`, 'type="button"'];
  if (state === 'disabled') attrs.push('disabled');
  if (state === 'loading') attrs.push('aria-busy="true"', 'aria-disabled="true"');
  if (!showLabel) attrs.push(`aria-label="${label}"`);

  const left =
    state === 'loading'
      ? `<span class="button__icon button__spinner" aria-hidden="true">${iconLoading.trim()}</span>`
      : showLeftIcon
        ? `<span class="button__icon" aria-hidden="true">${iconPlaceholder.trim()}</span>`
        : '';
  const text = showLabel ? `<span class="button__label">${label}</span>` : '';
  const right = showRightIcon
    ? `<span class="button__icon button__icon--right" aria-hidden="true">${iconPlaceholder.trim()}</span>`
    : '';

  return `<button ${attrs.join(' ')}>
  ${[left, text, right].filter(Boolean).join('\n  ')}
</button>`;
};

export default {
  title: 'Components/Button',
  tags: ['!autodocs'], // docs page comes from button.mdx
  excludeStories: /^render[A-Z]/, // renderButton() is a helper, not a story
  render: (args) => renderButton(args),
  parameters: {
    design: { type: 'figma', url: FIGMA },
    layout: 'centered',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: VARIANTS, description: 'Figma property **Variant**' },
    size: { control: 'inline-radio', options: SIZES, description: 'Figma property **Size**. Link supports md and sm only.' },
    state: { control: 'select', options: STATES, description: 'Forces a visual state (docs only). Figma property **State**.' },
    label: { control: 'text', description: 'Figma property **Label**' },
    showLabel: { control: 'boolean', description: 'Figma property **Show Label**. Off = icon-only button (needs aria-label).' },
    showLeftIcon: { control: 'boolean', description: 'Figma property **Show Left Icon**' },
    showRightIcon: { control: 'boolean', description: 'Figma property **Show Right Icon**' },
  },
  args: {
    variant: 'primary',
    size: 'md',
    state: 'default',
    label: 'Label',
    showLabel: true,
    showLeftIcon: true,
    showRightIcon: true,
  },
};

/* ───────── Single stories ───────── */
export const Playground = {};

export const Primary = { args: { variant: 'primary' } };
export const Secondary = { args: { variant: 'secondary' } };
export const Ghost = { args: { variant: 'ghost' } };
export const Link = { args: { variant: 'link' } };
export const Loading = { args: { state: 'loading' } };
export const Disabled = { args: { state: 'disabled' } };
export const LabelOnly = { args: { showLeftIcon: false, showRightIcon: false } };
export const IconOnly = { args: { showLabel: false, showRightIcon: false, label: 'Settings' } };

/* ───────── Overviews (mirror the Figma sheet) ───────── */
const cell = 'display:flex;align-items:center;justify-content:center;min-height:72px;padding:8px 12px;';
const head = 'font:500 12px/16px var(--font-body);color:var(--color-muted-fg);text-transform:capitalize;padding:8px 12px;text-align:center;';

const matrix = (variants) => {
  const rows = variants
    .map((variant) => {
      const sizes = variant === 'link' ? LINK_SIZES : SIZES;
      return sizes
        .map(
          (size, i) => `<tr>
  ${i === 0 ? `<th rowspan="${sizes.length}" style="${head}text-align:right;">${variant}</th>` : ''}
  <th style="${head}text-align:right;">${size}</th>
  ${STATES.map((state) => `<td style="${cell}display:table-cell;text-align:center;vertical-align:middle;">${renderButton({ variant, size, state })}</td>`).join('')}
</tr>`,
        )
        .join('');
    })
    .join('');
  return `<table style="border-collapse:separate;border-spacing:0 8px;">
  <thead><tr><th></th><th></th>${STATES.map((s) => `<th style="${head}">${s}</th>`).join('')}</tr></thead>
  <tbody>${rows}</tbody>
</table>`;
};

export const AllVariants = {
  name: 'All variants × sizes × states',
  render: () => matrix(VARIANTS),
  parameters: { layout: 'padded', controls: { disable: true }, docs: { source: { code: null } } },
};

export const Sizes = {
  render: (args) =>
    `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">${SIZES.map((size) => renderButton({ ...args, size })).join('')}</div>`,
  parameters: { controls: { exclude: ['size'] } },
};

export const States = {
  render: (args) =>
    `<div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;">${STATES.map(
      (state) =>
        `<div style="display:flex;flex-direction:column;gap:8px;align-items:center;">${renderButton({ ...args, state })}<span style="font:12px/16px var(--font-body);color:var(--color-muted-fg);">${state}</span></div>`,
    ).join('')}</div>`,
  parameters: { controls: { exclude: ['state'] } },
};
