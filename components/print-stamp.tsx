"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { formatLongDate } from "@/lib/date-utils";

/**
 * Print-only line saying when an exhibit was produced and where. The date is
 * read when the print dialog opens, so a tab left open overnight still prints
 * today's date.
 */
export default function PrintStamp() {
  const pathname = usePathname();
  const [printedOn, setPrintedOn] = useState("");

  useEffect(() => {
    const stamp = () => setPrintedOn(formatLongDate(new Date()));
    stamp();
    window.addEventListener("beforeprint", stamp);
    return () => window.removeEventListener("beforeprint", stamp);
  }, []);

  return (
    <p className="hidden print:block text-xs text-brand-muted text-right">
      {printedOn && <>Prepared {printedOn} · </>}
      stevedunntools.com{pathname}
    </p>
  );
}
