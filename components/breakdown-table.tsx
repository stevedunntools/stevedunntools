import { fmtCents } from "@/lib/format";

interface RowProps {
  label: string;
  value: string | number;
  bold?: boolean;
  negative?: boolean;
}

export function Row({ label, value, bold, negative }: RowProps) {
  const formatted =
    typeof value === "number"
      ? negative && value !== 0
        ? `(${fmtCents(Math.abs(value))})`
        : fmtCents(value)
      : value;

  return (
    <tr>
      <th
        scope="row"
        className={`py-1.5 text-left ${bold ? "font-medium text-brand-primary" : "font-normal text-brand-muted"}`}
      >
        {label}
      </th>
      <td
        className={`py-1.5 text-right tabular-nums ${
          bold
            ? "font-medium text-brand-primary"
            : negative && value !== 0
            ? "text-brand-error"
            : "text-brand-muted"
        }`}
      >
        {formatted}
      </td>
    </tr>
  );
}

export function Separator() {
  return (
    <tr>
      <td colSpan={2} className="py-1">
        <div className="border-t border-brand-border" />
      </td>
    </tr>
  );
}

/** The emphasized final "Total" row of a breakdown table. */
export function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <tr>
      <th scope="row" className="py-1.5 text-left font-semibold text-brand-primary">{label}</th>
      <td className="py-1.5 text-right tabular-nums font-semibold text-brand-accent-text">{value}</td>
    </tr>
  );
}
