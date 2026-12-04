import type { Metadata } from "next";
import Image from "next/image";
import BookingLink from "@/components/booking-link";
import { BOOKING_URL } from "@/lib/booking";

export const metadata: Metadata = {
  title: "About Steve Dunn",
  description:
    "Learn about Steve Dunn, a full-time mediator and former litigator who built these settlement tools for lawyers, mediators, and parties in dispute resolution.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Steve Dunn | Steve Dunn Tools",
    description:
      "Full-time mediator and former litigator. Steve Dunn mediates disputes nationwide, in person or by video, through Miles Mediation & Arbitration.",
    url: "/about",
    siteName: "Steve Dunn Tools",
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Steve Dunn | Steve Dunn Tools",
    description:
      "Full-time mediator and former litigator. Steve Dunn mediates disputes nationwide, in person or by video, through Miles Mediation & Arbitration.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Steve Dunn",
  alternateName: "Stephen J. Dunn",
  jobTitle: "Mediator & Arbitrator",
  description:
    "Senior Neutral at Miles Mediation & Arbitration. Full-time mediator since 2019 after more than 20 years of litigation practice in business and employment disputes.",
  url: "https://stevedunntools.com/about",
  image: "https://stevedunntools.com/steve-dunn-headshot.jpg",
  worksFor: {
    "@type": "Organization",
    name: "Miles Mediation & Arbitration",
    url: "https://milesadr.com",
  },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "University of North Carolina School of Law" },
    { "@type": "CollegeOrUniversity", name: "Duke University" },
  ],
  knowsAbout: [
    "Mediation",
    "Arbitration",
    "Employment law",
    "Business litigation",
    "Settlement negotiation",
  ],
  sameAs: [
    BOOKING_URL,
    "https://www.linkedin.com/in/stephendunn/",
    "https://www.nadn.org/steve-dunn",
  ],
};

export default function AboutPage() {
  return (
    <div className="bg-brand-bg min-h-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <Image
            src="/steve-dunn-headshot.jpg"
            alt="Steve Dunn, mediator and arbitrator"
            width={300}
            height={300}
            className="rounded-lg shrink-0 max-w-[200px] sm:max-w-[300px]"
            priority
          />
          <div>
            <h1 className="text-3xl font-bold text-brand-primary">
              About Steve Dunn
            </h1>
            <p className="mt-2 text-brand-muted">
              Senior Neutral, Miles Mediation &amp; Arbitration
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-6 text-brand-primary leading-relaxed">
          <p>
            Steve Dunn is a Senior Neutral at{" "}
            <a
              href={BOOKING_URL}
              className="text-brand-accent-text hover:text-brand-accent-hover underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Miles Mediation &amp; Arbitration
            </a>
            . He transitioned to full-time mediation in 2019 after practicing
            litigation for over 20 years, focusing on business litigation, trade
            secrets, non-competes, wage disputes, and all forms of employment
            discrimination.
          </p>

          <p>
            Beyond employment matters, his mediation practice encompasses
            product liability, class actions, catastrophic injury, wrongful
            death, franchise disputes, professional malpractice, real estate,
            and construction disputes.
          </p>

          <p>
            During his litigation career, Steve represented municipalities and
            public officials in constitutional cases involving First Amendment
            and public records issues. He practiced extensively in the North
            Carolina Business Court and federal courts, including the Fourth
            Circuit and the U.S. Supreme Court.
          </p>

          <h2 className="text-xl font-semibold text-brand-primary pt-4">
            Education
          </h2>
          <ul className="list-disc pl-6 space-y-1 text-brand-muted">
            <li>J.D., University of North Carolina (1998)</li>
            <li>B.A., Duke University (1995)</li>
          </ul>

          <h2 className="text-xl font-semibold text-brand-primary pt-4">
            Recognition
          </h2>
          <ul className="list-disc pl-6 space-y-1 text-brand-muted">
            <li>National Academy of Distinguished Neutrals (2021)</li>
            <li>Super Lawyers</li>
            <li>Best Lawyers &ldquo;Lawyer of the Year&rdquo;</li>
            <li>Best Lawyers in America</li>
            <li>Business North Carolina Legal Elite</li>
          </ul>

          <h2 className="text-xl font-semibold text-brand-primary pt-4">
            About These Tools
          </h2>
          <p>
            Steve built these tools to help lawyers, mediators, and parties in
            dispute resolution make more informed decisions during settlement
            negotiations. These tools are meant to be used to test assumptions
            and model scenarios, not to give you a final answer. All
            calculations run entirely in your browser &mdash; nothing is stored
            on our servers or transmitted. What you enter stays in the tab
            you entered it in and is gone when you close it.
          </p>

          <h2 className="text-xl font-semibold text-brand-primary pt-4">
            Contact
          </h2>
          <ul className="space-y-2">
            <li>
              <BookingLink
                placement="about"
                className="text-brand-accent-text hover:text-brand-accent-hover underline font-medium"
              >
                Book a mediation with Steve &rarr;
              </BookingLink>
            </li>
            <li className="text-brand-muted">
              Email: <a href="mailto:sdunn@milesadr.com" className="text-brand-accent-text hover:text-brand-accent-hover underline">sdunn@milesadr.com</a>
            </li>
            <li className="text-brand-muted">
              Call or text: <a href="tel:+17046086063" className="text-brand-accent-text hover:text-brand-accent-hover underline">(704) 608-6063</a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
