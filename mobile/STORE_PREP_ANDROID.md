# Android: getting the app into Google Play

A checklist for Steve, in the order to do it. Claude can prepare files and
text, but cannot create accounts, pay fees, or submit anything; every step is
yours to carry out. Facts about Google's rules were checked on December 15,
2026 and can change, so the linked pages are worth a look before you rely on a
number.

The iPhone release has its own checklist, `STORE_PREP_IPHONE.md`. The two can
be done in either order or side by side; steps that are the same in both (the
Expo account and the one-time set-up) only need doing once.

**Plan for a wait.** Google will not let a new personal account publish
straight away (see step 2), so the Android release takes at least two to three
weeks from the day testing starts.

## 1. Accounts

| Account | Cost | Notes |
| --- | --- | --- |
| **Expo** (expo.dev) | Free | Builds the app in the cloud, so no Android Studio is needed. The free plan has a limited number of builds a month, which is enough for this. |
| **Google Play Console** (play.google.com/console) | $25 once | Choose a **personal** account. Google verifies your identity and asks for an Android device to verify with, so have the borrowed phone to hand. |

## 2. Line up testers now

A personal account created after November 13, 2023 must first run a "closed
test" with **at least 12 testers who stay opted in for 14 days in a row**,
then apply for permission to publish.

- Ask about 15 colleagues with Android phones, so a few can drop out.
- You will need the Google account email address each one uses on their phone.
- Tell them they must accept the invitation, install the app, and **stay
  opted in for the full 14 days**. Leaving early can restart the count.

Source: https://support.google.com/googleplay/android-developer/answer/14151465

## 3. Decisions already made

- **Store name:** Steve Dunn Mediation Tools (26 characters; Google allows 30)
- **Name under the icon:** Mediation
- **Package name (permanent):** `com.stevedunntools.app`
- **Price:** free, no ads, no in-app purchases
- **Devices:** Android phones and tablets; light and dark mode

## 4. Try the app on an Android phone first

No Android device has run the app yet. Before building for the store, install
**Expo Go** from Google Play on the borrowed phone, start the app on this Mac
(`npx expo start` in the `mobile` folder, or ask Claude to), and scan the QR
code from inside Expo Go. The phone and the Mac must be on the same Wi-Fi.
Check a few tools, the date picker, and Share as PDF, and tell Claude about
anything that looks wrong.

## 5. One-time set-up on this Mac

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

## 6. Create the app in Play Console

**Create app**, then:

- App name: Steve Dunn Mediation Tools
- Default language: English (United States)
- App or game: App
- Free or paid: Free

## 7. Build and upload

```
eas build --platform android --profile production
```

Say yes when it offers to create the signing key, and let Expo keep it. A
build takes roughly 15 to 30 minutes and produces an `.aab` file.

Then upload it, one of two ways:

- **By hand (simplest the first time):** download the `.aab` from the build's
  page on expo.dev, and in Play Console go to **Testing → Closed testing →
  Create new release** and upload it there.
- **From Terminal:** `eas submit --platform android`. This first needs a
  Google "service account key" so Expo may upload for you. It is the fiddliest
  step in the whole process; follow
  https://expo.fyi/creating-google-service-account exactly. It puts the build
  on the internal testing track, from which you promote it to closed testing.

## 8. Screenshots and graphics

Take them on a real device with realistic numbers typed in. Suggested five:
the tools list, the Negotiation Visualizer chart, Payment Over Time's
schedule, the Contingency Calculator, and one in dark mode.

- **Phone screenshots:** 2 to 8. Screenshots taken on the Android phone work
  as they are.
- **App icon:** 512 × 512. Upload `store-assets/google-play-icon-512.png`.
- **Feature graphic:** a 1024 × 500 banner shown at the top of the listing.
  Upload `store-assets/google-play-feature-1024x500.png`.

Exact rules: https://support.google.com/googleplay/android-developer/answer/9866151
(not re-checked on December 15, 2026).

## 9. Store listing (paste these in)

**Short description (80 characters max):**

> Settlement calculators for mediators, lawyers and parties in negotiation.

**Full description (4,000 characters max):**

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

- **Category:** Business
- **Contact email:** required, and shown publicly on the listing
- **Website:** https://stevedunntools.com

**Privacy policy URL:**

Use `https://stevedunntools.com/privacy`. That page has a "The Phone App"
section, already live, which says the same thing as the Privacy Policy screen
inside the app: the app collects nothing and has no analytics. If either one
changes, change the other to match (the app's copy is in
`src/content/legal.ts`).

## 10. Questionnaire answers

**Content rating:** answer "No" to every content question (violence, gambling,
mature themes, user-generated content, and so on). Expected rating: Everyone.

**Data safety:**

- Does your app collect or share any of the required user data types? **No**
- Is all user data encrypted in transit? Not applicable, since nothing is sent
- Do you provide a way to request data deletion? Not applicable, no data is
  collected

**Other declarations:**

- Ads: **No**
- App access: all features are available without sign-in
- Target audience: **18 and over** (it is a professional tool, and this avoids
  the children's-app rules)
- News app: No. Government app: No. Health features: none
- Financial features: none of the listed ones (it is a calculator; it does not
  handle money or give advice)

## 11. Run the closed test

1. In **Testing → Closed testing**, add your testers' email addresses.
2. Send them the opt-in link Play Console gives you.
3. Wait until at least 12 have been opted in for 14 days in a row. Play
   Console shows the count.

## 12. Apply to publish

When the 14 days are up, Play Console offers **Apply for production access**.
It asks a few questions about how the test went. Once Google approves, create
a production release from the tested build and publish. Review can take a few
days.

## 13. After release

- **Updating the app:** raise `version` in `app.json` (1.0.0 → 1.0.1), then
  build and submit again. Build numbers increase automatically.
- **When the website's math changes**, the app picks it up at its next build,
  because it uses the same files. Text that exists in two places and must be
  changed by hand: the tax estimator's disclaimer and sources, and the About,
  Disclaimer and Privacy text in `src/content/legal.ts`.
- **Each year:** the tax estimator's data is for 2026 and needs its annual
  update.
- **Keep the signing key with Expo.** Every future update must be signed with
  the same key, which Expo stores for you.

## Not yet verified on a real device

Everything on Android: no Android device has run the app yet (see step 4).

Sources for the build steps: https://docs.expo.dev/build/setup/ and
https://docs.expo.dev/submit/android/
