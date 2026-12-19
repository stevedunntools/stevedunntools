@AGENTS.md

# Steve Dunn Tools: conventions

stevedunntools.com is a Next.js site of settlement calculators, deployed by Vercel from `main`. Before finishing any change, run `npm test`, `npm run lint` and `npm run build`.

## Adding or changing a tool

- **`lib/tools.ts` is the registry.** Navigation, the home and `/tools` cards, page metadata, share images, the sitemap and related-tools links all derive from it. A new tool is one registry entry plus one folder under `app/tools/<slug>/` (`page.tsx`, `opengraph-image.tsx`, `client.tsx`, a math module and its test), plus a content block in `lib/tool-content.ts`.
- **Math lives in a pure module** (`calculate.ts`, `logic.ts` or `schedule.ts`) with no React in it, and every such module has a Vitest file beside it. `client.tsx` only reads inputs and formats results.
- **The tests' fixtures are the worked examples in `lib/tool-content.ts`.** When a tool's math changes, change the prose and the test together.
- **Tools calculate live from state.** There is no "Calculate" button and no committed/draft dual state; do not reintroduce one.
- **Inputs persist in sessionStorage** through `useSessionState` (`lib/use-session-state.ts`), under a `tool:<name>:` key prefix that Clear All removes with `clearSessionKeys`.
- **Gate results on `useHydrated()`.** Session-restored values load after mount, so every results column shows a dash until hydrated; otherwise a previous matter's numbers flash on first paint.
- **Bump `updated` in the registry** when a tool changes in a way a visitor would notice. It is the sitemap's `lastModified`. Leave it alone for refactors.
- A page's H1 is the tool's `label`. `seoTitle` carries search phrasing for the browser tab and share card. Titles must not include "| Steve Dunn Tools"; the root layout's template appends it.

## Shared pieces

- **Printing is a report.** "Print / Save as PDF" prints the page through the `@media print` rules in `app/globals.css`, scoped to `.tool-report`: ruled header, `PrintInputs` as the "Inputs" list, the headline card (any card with `border-brand-accent`) as a boxed result, each other card as a titled section, and a footer. It mirrors the phone app's PDF (`mobile/src/lib/report-html.ts`); keep the two alike. A new tool needs `PrintInputs`, `print:hidden` on its input column, and a headline card. Check a change by printing the page, not by reading the CSS.
- Scaffolding: `ToolPage` (header, booking panel, explanation, related tools), `ToolCard`, `ResultsShell`, `MobileResultBar`, `ClearAllButton`, `PrintInputs` (the print-only summary of what was entered).
- Inputs: `DollarInput`, `PercentSlider`, `DateInput`; class strings for plain fields are in `lib/field-styles.ts`.
- Numbers: `fmt`, `fmtCents`, `commaFmt`, `parseNumNonNeg` in `lib/format.ts`. **Calculated results always show cents** (`fmtCents`: "$22,375.00"), in the website and the app: headline results, breakdown rows (the shared `Row` does it for any number) and payment schedules. `fmt`, which drops ".00", is for the three negotiation tools (Visualizer, Bracket Generator, Point of Intersection), where amounts are round, and for an amount named inside a label or sentence. Input fields never add cents. Steve's decision, December 2026. Use `parseNumNonNeg` wherever a negative is meaningless. The Negotiation Visualizer and Point of Intersection legitimately accept negative offers; do not clamp those.
- Dates: `lib/date-utils.ts` (federal holidays, business days, `parseTextDate`, `formatLongDate`).
- Charts: constants and helpers in `lib/chart-utils.ts`. Round counts are capped (`MAX_PROJECTED_ROUND`, `MAX_CHART_ROUNDS`) and payment schedules stop at `MAX_INSTALLMENTS`, so a typo cannot hang the page.
- Row ids come from `makeId()` in `lib/id.ts`, not `crypto.randomUUID()` directly.
- Lists restored from sessionStorage (offers, up-front payments, mitigation jobs) pass a `sanitize` function to `useSessionState`, so data saved by an older build is cleaned up instead of crashing the page. Do the same for any new list-shaped state.
- `useDeviceBackup` (`lib/use-device-backup.ts`) is the only use of localStorage: the Visualizer's opt-in "Remember this negotiation on this device". It is off by default and the privacy page describes it; keep the two in step.
- Category tints live in `lib/category-styles.ts`, shared by the home cards, the `/tools` directory (`ToolDirectory`) and the tool page header.

## Color

- Small text in the accent color uses `text-brand-accent-text` (#2F6DB3). `text-brand-accent` (#4A90D9) is 3.3:1 on white and is only for large display numbers and UI accents.
- Booking buttons use `bg-brand-cta` and `hover:bg-brand-cta-hover`.
- Category tints are the `category-*` tokens in `app/globals.css`. The site has one light theme (`color-scheme: light`).

## Booking

Every "Book a mediation" link goes through `BookingLink` with a `placement`, which records a `booking_click` analytics event. The destination and copy are in `lib/booking.ts`. Do not link to the Miles site directly.

## Product decisions (Steve's, deliberate)

- **Fee sliders default to 0%, not a typical percentage.** The site does not suggest what a contingency fee should be; ask Steve before adding anything that reads as a recommended percentage.
- **The W-2, 1099, and Attorney Fee Calculator is for check amounts only.** It is not tax guidance; do not add tax-treatment math to it.
- **Plaintiff's Expected Value models gross judgment value.** It has no contingency-fee input on purpose; the result links to the Contingency Calculator.
- **Employment damages:** liquidated damages compute on net (post-mitigation) back pay.
- **Payment Over Time:** interest accrues on the unpaid balance from the chosen start. There is no "interest on all payments" option, because an at-signing payment cannot accrue interest; do not bring it back.
- **The tax estimator is a rough guess by design**, on 2026 data with each state's source cited in `tax-data.ts`.

## The phone app (`mobile/`)

`mobile/` is a separate Expo (React Native) project for the iPhone and Android app; see `mobile/README.md`, and `mobile/STORE_PREP_IPHONE.md` and `mobile/STORE_PREP_ANDROID.md` for the store checklists. It is excluded from the website's TypeScript, ESLint, Vitest and Vercel deploy.

- **The app imports this site's math, registry and explanation text directly** (`lib/`, each tool's `calculate.ts` / `logic.ts` / `schedule.ts`, `lib/tools.ts`, `lib/tool-content.ts`). Changing those changes the app at its next build, so keep them free of React and browser APIs.
- Text that exists in both places and must be changed by hand in each: the privacy policy (`app/privacy/page.tsx`, section "The Phone App", and `mobile/src/content/legal.ts`), the about and disclaimer text, and the tax estimator's disclaimer and sources.
- The app has no analytics, no JSON import or export, and no CSV or clipboard export; its only way of sharing is the PDF report. It also has no way to enter a negative amount (the phone number pad has no minus key, and Steve decided the app does not need one), even though the website's Visualizer and Point of Intersection accept negative offers. These are Steve's decisions.
