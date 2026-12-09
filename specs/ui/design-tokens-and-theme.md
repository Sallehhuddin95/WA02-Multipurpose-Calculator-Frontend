# Design Tokens and Theme

## Status

Active

## Goal

Define a clean, airy consumer visual theme for the app and make it the single source of truth for all color, surface tint, semantic financial state, shadow, radius, and focus styling. The theme lives only in CSS variables in `app/globals.css` and is consumed through Tailwind utilities so the whole app can be re-themed from one file.

## Scope

This spec covers the token palette and the token-only styling rule. It applies to every surface rendered by the app shell, the home hub, all calculator features, and lightweight visual charts and breakdown bars.

## Design Intent

The app should feel clean, airy, welcoming, and calm:

- soft cool-white canvas with gentle pastel surface tints for hero metrics and category icons
- vibrant calm blue as the primary interactive accent
- softer rounded surfaces (`--radius: 0.875rem`) with generous whitespace and flat single-layer cards instead of deeply nested boxes
- semantic financial tokens (`--success`, `--warning`, `--destructive`) with pastel soft backgrounds for clear, accessible outcome cues (always paired with explicit text or symbols)
- dedicated chart palette tokens (`--chart-1` through `--chart-5`) consumed by lightweight SVG charts and breakdown bars
- soft elevation shadows calibrated independently for light and dark themes
- strong, visible `ring-2` focus rings on every interactive control

## Entry Points

This theme applies globally and is visible on every route:

- home hub and the shared app shell (Header, Footer, AppShell, MobileMenu)
- all calculator routes, form inputs, preset chips, result cards, charts, and glossaries

## Color Palette (light)

The canonical light values below are defined in the `:root` block of `app/globals.css`. Values are written as hex or `color-mix`. Hover, active, and focus states are derived with Tailwind opacity and ring utilities on the same tokens, not with new literal colors.

| Token | Value | Notes |
| --- | --- | --- |
| `--background` | `#f6f8fb` | soft airy cloud page background |
| `--background-top` | `#ffffff` | bright airy top stop for page backdrop |
| `--foreground` | `#152033` | deep soft slate-navy primary text |
| `--card` | `#ffffff` | clean elevated surface |
| `--card-foreground` | `#152033` | text on cards |
| `--popover` | `#ffffff` | floating surfaces such as menus |
| `--popover-foreground` | `#152033` | |
| `--surface-subtle` | `#f1f5fa` | soft tinted fill for inner metric tiles and grouped strips |
| `--surface-tint` | `#eef4ff` | friendly pastel blue tint for hero result cards |
| `--primary` | `#2563eb` | vibrant blue interactive accent |
| `--primary-foreground` | `#ffffff` | passes WCAG AA on primary |
| `--secondary` | `#eaf1fc` | pastel sky-blue fill, distinct from muted |
| `--secondary-foreground` | `#1d4ed8` | passes WCAG AA on secondary |
| `--muted` | `#eef2f7` | soft neutral fill |
| `--muted-foreground` | `#4e5b71` | secondary text, passes WCAG AA on card, subtle, and background |
| `--accent` | `#e0ecff` | friendly pastel blue for hover and selected states |
| `--accent-foreground` | `#1e40af` | passes WCAG AA on accent |
| `--destructive` | `#dc2626` | red-600 for validation errors and destructive actions |
| `--destructive-foreground` | `#ffffff` | |
| `--destructive-soft` | `#fef2f2` | pastel rose tint for inline error banners |
| `--destructive-soft-foreground` | `#b91c1c` | passes WCAG AA on destructive-soft |
| `--success` | `#059669` | emerald-600 for positive growth and winning states |
| `--success-soft` | `#e6f7f1` | pastel mint tint for winner banners and positive pills |
| `--success-foreground` | `#065f46` | passes WCAG AA on success-soft |
| `--warning` | `#d97706` | amber-600 for caution or cost highlights |
| `--warning-soft` | `#fef6e6` | pastel buttercream tint |
| `--warning-foreground` | `#92400e` | passes WCAG AA on warning-soft |
| `--tint-property` | `#e8f5f0` | pastel mint category badge background |
| `--tint-property-foreground` | `#0f6850` | category badge icon and label |
| `--tint-financing` | `#e8f0fe` | pastel sky category badge background |
| `--tint-financing-foreground` | `#1d4ed8` | category badge icon and label |
| `--tint-investing` | `#f1ecfe` | pastel lavender category badge background |
| `--tint-investing-foreground` | `#6d28d9` | category badge icon and label |
| `--tint-income` | `#fef2e4` | pastel apricot category badge background |
| `--tint-income-foreground` | `#b45309` | category badge icon and label |
| `--border` | `#e3e9f2` | gentle solid hairline border |
| `--input` | `#cbd5e1` | clearer affordance for input outlines |
| `--ring` | `#2563eb` | focus ring |
| `--radius` | `0.875rem` | base radius; softer airy geometry |

