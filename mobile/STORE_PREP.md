# Getting the app into the App Store and Google Play

A checklist for Steve, in the order to do it. Claude can prepare files and
text, but cannot create accounts, pay fees, or submit anything; every step
marked **You** is yours. Facts about store rules were checked on
December 15, 2026 and the stores change them, so the links are worth a look
before you rely on a number.

## 1. Accounts (You)

| Account | Cost | Notes |
| --- | --- | --- |
| **Expo** (expo.dev) | Free | Builds the app in the cloud, so no Xcode or Android Studio is needed. The free plan has a limited number of builds a month, which is enough for this. |
| **Apple Developer Program** (developer.apple.com/programs) | $99 a year | Enrol as an **individual**. Your name appears as the seller. Approval can take a day or two. Needs an Apple ID with two-factor authentication. |
| **Google Play Console** (play.google.com/console) | $25 once | Choose a **personal** account. Google verifies your identity and asks for an Android device to verify with, so plan around borrowing one. |

**Google's testing rule (important for timing).** A personal account created
after November 13, 2023 cannot publish straight away. You must first run a
"closed test" with **at least 12 testers who stay opted in for 14 days in a
row**, then apply for production access. Practical plan: ask 15 or so
colleagues with Android phones (a few spares in case someone drops out), send
them the test link, and start the iPhone release in the meantime. Apple has no
such rule.
Source: https://support.google.com/googleplay/android-developer/answer/14151465

## 2. Decisions already made

- **Store name:** Steve Dunn Mediation Tools (26 characters; both stores allow 30)
- **Name under the icon:** Mediation Tools (15 characters; an iPhone may cut it
  short, so check it on the first TestFlight build and shorten it to
  "Mediation" if it shows as "Mediation To…")
- **Apple subtitle:** Negotiation & settlement math
- **App ID (permanent):** `com.stevedunntools.app` on both stores
- **Price:** free, no ads, no in-app purchases
- **Devices:** iPhone, iPad and Android phones and tablets; light and dark mode

## 3. Privacy policy (You paste the link)

Both stores require a link to a privacy policy on the web. Use
`https://stevedunntools.com/privacy`. That page has a "The Phone App" section
saying the same thing as the Privacy Policy screen inside the app (text in
`src/content/legal.ts`): the app collects nothing and has no analytics. Keep
the two in step if either changes. The section goes live when the website is
next deployed, which must happen before you submit to the stores.

## 4. Store listing text (drafts)

**Short description (Google, 80 characters max):**

> Settlement calculators for mediators, lawyers and parties in negotiation.

**Promotional text (Apple, 170 characters max):**

> Fifteen settlement and negotiation calculators built by a full-time mediator. Free, no account, no ads. Everything you enter stays on your device.

**Keywords (Apple, 100 characters max, commas, no spaces):**

> mediation,negotiation,settlement,calculator,bracket,contingency,damages,interest,lawyer,attorney

**Full description (both stores):**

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

**Category:** Apple: Business (secondary: Productivity or Finance). Google: Business.
**Support URL:** https://stevedunntools.com/about
**Marketing URL (optional):** https://stevedunntools.com
**Copyright:** 2026 Steve Dunn

## 5. Screenshots (You take them; Claude can advise which screens)

Take them on a real device with realistic numbers typed in. Suggested five:
the tools list, the Negotiation Visualizer chart, Payment Over Time's
schedule, the Contingency Calculator, and one in dark mode.

**Apple** (PNG or JPEG, no transparency, 1 to 10 per size):

| Device | Needed? | Portrait size in pixels |
| --- | --- | --- |
| iPhone 6.9" (the "Pro Max" models) | Yes, or supply 6.5" instead | 1320 × 2868, 1290 × 2796 or 1260 × 2736 |
| iPhone 6.5" | Only if you don't supply 6.9" | 1284 × 2778 or 1242 × 2688 |
| iPad 13" | Yes, because the app runs on iPad | 2064 × 2752 or 2048 × 2732 |

Apple scales these down for smaller devices, so one iPhone set and one iPad
set are enough. A screenshot taken on your own iPhone only works as-is if it
is one of the sizes above. No iPad to hand? Either borrow one, or we can turn
off iPad support before the first release and add it later.
Source: https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications

