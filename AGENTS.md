# AGENTS.md

Guide for AI coding agents (and humans) consuming this design system.

## What this repo is

A **static HTML + CSS reference** of the product's UI components, built 1:1 from Figma
and rendered in Storybook (HTML framework, no JS framework). Treat it as the
source of truth for visual specs when implementing components in the app codebase.

## Structure

```
tokens/tokens.css             Design tokens as CSS custom properties (mirrors Figma variables)
tokens/base.css               Minimal global base styles
components/<name>/
  <name>.css                  Component styles — uses ONLY tokens
  <name>.stories.js           HTML markup for every variant and state
  <name>.mdx                  Dev spec: anatomy, props/variants, tokens used, states, a11y, Figma link
docs/                         General docs pages (Introduction, Foundations)
```

## How to read a component

1. Open `components/<name>/<name>.mdx` for the spec: variants, sizes, states, spacing, tokens, accessibility notes, Figma link.
2. Open `<name>.stories.js` for exact HTML markup (the `render` function returns a plain HTML string).
3. Open `<name>.css` for exact styles. Resolve any `var(--…)` in `tokens/tokens.css`.

## Tokens (mirrors Figma "HGV - Design System" variables)

| File | Contents |
| --- | --- |
| `tokens/tokens.css` | Primitives (`--neutral-*`, `--yellow-*`, `--destructive-*`), semantic colors (`--color-*`, light + dark), spacing, radius, type scale, shadows, focus rings, gradient |
| `tokens/typography.css` | One class per Figma text style: `.text-sm-medium`, `.heading-md`, … |

- **Components use semantic tokens only** (`--color-card`, `--color-primary-fg`, …), never primitives or hex values.
- **Dark mode:** `data-theme="dark"` on `<html>` or any container swaps all `--color-*` values.
- **Figma name → CSS name:** `base/card-fg` → `--color-card-fg`, `fg/20` → `--color-fg-20`, `radius/md` → `--radius-md`, `Spacing/4` → `--space-4`.
- **Watch out:** `--color-fg-N` / `--color-bg-N`: N is the *transparency* (fg-20 = 80% opacity).
- **Fonts:** body = Inter, headings = Massilia (licensed; see `tokens/base.css`).
- **Responsive headings** switch from Mobile to Desktop sizes at 768px.
- **Locale default:** German (`de-DE`), weeks start on Monday. Applies to dates, weekday/month names and aria-labels, even where Figma shows English.

## Conventions

- **Tokens only:** no hard-coded colors, sizes, or font values in component CSS.
- **Token naming:** `--<category>-<role>[-<variant>]`, e.g. `--color-primary`, `--space-4`, `--radius-md`.
- **Class naming (BEM):** `.button`, `.button__icon`, `.button--secondary`, `.button--sm`.
- **States:** hover / focus-visible / active / disabled are always styled and shown as stories.
- **Accessibility:** semantic HTML first; ARIA only where needed; visible `:focus-visible` styles.
- **Units:** `rem` for sizes and spacing; `px` only for 1px borders.

## When implementing in the app

- Port tokens first (CSS variables, Tailwind theme, or your token system) keeping the same names.
- Match markup structure and class semantics; framework-specific props should map to the documented variants.
- If the spec and Figma disagree, Figma (linked in each `.mdx`) wins — flag the mismatch.

## Running locally

```bash
npm install
npm run storybook        # dev server at http://localhost:6006
npm run build-storybook  # static site in ./storybook-static
```