## Semantic Shadows, Backdrops, and Charts

The following tokens are defined in `:root` and mirrored with dark-calibrated values in `.dark`, and mapped in `@theme inline` so they become first-class Tailwind utilities.

| Token | Value (light) | Purpose |
| --- | --- | --- |
| `--shadow-card` | `0 1px 2px rgba(15, 23, 42, 0.03), 0 12px 32px -16px rgba(15, 23, 42, 0.08)` | soft lift on primary cards |
| `--shadow-elevated` | `0 20px 50px -20px rgba(15, 23, 42, 0.1)` | floating dropdowns, sheets, and featured surfaces |
| `--glow` | `color-mix(in oklab, var(--primary) 10%, transparent)` | subtle top-left pastel blue radial wash |
| `--glow-secondary` | `color-mix(in oklab, var(--success) 7%, transparent)` | subtle top-right pastel mint radial wash |
| `--chart-1` | `#2563eb` | primary series (principal, balance, gross) |
| `--chart-2` | `#10b981` | growth, buyer equity, net take-home |
| `--chart-3` | `#8b5cf6` | dividends, side investment, renter portfolio |
| `--chart-4` | `#f59e0b` | interest, costs, deductions |
| `--chart-5` | `#64748b` | neutral benchmark series |

## Token-Only Styling Rule

Color, shadow, and focus styling must be token-driven. Do not hardcode literal colors in components.

Requirements for all `.tsx` files:

- no `bg-white*`, `text-white`, or `bg-black*` literal utilities for theme colors
- no `rgba(...)`, hex values, or `shadow-[...]` literals for theme styling
- use token-derived utilities such as `bg-card`, `bg-surface-subtle`, `bg-surface-tint`, `bg-success-soft`, `text-success-foreground`, `bg-primary`, `text-primary-foreground`, `shadow-card`, `shadow-elevated`, `ring-2 ring-ring`
- SVG charts and breakdown bars must reference CSS custom properties (`var(--chart-1)` etc., `var(--border)`, `var(--muted-foreground)`) rather than hardcoded hex values
- the "no literal colors" rule applies to both light and dark paths

## Typography Utility

- `display-heading` is the token-only typography utility for display-font headings and the Header site name, bundling `font-family: var(--font-display)` with the ligature guard in one place in `app/globals.css`.

## Surface and Component Conventions

- calculator route pages render directly on the airy page canvas without an extra outer card wrapper, avoiding card-in-card-in-card nesting
- primary form and result sections: `rounded-3xl border border-border bg-card shadow-card`
- hero KPI cards: `rounded-3xl border border-primary/15 bg-surface-tint` (or `bg-success-soft` for winning/positive verdict callouts)
- secondary metric tiles: `rounded-2xl border border-border/70 bg-surface-subtle/75`
- interactive inputs: `rounded-2xl border border-input bg-card` with integrated prefix/suffix unit adornments (`RM`, `%`, `yrs`, `mos`)
- interactive controls: focus `ring-2 ring-ring ring-offset-2 ring-offset-background`

## Focus and Accessibility

- every keyboard-reachable interactive control must show a visible `ring-2` focus ring
- text must meet WCAG AA contrast (at least 4.5:1) on its background in both light and dark modes
- meaning must never rely on color alone; positive/negative outcomes and ranked results keep explicit text, signs, or numeric rank indicators

## Dark Mode Posture

Dark mode is wired and user-toggled. `next-themes` applies and removes the `.dark` class on `<html>` (`attribute="class"`), with `defaultTheme="light"` and `enableSystem={false}` so the theme is manual only and never follows the OS preference. The user's choice persists in `localStorage` under the `theme` key, and `disableTransitionOnChange` is enabled so the class swap is instant with no transition flash. Hover and motion effects respect `prefers-reduced-motion` via `motion-safe:`/`motion-reduce:` variants.

The palette and shadows in `.dark` must be kept in sync with the light values in `:root` so both themes remain legible and balanced.

## Acceptance Criteria

- the app renders with the clean airy consumer palette and pastel surface tints defined above
- no hardcoded `bg-white*`, `text-white`, `rgba(...)`, hex, or `shadow-[...]` theme literals remain in any `.tsx` file
- all interactive controls show a visible `ring-2` focus ring
- text meets WCAG AA contrast on its background in both light and dark modes
- toggling the theme control adds `.dark` to `<html>` for dark mode and removes it for light mode, persisting across reloads
- `:root` and `.dark` stay in sync including semantic states, category tints, chart colors, and elevation shadows

## Related Specs

- [specs/ui/initial-calculator-app.md](./initial-calculator-app.md)
- [specs/features/ui-readability-and-layout-consistency.md](../features/ui-readability-and-layout-consistency.md)
- [docs/adr/0007-adopt-shadcn-ui-primitives.md](../../docs/adr/0007-adopt-shadcn-ui-primitives.md)
