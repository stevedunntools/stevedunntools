# iPhone: getting the app into the App Store

A checklist for Steve, in the order to do it. Claude can prepare files and
text, but cannot create accounts, pay fees, or submit anything; every step is
yours to carry out. Facts about Apple's rules were checked on December 15,
2026 and can change, so the linked pages are worth a look before you rely on a
number.

The Android release has its own checklist, `STORE_PREP_ANDROID.md`. The two can
be done in either order or side by side; steps that are the same in both (the
Expo account and the one-time set-up) only need doing once.

## 1. Accounts

| Account | Cost | Notes |
| --- | --- | --- |
| **Expo** (expo.dev) | Free | Builds the app in the cloud, so no Xcode is needed. The free plan has a limited number of builds a month, which is enough for this. |
| **Apple Developer Program** (developer.apple.com/programs) | $99 a year | Enrol as an **individual**; your name appears as the seller. Needs an Apple ID with two-factor authentication. Approval can take a day or two, so start this first. |

## 2. Decisions already made

- **Store name:** Steve Dunn Mediation Tools (26 characters; Apple allows 30)
- **Subtitle:** Negotiation & settlement math
- **Name under the icon:** Mediation ("Mediation Tools" was cut short on the
  iPhone home screen in the first TestFlight build)
- **Bundle ID (permanent):** `com.stevedunntools.app`
- **Price:** free, no ads, no in-app purchases
- **Devices:** iPhone and, since version 1.0.2, iPad (`supportsTablet` in
  `app.json`); light and dark mode. See "iPad" below.

## 3. One-time set-up on this Mac

Open Terminal and go to the app folder: `cd ~/stevedunntools/mobile`

Then, once only (skip this if you already did it for the other store):

```
npm install --global eas-cli
eas login
eas build:configure
```

`eas login` asks for your Expo account. `eas build:configure` links this
folder to your Expo account and may add a project ID to `app.json`; that is
expected.

## 4. Create the app record

In App Store Connect (appstoreconnect.apple.com): **Apps → + → New App**.

- Platform: iOS
- Name: Steve Dunn Mediation Tools
- Primary language: English (U.S.)
- Bundle ID: `com.stevedunntools.app`
- SKU: anything you like, for example `stevedunntools-app`

## 5. Build and upload

```
eas build --platform ios --profile production
eas submit --platform ios
```

The first build asks you to sign in to your Apple account and offers to create
the signing certificates. Say yes and let Expo manage them. A build takes
roughly 15 to 30 minutes. `eas submit` uploads it to Apple.

## 6. Test the real app in TestFlight

The build appears in **TestFlight** 10 to 15 minutes after uploading. Install
the TestFlight app on your iPhone, open the build, and check:

- the name under the icon;
- the icon and the opening screen;
- a few tools, and Share as PDF.

This is the first time the app runs as itself and not inside Expo Go.

## 7. Screenshots

Take them on a real device with realistic numbers typed in. Suggested five:
the tools list, the Negotiation Visualizer chart, Payment Over Time's
schedule, the Contingency Calculator, and one in dark mode.

PNG or JPEG, no transparency, 1 to 10 per size:

| Device | Needed? | Portrait size in pixels |
| --- | --- | --- |
| iPhone 6.9" (the "Pro Max" models) | Yes, or supply 6.5" instead | 1320 × 2868, 1290 × 2796 or 1260 × 2736 |
| iPhone 6.5" | Only if you don't supply 6.9" | 1284 × 2778 or 1242 × 2688 |
| iPad 13" | Yes, since 1.0.2 supports iPad | 2064 × 2752 or 2048 × 2732 |

Apple scales these down for smaller iPhones, so one set is enough. Steve's
iPhone 15 Pro Max takes screenshots at 1290 × 2796, which Apple accepts as
they are.

Source: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications

**Header and search-results artwork (optional):** App Store Connect offers two
"creative asset" slots, shown on iOS 27 and later. Without them the store uses
your screenshots. Ready-made files, drawn by `scripts/make-store-art.py`:

- Product page header: `store-assets/apple-header-3840x1646.png`
- Search results: `store-assets/apple-search-3840x2560.png`

Use App Store Connect's preview after uploading to see how they are cropped.

**Icon:** three bars narrowing to a green dot: the gap between the sides
closing on a deal. Steve chose it on December 15, 2026. It is drawn by
`scripts/make-icons.py`, which writes every icon file; to change the icon,
change that script and run it, then build again.

## 8. Store listing (paste these in)

**Subtitle (30 characters max):**

> Negotiation & settlement math

**Promotional text (170 characters max):**

> Fifteen settlement and negotiation calculators built by a full-time mediator. Free, no account, no ads. Everything you enter stays on your device.

**Keywords (100 characters max, commas, no spaces):**

> mediation,negotiation,settlement,calculator,bracket,contingency,damages,interest,lawyer,attorney

