# Calculator Guides and Plain-Language Explanations

## Status

Draft

## Goal

Give users clear, plain-language explanations of what every calculator is for, how each strategy or mode works, and how to read the outputs without financial jargon.

Users should be able to read a focused explanation directly on any calculator page without leaving their inputs, and also browse all seven calculators together on one dedicated guide page.

## Scope

This feature includes:

- one shared guide content module covering all seven calculators (`rent-vs-buy`, `property-investment`, `car-loan`, `asb-financing`, `compound-interest`, `retirement-fund`, `salary-calculator`) from a single source of truth
- a collapsible **"How it works"** panel on every calculator page inside `CalculatorPageShell`, placed alongside the existing **"Assumptions"** toggle
- plain-language walkthroughs of multi-strategy and multi-mode calculators, especially:
  - ASB Financing: the equal monthly cash commitment rule and all three strategies (Compounding, Dividend-offset / Teknik Rolling, Direct ASB), plus Surrender Value vs Net Profit
  - Property Investment vs REIT: buy-to-rent property vs the two REIT benchmarks (instalment-matched and instalment-plus-costs-matched)
  - Rent vs Buy: own-stay buying vs renting elsewhere and investing the difference
  - Car Loan: variable rate (reducing balance, Hire-Purchase Amendment Act 2026) vs legacy fixed rate (flat rate / Rule of 78) and early settlement
  - Compound Interest: principal, optional monthly deposits, and compounding frequency
  - Retirement Fund: Section A (accumulation) and Section B (stays invested vs fully withdrawn drawdown)
  - Salary Calculator: statutory deductions by worker category, optional Lindung24 and allowances, employer cost, and multi-year raises
- clearer plain-language strategy descriptions on the ASB Financing strategy cards
- a plain-language metric glossary (`MetricGlossary`) added to Compound Interest so all seven calculators share the same glossary pattern
- a dedicated `/guide` route presenting all seven calculator guides grouped by category, with quick-jump links and direct links to open each calculator
- navigation access to `/guide` in desktop navigation, mobile navigation, the home page, and inside each calculator's collapsible "How it works" panel
- full English (`en`) and Bahasa Melayu (`ms`) translations following ADR 0010 and ADR 0014

## Out of Scope

- interactive calculators embedded inside the `/guide` page
- user-generated notes, comments, or custom guide editing
- financial, tax, or legal advice beyond explaining how each calculator's documented model works
- changing any calculation formulas or validation rules in the seven calculators

## Route and Module Conventions

- guide route: `/guide` (`app/guide/page.tsx`, Server Component)
- guide feature module: `features/calculator-guide/` containing:
  - `types/calculator-guide.ts` for feature-scoped types and guide catalog contracts
  - `data/calculator-guides.ts` mapping each calculator ID to its typed i18n message keys and metadata
  - `services/get-calculator-guide.ts` resolving localized guide content from a `Translator`
  - `components/CalculatorGuideHub.tsx` rendering the full `/guide` view (Server Component)
  - `index.ts` public API barrel
- shared domain-agnostic presentation: `components/calculator/CalculatorGuide.tsx` and optional `guide` prop on `components/calculator/CalculatorPageShell.tsx`
- i18n namespace: `guide.*`, plus `nav.guide`, `common.howItWorksLabel`, and `compound.metric.*.definition`

## UI Behavior

### In-Page "How it works" Disclosure

- Every calculator page passes its resolved guide into `CalculatorPageShell`.
- The calculator header displays two disclosure buttons side by side: **"How it works"** and **"Assumptions"**.
- Both start collapsed so the input form and live results remain immediately reachable.
- Opening one header disclosure closes the other so the header stays compact.
- The expanded "How it works" panel displays:
  - the everyday question the calculator answers
  - a short plain-language summary
  - structured breakdown items (strategies, paths, or sections) with optional "Best when" takeaways
  - a short concrete example
  - a practical tip or common-confusion note
  - a link to `/guide#<calculator-id>` to read the full guide
- Both buttons expose `aria-expanded` and are keyboard- and tap-reachable.

### Dedicated `/guide` Page

- Renders as a Server Component using `getServerTranslations()`.
- Shows a page header with a back-to-overview link and quick-jump anchor links for all seven calculators.
- Groups calculator guides into the same four categories as the home page (Property, Financing, Investing, Income).
- Each calculator card has a matching anchor `id` (for example `#asb-financing`), displays the complete guide content, and includes an "Open calculator" link to that calculator's route.

### Navigation and Home Page

- `components/layout/navigation-items.ts` adds `{ kind: "link", href: "/guide", labelKey: "nav.guide" }` as a direct link so both `PrimaryNav` and `MobileMenu` expose `/guide` with `aria-current="page"` when active.
- The home page hero includes a link to `/guide` so new users can browse the guide before picking a calculator.

### Compound Interest Glossary

- `CompoundInterestCalculator` renders `MetricGlossary` below the projection table defining `Projected balance`, `Total contributions`, and `Total growth` in plain language.

## Accessibility and Writing Style

- All copy follows `docs/shared/writing-style.md` and ADR 0014: ASCII hyphen `-` only (no en dashes, em dashes, or middots), natural Malaysian financial terminology in Malay, short concrete sentences.
- Disclosure controls use native `<button>` elements with `aria-expanded` and visible focus rings (`ring-2`).
- Anchor links on `/guide` use `scroll-mt-24` so sticky header navigation never obscures the jumped-to heading.

## Acceptance Criteria

- All seven calculator pages render a collapsed-by-default "How it works" toggle alongside "Assumptions", and expanding it shows plain-language steps, example, tip, and a link to `/guide#<id>`.
- Opening "How it works" closes "Assumptions", and opening "Assumptions" closes "How it works".
- The `/guide` route renders plain-language guides for all seven calculators with anchor navigation and direct links to open each calculator.
- The ASB Financing guide and strategy cards clearly explain the equal monthly commitment rule and all three strategies (Compounding, Dividend-offset / Teknik Rolling, and Direct ASB) in both English and Malay.
- Compound Interest displays the shared "What do these numbers mean?" glossary.
- Desktop navigation and mobile navigation include the Guide link with proper `aria-current="page"` state.
- English and Malay message catalogs retain exact key parity and contain no forbidden punctuation characters.

## Related Specs

- UI: [specs/ui/initial-calculator-app.md](../ui/initial-calculator-app.md)
- Features:
  - [specs/features/asb-financing.md](./asb-financing.md)
  - [specs/features/car-loan.md](./car-loan.md)
  - [specs/features/compound-interest.md](./compound-interest.md)
  - [specs/features/property-investment.md](./property-investment.md)
  - [specs/features/rent-vs-buy.md](./rent-vs-buy.md)
  - [specs/features/retirement-fund.md](./retirement-fund.md)
  - [specs/features/salary-calculator.md](./salary-calculator.md)
