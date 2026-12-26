# Steve Dunn Tools: phone app

The iPhone and Android app, built with Expo (React Native). It is a separate
project from the website in the folder above, but it reuses the website's
calculation code, tool list and explanation text directly (see
`metro.config.js` and the `@web/*` imports), so there is one copy of the math.

## Try it on a phone

1. Install **Expo Go** from the App Store or Google Play.
2. In a terminal: `cd mobile` then `npx expo start`.
3. Scan the QR code it prints (iPhone: Camera app; Android: inside Expo Go).
   The phone and this Mac must be on the same Wi-Fi.

## Where things are

- `src/app/` screens and navigation (Expo Router): two tabs, and
  `tools/[slug].tsx` for every tool.
- `src/tools/` one file per tool (all 15 are built), registered in
  `src/tools/index.ts`.
- `src/components/` shared pieces: `ToolScreen` (which also provides
  "Share as PDF"), `Card`, `DollarInput`, `PercentSlider`, breakdown rows,
  `ToolAbout`.
- **Two-pane layout.** On a wide window (an unfolded iPhone Duo, a tablet)
  `ToolScreen` shows inputs on the left and results on the right. Each tool
  wraps its output cards in `<Results>` (from `tool-screen.tsx`); everything
  else is an input. `useTwoPane()` in `src/theme.ts` decides, from the window
  size only. Phones are unaffected. A new tool needs a `<Results>` block.
- `src/content/legal.ts` the About, Disclaimer and Privacy text.
- `src/theme.ts` light and dark colours; the app follows the device setting.
- `src/lib/tool-state.ts` inputs are kept in memory while the app is open and
  never written to the device. The one exception is the Negotiation
  Visualizer's opt-in "Remember" switch (`src/lib/use-device-backup.ts`).
- `assets/images/` the icon and opening-screen images. `eas.json` holds the
  store build settings.
- `scripts/make-icons.py` draws the app icon and writes every image made from
  it (`assets/images/` and `store-assets/`). Change the icon there, not in the PNGs.
- `STORE_PREP_IPHONE.md` and `STORE_PREP_ANDROID.md` Steve's checklists for
  getting the app into each store, with the listing text.

## Checks

`npx tsc --noEmit`, `npx expo lint`, and
`npx expo export --platform ios --platform android` (confirms it bundles).