**Google:** 2 to 8 phone screenshots; a 512 × 512 icon; and a 1024 × 500
"feature graphic" banner. Claude can draw the banner from the app icon. The
exact screenshot rules are at
https://support.google.com/googleplay/android-developer/answer/9866151 (not
re-checked here).

**Icon:** the current one is a placeholder drawn from the website's bar-chart
logo. It is acceptable to ship; replace `assets/images/icon.png` (1024 × 1024,
no transparency) if you want a designed one.

## 6. Questionnaire answers

**Age rating (both stores):** answer "None" or "No" to every content question
(violence, gambling, mature themes, user-generated content, and so on). The
app has unrestricted web access: **No** (links open in the phone's browser).
Expected result: Apple 4+, Google "Everyone".

**Apple "App Privacy":** choose **Data Not Collected**.

**Apple export compliance:** the app uses no encryption of its own; this is
already declared in `app.json`, so you should not be asked.

**Google "Data safety":**

- Does your app collect or share any of the required user data types? **No**
- Is all user data encrypted in transit? Not applicable, since nothing is sent
- Do you provide a way to request data deletion? Not applicable, no data is collected

**Other Google declarations:** Ads: **No**. App access: all features available
without sign-in. Target audience: **18 and over** (it is a professional tool,
and this avoids the children's-app rules). News app: No. Government app: No.
Financial features: none of the listed ones (it is a calculator; it does not
handle money or give advice). Health: none.

**Apple review notes (paste into "Notes for review"):**

> This is a free set of calculators for lawyers and mediators. No account or sign-in is needed and no data is collected. All features are available immediately on launch.

## 7. Build and submit (You run these; they ask you to sign in)

Open Terminal and go to the app folder first: `cd ~/stevedunntools/mobile`

One-time set-up:

```
npm install --global eas-cli
eas login
eas build:configure
```

`eas login` asks for your Expo account. `eas build:configure` links this
folder to your Expo account and may add a project ID to `app.json`; that is
expected.

**iPhone:**

1. In App Store Connect (appstoreconnect.apple.com), create the app: **Apps →
   + → New App**, name "Steve Dunn Mediation Tools", bundle ID
   `com.stevedunntools.app`.
2. `eas build --platform ios --profile production`
   The first time, it asks to sign in to your Apple account and offers to
   create the signing certificates. Say yes and let Expo manage them.
3. `eas submit --platform ios`
   This uploads the build. It appears in **TestFlight** after 10 to 15
   minutes, where you can install it on your own iPhone to test the real app.
4. In App Store Connect, fill in the listing (sections 4 to 6), attach the
   build, and press **Submit for Review**. Review usually takes a day or two.

**Android:**

1. In Play Console, **Create app** with the name and details above.
2. `eas build --platform android --profile production`
   Say yes when it offers to create the signing key, and let Expo keep it.
3. Create a Google "service account key" so Expo may upload for you. This is
   the fiddliest step; follow https://expo.fyi/creating-google-service-account
   exactly. If you would rather skip it, download the `.aab` file from the
   build page on expo.dev and upload it by hand in Play Console.
4. `eas submit --platform android`
   This puts the build on the **internal testing** track.
5. In Play Console, complete the set-up tasks, promote the build to a
   **closed test**, add your 12 or more testers, and wait the 14 days.
6. Apply for production access, then publish.

Sources: https://docs.expo.dev/build/setup/ ,
https://docs.expo.dev/submit/ios/ , https://docs.expo.dev/submit/android/

## 8. After release

- **Updating the app:** raise `version` in `app.json` (1.0.0 → 1.0.1), then
  build and submit again. Build numbers increase automatically.
- **When the website's math changes**, the app picks it up at its next build,
  because it uses the same files. Text that exists in two places and must be
  changed by hand: the tax estimator's disclaimer and sources, and the About,
  Disclaimer and Privacy text in `src/content/legal.ts`.
- **Yearly:** the Apple membership renews at $99; if it lapses the app leaves
  the store. The tax estimator's data is for 2026 and needs its annual update.

## Not yet verified on a real device

Listed so nothing is forgotten before submitting: everything on Android (no
Android device has run the app yet), and the iPad layout. The PDF reports were
checked on Steve's iPhone on December 15, 2026.
