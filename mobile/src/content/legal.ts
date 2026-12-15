/**
 * The app's own About, Disclaimer and Privacy text. The bio and disclaimer
 * follow the website's pages (app/about, app/disclaimer); the privacy text is
 * written for the app, which has no analytics at all. When the website's
 * wording changes, change it here too. The privacy policy shown in the app
 * stores must say the same thing as PRIVACY below.
 */
export interface Section {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export const CONTACT_EMAIL = "sdunn@milesadr.com";
export const CONTACT_PHONE_DISPLAY = "(704) 608-6063";
export const CONTACT_PHONE_URL = "tel:+17046086063";
export const WEBSITE_URL = "https://stevedunntools.com";

export const BIO: Section[] = [
  {
    paragraphs: [
      "Steve Dunn is a Senior Neutral at Miles Mediation & Arbitration. He transitioned to full-time mediation in 2019 after practicing litigation for over 20 years, focusing on business litigation, trade secrets, non-competes, wage disputes, and all forms of employment discrimination.",
      "Beyond employment matters, his mediation practice encompasses product liability, class actions, catastrophic injury, wrongful death, franchise disputes, professional malpractice, real estate, and construction disputes.",
      "During his litigation career, Steve represented municipalities and public officials in constitutional cases involving First Amendment and public records issues. He practiced extensively in the North Carolina Business Court and federal courts, including the Fourth Circuit and the U.S. Supreme Court.",
    ],
  },
  { heading: "Education", bullets: ["J.D., University of North Carolina (1998)", "B.A., Duke University (1995)"] },
  {
    heading: "Recognition",
    bullets: [
      "National Academy of Distinguished Neutrals (2021)",
      "Super Lawyers",
      "Best Lawyers “Lawyer of the Year”",
      "Best Lawyers in America",
      "Business North Carolina Legal Elite",
    ],
  },
];

export const ABOUT_TOOLS =
  "Steve built these tools to help lawyers, mediators, and parties in dispute resolution make more informed decisions during settlement negotiations. These tools are meant to be used to test assumptions and model scenarios, not to give you a final answer. All calculations run entirely on your device; nothing you enter is sent anywhere.";

export const DISCLAIMER: Section[] = [
  {
    paragraphs: [
      "The tools and calculators in this app are provided for informational and educational purposes only. They are designed to assist lawyers, mediators, and parties in dispute resolution with settlement analysis and negotiation planning.",
    ],
  },
  {
    heading: "Not Legal Advice",
    paragraphs: [
      "Nothing in this app constitutes legal advice. Use of these tools does not create an attorney-client relationship between you and Steve Dunn or any affiliated entity. You should consult with a qualified attorney before making any legal decisions based on the output of these tools.",
    ],
  },
  {
    heading: "No Warranty",
    paragraphs: [
      "These tools are provided “as is” without warranty of any kind, express or implied, including but not limited to the warranties of accuracy, completeness, or fitness for a particular purpose. While we strive for accuracy, the calculations are estimates and may not reflect actual legal outcomes, damages awards, or settlement values.",
    ],
  },
  {
    heading: "Assumption of Risk",
    paragraphs: [
      "You assume all risk associated with the use of these tools. Steve Dunn and Steve Dunn Tools shall not be liable for any damages, losses, or expenses arising from your use of or reliance on the information or calculations provided by this app.",
    ],
  },
  {
    heading: "Estimates Only",
    paragraphs: [
      "All outputs are estimates intended to support settlement discussions and negotiation analysis. Actual results in any legal matter depend on facts, circumstances, applicable law, and other factors that these tools cannot account for. The tools are not a substitute for professional judgment.",
    ],
  },
];

export const PRIVACY: Section[] = [
  {
    paragraphs: [
      "Steve Dunn Tools is committed to protecting your privacy. This policy explains what the app collects (nothing) and how it handles what you type into it.",
    ],
  },
  {
    heading: "No Data Collection",
    paragraphs: [
      "The app does not collect, store, or transmit any personal information. There is no account, no sign-in, no advertising, and no analytics or tracking of any kind.",
    ],
  },
  {
    heading: "All Calculations Are Local",
    paragraphs: [
      "All calculations run entirely on your device. What you enter into a tool is never sent to us or to anyone else. It is kept only while the app is open and is gone when you close the app.",
      "The one exception is a choice you make: the Negotiation Visualizer has a “Remember this negotiation on this device” switch, off by default, that keeps your offers on your own device until you turn it off or clear them. Even then nothing is sent to us.",
    ],
  },
  {
    heading: "Files You Share",
    paragraphs: [
      "If you share a PDF report, the app hands it to your device’s share sheet and it goes only where you choose to send it.",
    ],
  },
  {
    heading: "Links",
    paragraphs: [
      "Links in the app, such as the booking link to Miles Mediation & Arbitration and the tax sources, open in your web browser. Those websites have their own privacy policies.",
    ],
  },
  {
    heading: "Changes to This Policy",
    paragraphs: ["We may update this privacy policy from time to time. Any changes will appear here and at stevedunntools.com/privacy."],
  },
  {
    heading: "Contact",
    paragraphs: [`If you have questions about this privacy policy, contact Steve Dunn at ${CONTACT_EMAIL}.`],
  },
];
