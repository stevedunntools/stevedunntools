"use client";

import { solveBracket, type Field } from "./logic";
import { useState } from "react";
import { useSessionState, clearSessionKeys, useHydrated } from "@/lib/use-session-state";
import ClearAllButton from "@/components/clear-all-button";
import DollarInput, { computedFieldClass } from "@/components/dollar-input";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { fmt, commaFmtNum, parseNumOrNull } from "@/lib/format";
import PrintInputs from "@/components/print-inputs";
import ToolCard from "@/components/tool-card";
import { Row } from "@/components/breakdown-table";


export default function BracketGeneratorClient() {
  const hydrated = useHydrated();
  const [upperStr, setUpperStr] = useSessionState("tool:bracket:upper", "");
  const [lowerStr, setLowerStr] = useSessionState("tool:bracket:lower", "");
  const [midStr, setMidStr] = useSessionState("tool:bracket:mid", "");
  const [autoField, setAutoField] = useState<Field | null>(null);

  function recalc(field: Field) {
    const parsed = { upper: parseNumOrNull(upperStr), lower: parseNumOrNull(lowerStr), mid: parseNumOrNull(midStr) };
    const r = solveBracket(field, parsed);
    if (!r) return;
    const setters = { upper: setUpperStr, lower: setLowerStr, mid: setMidStr } as const;
    for (const f of ["upper", "lower", "mid"] as const) {
      const v = r.values[f];
      // Leave the field being typed in alone, and don't reformat unchanged ones.
      if (f !== field && v !== null && v !== parsed[f]) setters[f](commaFmtNum(v));
    }
    setAutoField(r.autoField);
  }

  function handleCommit(field: Field) {
    recalc(field);
  }

  function handleKeyDown(field: Field, e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      handleCommit(field);
    }
  }

  const upper = parseNumOrNull(upperStr);
  const lower = parseNumOrNull(lowerStr);
  const mid = parseNumOrNull(midStr);
  const allFilled = upper !== null && lower !== null && mid !== null;
  const hasAny = upperStr !== "" || lowerStr !== "" || midStr !== "";
  const bracketLow = upper !== null && lower !== null ? Math.min(upper, lower) : null;
  const bracketHigh = upper !== null && lower !== null ? Math.max(upper, lower) : null;

  function clearAll() {
    setUpperStr("");
    setLowerStr("");
    setMidStr("");
    setAutoField(null);
    clearSessionKeys("tool:bracket:");
  }

  return (
    <div className="max-w-md print:max-w-none space-y-6">
    {/* Print-only report: what was entered, the midpoint as the headline, then the bracket */}
    <PrintInputs items={[
      { label: "Range boundary #1", value: upperStr ? "$" + upperStr : "" },
      { label: "Midpoint", value: midStr ? "$" + midStr : "" },
      { label: "Range boundary #2", value: lowerStr ? "$" + lowerStr : "" },
    ]} />
    {hydrated && allFilled && bracketLow !== null && bracketHigh !== null && (
      <>
        <Card className="hidden print:block bg-white border-brand-accent">
          <CardContent>
            <p className="text-sm text-brand-muted">Midpoint</p>
            <p className="font-bold">{fmt(mid)}</p>
          </CardContent>
        </Card>
        <ToolCard title="Bracket" className="hidden print:block">
          <table className="w-full text-sm">
            <tbody>
              <Row label="Bracket" value={`${fmt(bracketLow)} – ${fmt(bracketHigh)}`} bold />
              <Row label="Midpoint" value={fmt(mid)} bold />
            </tbody>
          </table>
        </ToolCard>
      </>
    )}
    <Card className="bg-white border-brand-border print:hidden">
      <CardContent className="pt-6 space-y-5">
        {/* Range boundary #1 */}
        <div>
          <label
            htmlFor="bracket-upper"
            className="block text-sm font-medium text-brand-primary mb-1.5"
          >
            Range boundary #1
          </label>
          <DollarInput
            id="bracket-upper"
            value={upperStr}
            onChange={setUpperStr}
            onBlur={() => handleCommit("upper")}
            onKeyDown={(e) => handleKeyDown("upper", e)}
            placeholder="e.g. 500,000"
            className={autoField === "upper" ? computedFieldClass : undefined}
          />
        </div>

        {/* Midpoint */}
        <div>
          <label
            htmlFor="bracket-mid"
            className="block text-sm font-medium text-brand-primary mb-1.5"
          >
            Midpoint
          </label>
          <DollarInput
            id="bracket-mid"
            value={midStr}
            onChange={setMidStr}
            onBlur={() => handleCommit("mid")}
            onKeyDown={(e) => handleKeyDown("mid", e)}
            placeholder="e.g. 350,000"
            className={autoField === "mid" ? computedFieldClass : undefined}
          />
        </div>

        {/* Range boundary #2 */}
        <div>
          <label
            htmlFor="bracket-lower"
            className="block text-sm font-medium text-brand-primary mb-1.5"
          >
            Range boundary #2
          </label>
          <DollarInput
            id="bracket-lower"
            value={lowerStr}
            onChange={setLowerStr}
            onBlur={() => handleCommit("lower")}
            onKeyDown={(e) => handleKeyDown("lower", e)}
            placeholder="e.g. 200,000"
            className={autoField === "lower" ? computedFieldClass : undefined}
          />
        </div>

        {/* Summary */}
        {hydrated && allFilled && bracketLow !== null && bracketHigh !== null && (
          <div className="pt-2 border-t border-brand-border text-sm text-brand-muted space-y-1">
            <p>
              Bracket: <span className="font-medium text-brand-primary">{fmt(bracketLow)}</span> &ndash; <span className="font-medium text-brand-primary">{fmt(bracketHigh)}</span>
            </p>
            <p>
              Midpoint: <span className="font-medium text-brand-primary">{fmt(mid)}</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
    <ClearAllButton show={hasAny} onClick={clearAll} />
    </div>
  );
}