**Description:**

> Steve Dunn Mediation Tools puts fifteen practical calculators in your pocket for mediation day: the math lawyers, mediators and parties reach for when a case is being negotiated.
>
> Built by Steve Dunn, a full-time mediator and former litigator, these are the same tools found at stevedunntools.com, rebuilt for the phone.
>
> NEGOTIATION
> • Negotiation Visualizer: chart every offer and bracket from both sides and see where they overlap
> • Bracket Generator: find the other end of a bracket from a number and a midpoint
> • Point of Intersection: project where two sides' moves will meet, and what it takes to land somewhere else
>
> DAMAGES AND CASE VALUE
> • Plaintiff's Expected Value and Defendant's Expected Cost
> • Personal Injury Damages Estimator
> • Employment Damages Estimator
>
> MONEY MATH
> • Contingency Calculator and the W-2, 1099, and Attorney Fee Calculator
> • Payment Over Time Calculator with a full payment schedule
> • Simple Interest Calculator
> • Wage and Salary Converter
> • Rough Guess After Taxes Estimator
>
> DATES
> • Days Between Dates
> • Add/Subtract from Date, with business days and federal holidays
>
> PRIVATE BY DESIGN
> No account, no ads, no tracking. Every calculation runs on your device and nothing you enter is sent anywhere. Your entries clear when you close the app, unless you choose to have the Negotiation Visualizer remember a negotiation.
>
> SHARE YOUR WORK
> Share any tool's inputs and results as a clean PDF report, including the full payment schedule and the negotiation chart.
>
> Works in light and dark mode, on phones and tablets.
>
> These tools produce estimates for settlement discussion. They are not legal or tax advice.

- **Category:** Business (secondary: Productivity or Finance)
- **Support URL:** https://stevedunntools.com/about
- **Marketing URL (optional):** https://stevedunntools.com
- **Copyright:** 2026 Steve Dunn

**Privacy policy URL:**

Use `https://stevedunntools.com/privacy`. That page has a "The Phone App"
section, already live, which says the same thing as the Privacy Policy screen
inside the app: the app collects nothing and has no analytics. If either one
changes, change the other to match (the app's copy is in
`src/content/legal.ts`).

## 9. Questionnaire answers

- **Age rating:** answer "None" or "No" to every content question (violence,
  gambling, mature themes, user-generated content, and so on). Unrestricted
  web access: **No**, since links open in the phone's browser. Expected
  rating: 4+.
- **App Privacy:** choose **Data Not Collected**.
- **Export compliance:** the app uses no encryption of its own. This is
  already declared in `app.json`, so you should not be asked.
- **Sign-in required:** No.

**Notes for review (paste into the review notes box):**

> This is a free set of calculators for lawyers and mediators. No account or sign-in is needed and no data is collected. All features are available immediately on launch.

## 10. Submit for review

In App Store Connect, attach the build from step 5 to the version, check the
listing, and press **Submit for Review**. Review usually takes a day or two.
If Apple rejects it, the message says why; bring it to Claude.

## 11. After release

- **Updating the app:** raise `version` in `app.json` (1.0.0 → 1.0.1), then
  build and submit again. Build numbers increase automatically.
- **When the website's math changes**, the app picks it up at its next build,
  because it uses the same files. Text that exists in two places and must be
  changed by hand: the tax estimator's disclaimer and sources, and the About,
  Disclaimer and Privacy text in `src/content/legal.ts`.
- **Each year:** the tax estimator's data is for 2026 and needs its annual
  update.
- **The Apple membership renews at $99 a year.** If it lapses, the app leaves
  the store.

## iPad

iPad support was switched on in version 1.0.2 (December 26, 2026). Once a
released version supports iPad, Apple does not allow a later version to drop
it, so it stays on.

An iPad gets the two-pane layout (inputs left, results right) in portrait and
landscape, the same one an unfolded iPhone Duo gets. It is chosen by window
size (`useTwoPane` in `src/theme.ts`), so a narrow Split View window falls
back to the phone layout.

The five iPad screenshots for the store listing are in
`App Store Screenshots iPad (2064x2752)/` at the top of the repository. They
were taken in the 13-inch iPad simulator; the Expo developer button and the
"Expo Go" label were painted out, nothing else was changed.

## Not yet verified on a real device

The iPad layout was checked only in the simulator (13-inch iPad, portrait and
landscape, all 15 tools; PDF sharing opens its share sheet). It has not been
run on a real iPad, and Split View and Slide Over were not tried. On Steve's
iPhone, the PDF reports were checked in Expo Go on December 15, 2026, and the
TestFlight builds were checked for the name under the icon, PDF sharing and
the Visualizer's "Remember" switch.

Sources for the build steps: https://docs.expo.dev/build/setup/ and
https://docs.expo.dev/submit/ios/
