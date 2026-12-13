"use client";

import { useMemo, useRef, useState } from "react";
import { useSessionState, clearSessionKeys, useHydrated } from "@/lib/use-session-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { CheckCircle2, FileJson, Upload } from "lucide-react";
import { useDeviceBackup } from "@/lib/use-device-backup";
import { commaFmtNum, fmt, parseNumOrNull } from "@/lib/format";
import { makeId } from "@/lib/id";
import { BLUE, RED, GREEN } from "@/lib/chart-utils";
import ExportPdfButton from "@/components/export-pdf-button";
import {
  Party,
  Offer,
  parseInput,
  nextRoundFor,
  buildExportData,
  parseImport,
  sanitizeOffers,
} from "./logic";
import {
  NegotiationChart,
  GREEN_FILL,
  AMBER,
} from "./negotiation-chart";
import OfferForm, { SubmitOfferResult } from "./offer-form";
import OfferHistory from "./offer-history";

/** localStorage key for the opt-in copy of the negotiation. */
const DEVICE_KEY = "remember:neg-viz";

// ---------------------------------------------------------------------------
// Main client component
// ---------------------------------------------------------------------------

export default function NegotiationVisualizerClient() {
  const hydrated = useHydrated();
  const [offers, setOffers] = useSessionState<Offer[]>("tool:neg-viz:offers", [], { sanitize: sanitizeOffers });

  const [party, setParty] = useSessionState<Party>("tool:neg-viz:party", "plaintiff");
  const [showMidpoint, setShowMidpoint] = useSessionState<boolean>(
    "tool:neg-viz:showMidpoint",
    false
  );
  const [settlementInput, setSettlementInput] = useSessionState<string>(
    "tool:neg-viz:settlement",
    ""
  );

  const settlement = useMemo(() => parseNumOrNull(settlementInput), [settlementInput]);

  // Opt-in copy on this device, so a closed tab does not lose the day's offers.
  const backup = useMemo(() => ({ offers, settlement: settlementInput }), [offers, settlementInput]);
  const [remember, setRemember] = useDeviceBackup(
    DEVICE_KEY,
    backup,
    (stored) => {
      const data = (typeof stored === "object" && stored !== null ? stored : {}) as Record<string, unknown>;
      setOffers(sanitizeOffers(data.offers));
      if (typeof data.settlement === "string") setSettlementInput(data.settlement);
    },
    () => sessionStorage.getItem("tool:neg-viz:offers") !== null,
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  async function importJson(file: File) {
    const result = parseImport(await file.text(), makeId);
    if (!result) {
      setImportError("That file is not a Negotiation Visualizer export, or it has no offers in it.");
      return;
    }
    if (offers.length > 0 && !window.confirm("Replace the offers on screen with the ones in this file?")) return;
    setImportError(null);
    setOffers(result.offers);
    setSettlementInput(result.settlement === null ? "" : commaFmtNum(result.settlement));
    setParty(result.offers.filter((o) => o.round === nextRoundFor(result.offers)).some((o) => o.party === "plaintiff") ? "defendant" : "plaintiff");
  }

  // Gate restored offers/settlement until mounted so a previous matter's
  // data doesn't flash on first paint. The input form stays live.
  const displayOffers = useMemo(() => (hydrated ? offers : []), [hydrated, offers]);
  const displaySettlement = hydrated ? settlement : null;

  const nextRound = useMemo(() => nextRoundFor(offers), [offers]);

  function submitOffer(raw: string): SubmitOfferResult {
    const parsed = parseInput(raw);
    if (!parsed) {
      if (raw.trim()) {
        return {
          ok: false,
          error:
            "Couldn't read that offer. Enter a number like 500,000 or a range like 200,000-400,000.",
        };
      }
      return { ok: false, error: null };
    }

    const roundOffers = offers.filter((m) => m.round === nextRound);
    if (roundOffers.some((m) => m.party === party)) {
      return {
        ok: false,
        error: `The ${party} already has an offer in round ${nextRound}. Switch parties or remove the existing offer.`,
      };
    }

    const offer: Offer = {
      id: makeId(),
      round: nextRound,
      party,
      ...parsed,
    };

    setOffers([...offers, offer]);
    setParty(party === "plaintiff" ? "defendant" : "plaintiff");
    return { ok: true, error: null };
  }

  function removeOffer(id: string) {
    setOffers(offers.filter((m) => m.id !== id));
  }

  function exportJson() {
    const data = buildExportData(offers, settlement, new Date().toISOString());
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `negotiation-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function clearAll() {
    setOffers([]);
    setParty("plaintiff");
    setSettlementInput("");
    clearSessionKeys("tool:neg-viz:");
  }

  const overlapInfo = useMemo(() => {
    const pBrackets = displayOffers
      .filter((m) => m.party === "plaintiff" && m.type === "bracket")
      .sort((a, b) => a.round - b.round);
    const dBrackets = displayOffers
      .filter((m) => m.party === "defendant" && m.type === "bracket")
      .sort((a, b) => a.round - b.round);
    if (pBrackets.length === 0 || dBrackets.length === 0) return null;

    const pLatest = pBrackets[pBrackets.length - 1];
    const dLatest = dBrackets[dBrackets.length - 1];
    const overlapLow = Math.max(pLatest.low, dLatest.low);
    const overlapHigh = Math.min(pLatest.high, dLatest.high);

    if (overlapLow >= overlapHigh) return null;
    return { low: overlapLow, high: overlapHigh };
  }, [displayOffers]);

  return (
    <div className="space-y-6">
      {displaySettlement !== null && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-green-50 border border-green-300 rounded-md">
          <CheckCircle2 className="h-5 w-5 text-green-700 shrink-0" />
          <span className="text-sm font-semibold text-green-900">
            Case settled for {fmt(displaySettlement)}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Add offer form */}
        <OfferForm
          party={party}
          onPartyChange={setParty}
          nextRound={nextRound}
          offers={offers}
          onSubmitOffer={submitOffer}
          onClearAll={clearAll}
          settlementInput={settlementInput}
          onSettlementChange={setSettlementInput}
        />

        {/* Offer history */}
        <OfferHistory offers={displayOffers} onRemove={removeOffer} />
      </div>

      {/* Chart */}
      <Card className="bg-white border-brand-border">
        <CardContent className="pt-6">
          {/* Display options */}
          <div className="mb-4 space-y-3 print:hidden">
            <label className="flex items-center gap-2 cursor-pointer select-none text-sm">
              <input
                type="checkbox"
                checked={showMidpoint}
                onChange={(e) => setShowMidpoint(e.target.checked)}
                className="h-4 w-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent"
              />
              <span className="text-brand-primary">Show midpoint between offers</span>
            </label>
          </div>

          <NegotiationChart
            offers={displayOffers}
            showMidpoint={showMidpoint}
            settlement={displaySettlement}
          />

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm text-brand-muted">
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-full"
                style={{ backgroundColor: BLUE }}
              />
              Plaintiff
            </span>
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-full"
                style={{ backgroundColor: RED }}
              />
              Defendant
            </span>
            <span className="flex items-center gap-2">
              <span
                className="inline-block w-3 h-3 rounded-sm"
                style={{ backgroundColor: GREEN_FILL }}
              />
              Bracket overlap
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-block w-4 border-t-2 border-dashed border-brand-muted" />
              Bracket midpoint
            </span>
            {showMidpoint && (
              <span className="flex items-center gap-2">
                <span
                  className="inline-block w-3 h-3 rounded-full"
                  style={{ backgroundColor: GREEN }}
                />
                Midpoint between offers
              </span>
            )}
            {displaySettlement !== null && (
              <span className="flex items-center gap-2">
                <span
                  className="inline-block w-4 border-t-2 border-dashed"
                  style={{ borderColor: AMBER }}
                />
                Settlement
              </span>
            )}
          </div>

          {overlapInfo && (
            <div className="mt-3 px-3 py-2 bg-green-50 border border-green-200 rounded-md text-sm text-green-800">
              Current bracket overlap: {fmt(overlapInfo.low)} &ndash; {fmt(overlapInfo.high)}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="print:hidden flex flex-wrap gap-3">
        <ExportPdfButton />
        <Button variant="outline" onClick={exportJson} disabled={offers.length === 0}>
          <FileJson className="h-4 w-4 mr-1.5" data-icon="inline-start" />
          Export as JSON
        </Button>
        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
          <Upload className="h-4 w-4 mr-1.5" data-icon="inline-start" />
          Import JSON
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Import a saved negotiation (JSON file)"
          onChange={(e) => {
            const file = e.target.files?.[0];
            // Reset so choosing the same file again still fires a change.
            e.target.value = "";
            if (file) void importJson(file);
          }}
        />
      </div>

      {importError && (
        <p role="alert" className="print:hidden text-sm text-brand-error">
          {importError}
        </p>
      )}

      <label className="print:hidden flex items-start gap-2 cursor-pointer select-none text-sm">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent"
        />
        <span>
          <span className="text-brand-primary">Remember this negotiation on this device</span>
          <span className="block text-xs text-brand-muted">
            Keeps the offers in this browser so they survive a closed tab.
            Nothing is sent anywhere. To erase them, turn this off or use
            the Clear All button under Add Offer (it appears once an offer
            is entered).
          </span>
        </span>
      </label>
    </div>
  );
}
