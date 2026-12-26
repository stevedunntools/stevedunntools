import Link from "next/link";
import { navGroups } from "@/lib/navigation";
import CurrentYear from "@/components/current-year";
import BookingLink from "@/components/booking-link";
import { APP_STORE_URL } from "@/lib/app-store";

const companyLinks = [
  { href: "/about", label: "About" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/privacy", label: "Privacy Policy" },
];

export default function Footer() {
  return (
    <footer className="bg-brand-primary text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2fr_repeat(4,1fr)] gap-8">
          {/* Brand */}
          <div className="lg:col-span-1 md:col-span-2">
            <span className="text-lg font-semibold text-white">
              Steve Dunn <span className="text-brand-accent font-bold">TOOLS</span>
            </span>
            <p className="mt-3 text-sm leading-relaxed">
              Mediation tools built by a mediator. Practical calculators and
              utilities for lawyers, mediators, and parties in dispute resolution.
            </p>
            <p className="mt-4 text-sm leading-relaxed">
              Steve mediates disputes nationwide, in person or by video.{" "}
              <BookingLink placement="footer" className="text-white underline underline-offset-2 hover:text-brand-accent transition-colors">
                Schedule through Miles
              </BookingLink>
              .
            </p>
            <p className="mt-4 text-sm leading-relaxed">
              The tools are also a free app.{" "}
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline underline-offset-2 hover:text-brand-accent transition-colors"
              >
                Download on the App Store
              </a>
              .
            </p>
          </div>

          {/* Tool categories */}
          {navGroups
            .filter((g) => g.label !== "About")
            .map((group) => (
              <div key={group.label}>
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                  {group.label}
                </h3>
                <ul className="space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-sm hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-brand-secondary flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
          <span>&copy; <CurrentYear /> Steve Dunn Tools. All rights reserved.</span>
          <div className="flex gap-4">
            {companyLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
