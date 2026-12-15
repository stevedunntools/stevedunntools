import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Steve Dunn Tools.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy Policy | Steve Dunn Tools",
    description: "Privacy policy for Steve Dunn Tools.",
    url: "/privacy",
    siteName: "Steve Dunn Tools",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Steve Dunn Tools — Settlement tools built by a mediator" }],
  },
};

export default function PrivacyPage() {
  return (
    <div className="bg-brand-bg min-h-full">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-bold text-brand-primary">
          Privacy Policy
        </h1>

        <div className="mt-8 space-y-4 text-brand-muted leading-relaxed">
          <p>
            Steve Dunn Tools is committed to protecting your privacy. This
            policy explains what information we collect (very little) and how we
            handle it.
          </p>

          <h2 className="text-lg font-semibold text-brand-primary pt-2">
            No Personal Data Collection
          </h2>
          <p>
            We do not collect, store, or transmit any personal information. We
            do not require you to create an account, provide an email address,
            or identify yourself in any way to use these tools.
          </p>

          <h2 className="text-lg font-semibold text-brand-primary pt-2">
            All Calculations Are Local
          </h2>
          <p>
            All calculations run entirely in your web browser. The data you
            enter into any tool is never sent to our servers or any third party.
            When you close your browser tab, your data is gone. The one
            exception is a choice you make: the Negotiation Visualizer has a
            &ldquo;Remember this negotiation on this device&rdquo; switch,
            off by default, that keeps your offers in your own browser until
            you turn it off or clear them. Even then nothing is sent to us.
          </p>

          <h2 className="text-lg font-semibold text-brand-primary pt-2">
            No Cookies
          </h2>
          <p>
            This website does not use cookies. We do not track you across
            sessions or across websites.
          </p>

          <h2 className="text-lg font-semibold text-brand-primary pt-2">
            Analytics
          </h2>
          <p>
            We use Vercel Analytics to understand how visitors use the site.
            Vercel Analytics is privacy-focused: it does not use cookies, does
            not collect personal information, and does not track individual
            users. It provides only aggregate data such as page views and
            visitor counts. We also use Vercel Speed Insights, which reports
            anonymous page-load performance measurements, and we record an
            anonymous count of clicks on the &ldquo;Book a mediation&rdquo; links
            so we know which placement is useful. None of this identifies you.
          </p>

          <h2 className="text-lg font-semibold text-brand-primary pt-2">
            Third-Party Services
          </h2>
          <p>
            This website is hosted on Vercel. Beyond Vercel&apos;s standard
            hosting infrastructure and analytics, no third-party services
            process your data.
          </p>

          <h2 id="app" className="text-lg font-semibold text-brand-primary pt-2">
            The Phone App
          </h2>
          <p>
            This policy also covers the Steve Dunn Mediation Tools app for
            iPhone and Android. The app does not collect, store, or transmit
            any personal information. It has no account, no sign-in, no
            advertising, and no analytics or tracking of any kind; the
            analytics described above apply to this website only.
          </p>
          <p>
            All calculations run entirely on your device. What you enter is
            kept only while the app is open and is gone when you close it. The
            one exception is the same choice as on this site: the Negotiation
            Visualizer&apos;s &ldquo;Remember this negotiation on this
            device&rdquo; switch, off by default, keeps your offers on your
            own device until you turn it off or clear them. Nothing is sent to
            us.
          </p>
          <p>
            If you share a PDF report from the app, it is handed to your
            device&apos;s share sheet and goes only where you choose to send
            it. Links in the app open in your web browser, and the websites
            they lead to have their own privacy policies.
          </p>

          <h2 className="text-lg font-semibold text-brand-primary pt-2">
            Changes to This Policy
          </h2>
          <p>
            We may update this privacy policy from time to time. Any changes
            will be reflected on this page.
          </p>

          <h2 className="text-lg font-semibold text-brand-primary pt-2">
            Contact
          </h2>
          <p>
            If you have questions about this privacy policy, contact Steve Dunn
            at sdunn@milesadr.com.
          </p>
        </div>
      </div>
    </div>
  );
}
