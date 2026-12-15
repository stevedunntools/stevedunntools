import { createContext, useContext, type ReactNode } from "react";

/**
 * How "Share as PDF" knows what a tool shows.
 *
 * When a report is requested, the tool's content is rendered a second time,
 * out of sight, with a collector in this context. In that pass the shared
 * components (Card, DollarInput, Row and so on) draw nothing and instead
 * record their label and value, in screen order. A tool therefore gets a
 * report without describing its fields twice. Parts drawn by hand (a table,
 * a chart) add themselves with the Report* components below.
 */
export type ReportEntry =
  | { kind: "section"; title: string }
  | { kind: "row"; label: string; value: string; emphasis?: "bold" | "total" }
  | { kind: "table"; title?: string; head: string[]; rows: string[][]; leftColumns?: number }
  | { kind: "svg"; title?: string; svg: string }
  | { kind: "note"; text: string };

export interface ReportCollector {
  add: (entry: ReportEntry) => void;
}

export const ReportContext = createContext<ReportCollector | null>(null);

/** The collector while a report is being gathered; null during normal display. */
export function useReport(): ReportCollector | null {
  return useContext(ReportContext);
}

/** Shown on screen but left out of the report (buttons, draft fields, switches that only change the display). */
export function ScreenOnly({ children }: { children: ReactNode }) {
  return useReport() ? null : <>{children}</>;
}

/** Label and value lines for the report, for results drawn by hand on screen. */
export function ReportRows({ title, rows }: { title?: string; rows: (readonly [string, string])[] }) {
  const report = useReport();
  if (report) {
    if (title) report.add({ kind: "section", title });
    for (const [label, value] of rows) report.add({ kind: "row", label, value });
  }
  return null;
}

/** A table for the report. `leftColumns` is how many leading columns hold text, not numbers (default 1). */
export function ReportTable({ title, head, rows, leftColumns }: { title?: string; head: string[]; rows: string[][]; leftColumns?: number }) {
  const report = useReport();
  if (report && rows.length > 0) report.add({ kind: "table", title, head, rows, leftColumns });
  return null;
}

/** A chart for the report, as SVG markup. */
export function ReportSvg({ title, svg }: { title?: string; svg: string }) {
  const report = useReport();
  if (report) report.add({ kind: "svg", title, svg });
  return null;
}

/** A paragraph for the report. */
export function ReportNote({ text }: { text: string }) {
  const report = useReport();
  if (report && text) report.add({ kind: "note", text });
  return null;
}
