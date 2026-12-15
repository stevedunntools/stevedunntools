import type { ReportEntry } from "./report";

export interface ReportDocument {
  title: string;
  description: string;
  date: string;
  /** The headline result, if the tool has one. */
  result?: { label: string; value: string };
  entries: ReportEntry[];
  disclaimer: boolean;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Lay a tool's collected content out as a printable page (US Letter, real text, tables that break cleanly). */
export function buildReportHtml(doc: ReportDocument): string {
  const out: string[] = [];
  let rows: string[] = [];
  let heading: string | null = null;

  // Label/value lines gather under their section heading; a heading with nothing under it is dropped.
  const flush = () => {
    if (rows.length > 0) {
      out.push(`<section>${heading ? `<h2>${esc(heading)}</h2>` : ""}<table class="kv">${rows.join("")}</table></section>`);
      heading = null;
    }
    rows = [];
  };

  for (const e of doc.entries) {
    if (e.kind === "section") {
      flush();
      heading = e.title;
    } else if (e.kind === "row") {
      rows.push(`<tr class="${e.emphasis ?? ""}"><th>${esc(e.label)}</th><td>${esc(e.value)}</td></tr>`);
    } else {
      flush();
      const title = e.kind !== "note" && e.title ? e.title : heading;
      heading = null;
      const h = title ? `<h2>${esc(title)}</h2>` : "";
      if (e.kind === "table") {
        const left = e.leftColumns ?? 1;
        const cell = (tag: string, text: string, i: number) => `<${tag} class="${i < left ? "l" : "r"}">${esc(text)}</${tag}>`;
        out.push(
          `<section class="flow">${h}<table class="grid"><thead><tr>${e.head.map((t, i) => cell("th", t, i)).join("")}</tr></thead><tbody>${e.rows
            .map((r) => `<tr>${r.map((t, i) => cell("td", t, i)).join("")}</tr>`)
            .join("")}</tbody></table></section>`,
        );
      } else if (e.kind === "svg") {
        out.push(`<section>${h}<div class="chart">${e.svg}</div></section>`);
      } else {
        out.push(`<section>${h}<p class="note">${esc(e.text)}</p></section>`);
      }
    }
  }
  flush();

  const result = doc.result
    ? `<div class="result"><span>${esc(doc.result.label)}</span><strong>${esc(doc.result.value)}</strong></div>`
    : "";
  const disclaimer = doc.disclaimer
    ? `<p class="small">This is an estimate for settlement discussion purposes only. It is not legal advice and does not account for all possible factors.</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(doc.title)}</title>
<style>
  @page { size: letter; margin: 0.75in; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, "Helvetica Neue", Roboto, Helvetica, Arial, sans-serif; font-size: 11pt; line-height: 1.4; color: #2D3047; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  header { border-bottom: 2px solid #2D3047; padding-bottom: 8pt; margin-bottom: 14pt; }
  h1 { font-size: 18pt; margin: 0 0 2pt; }
  .meta { font-size: 9pt; color: #6B7280; margin: 0; }
  .desc { font-size: 9.5pt; color: #6B7280; margin: 6pt 0 0; }
  .result { display: flex; justify-content: space-between; align-items: baseline; gap: 12pt; border: 1.5pt solid #4A90D9; border-radius: 6pt; padding: 9pt 12pt; margin-bottom: 14pt; break-inside: avoid; }
  .result span { font-size: 11pt; color: #6B7280; }
  .result strong { font-size: 18pt; color: #2F6DB3; font-variant-numeric: tabular-nums; }
  section { margin-bottom: 12pt; break-inside: avoid; }
  section.flow { break-inside: auto; }
  h2 { font-size: 11pt; margin: 0 0 4pt; padding-bottom: 2pt; border-bottom: 0.75pt solid #D1D5DB; break-after: avoid; }
  table { width: 100%; border-collapse: collapse; }
  .kv th { text-align: left; font-weight: normal; color: #4B5563; padding: 2.5pt 8pt 2.5pt 0; vertical-align: top; }
  .kv td { text-align: right; padding: 2.5pt 0; font-variant-numeric: tabular-nums; vertical-align: top; }
  .kv tr.bold th, .kv tr.bold td { font-weight: 600; color: #2D3047; }
  .kv tr.total th, .kv tr.total td { font-weight: 700; color: #2D3047; border-top: 0.75pt solid #2D3047; padding-top: 4pt; }
  .kv tr.total td { color: #2F6DB3; }
  .grid { font-size: 10pt; }
  .grid thead { display: table-header-group; }
  .grid th { font-weight: 600; color: #4B5563; border-bottom: 0.75pt solid #2D3047; padding: 3pt 6pt 3pt 0; }
  .grid td { border-bottom: 0.5pt solid #E5E7EB; padding: 3pt 6pt 3pt 0; font-variant-numeric: tabular-nums; }
  .grid tr { break-inside: avoid; }
  .grid .l { text-align: left; }
  .grid .r { text-align: right; padding-right: 0; padding-left: 6pt; }
  .chart svg { width: 100%; height: auto; display: block; }
  .note { margin: 0; font-size: 10pt; color: #4B5563; }
  .small { font-size: 8.5pt; color: #6B7280; margin: 14pt 0 0; }
  footer { margin-top: 10pt; padding-top: 6pt; border-top: 0.75pt solid #D1D5DB; font-size: 8.5pt; color: #6B7280; }
</style></head>
<body>
<header><h1>${esc(doc.title)}</h1><p class="meta">${esc(doc.date)}</p><p class="desc">${esc(doc.description)}</p></header>
${result}
${out.join("\n")}
${disclaimer}
<footer>Prepared with Steve Dunn Mediation Tools · stevedunntools.com</footer>
</body></html>`;
}
