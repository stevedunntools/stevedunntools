"use client";

import ClearAllButton from "@/components/clear-all-button";
import ToolCard from "@/components/tool-card";
import PrintInputs from "@/components/print-inputs";
import { useMemo } from "react";
import { useSessionState, clearSessionKeys, dateSerializer, useHydrated } from "@/lib/use-session-state";
import { Card, CardContent } from "@/components/ui/card";
import DateInput from "@/components/date-input";
import { formatLongDate } from "@/lib/date-utils";
import { daysBetween, formatDuration } from "./calculate";
import MobileResultBar from "@/components/mobile-result-bar";

export default function DaysBetweenDatesClient() {
  const hydrated = useHydrated();
  const [startDate, setStartDate] = useSessionState<Date | null>("tool:days-between:start", null, dateSerializer);
  const [endDate, setEndDate] = useSessionState<Date | null>("tool:days-between:end", null, dateSerializer);
  const [includeEndDay, setIncludeEndDay] = useSessionState("tool:days-between:includeEndDay", false);

  const result = useMemo(
    () => (startDate && endDate ? daysBetween(startDate, endDate, includeEndDay) : null),
    [startDate, endDate, includeEndDay],
  );

  function clearAll() {
    setStartDate(null);
    setEndDate(null);
    setIncludeEndDay(false);
    clearSessionKeys("tool:days-between:");
  }

  const hasAny = startDate !== null || endDate !== null;

  // Gate the results column until mounted so session-restored values don't
  // flash stale headline numbers on first paint.
  const displayResult = hydrated ? result : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      {/* Inputs */}
      <div className="lg:col-span-3 space-y-6 print:hidden">
        <ToolCard title="Dates" contentClassName="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <DateInput
                label="Start date"
                value={startDate}
                onChange={setStartDate}
              />
              <DateInput
                label="End date"
                value={endDate}
                onChange={setEndDate}
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeEndDay}
                onChange={(e) => setIncludeEndDay(e.target.checked)}
                className="h-5 w-5 sm:h-4 sm:w-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent"
              />
              <span className="text-sm text-brand-muted">
                Include end day (add 1 day)
              </span>
            </label>
          </ToolCard>

        <ClearAllButton show={hasAny} onClick={clearAll} />
      </div>

      <PrintInputs items={[
        { label: "Start date", value: startDate ? formatLongDate(startDate) : "" },
        { label: "End date", value: endDate ? formatLongDate(endDate) : "" },
        { label: "Include end day", value: includeEndDay ? "yes" : "no" },
      ]} />
      {/* Results */}
      <div className="lg:col-span-2">
        <div className="sticky top-20 space-y-6">
          <Card id="tool-headline-result" className="bg-white border-brand-accent">
            <CardContent className="pt-6">
              <p className="text-sm text-brand-muted mb-3">Duration</p>
              {displayResult ? (
                <div className="space-y-2">
                  <p className="text-xl font-bold text-brand-accent-text">
                    {formatDuration([
                      { value: displayResult.years, label: "years" },
                      { value: displayResult.months, label: "months" },
                      { value: displayResult.days, label: "days" },
                    ])}
                  </p>
                  <p className="text-xl font-bold text-brand-accent-text">
                    {formatDuration([
                      { value: displayResult.totalMonths, label: "months" },
                      { value: displayResult.monthsDays, label: "days" },
                    ])}
                  </p>
                  <p className="text-xl font-bold text-brand-accent-text">
                    {formatDuration([
                      { value: displayResult.weeks, label: "weeks" },
                      { value: displayResult.weeksDays, label: "days" },
                    ])}
                  </p>
                  <p className="text-xl font-bold text-brand-accent-text">
                    {displayResult.totalDays.toLocaleString()} days
                  </p>
                </div>
              ) : (
                <p className="text-2xl font-bold text-brand-muted">—</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      <MobileResultBar label="Total days" value={displayResult ? `${displayResult.totalDays.toLocaleString()} days` : "\u2014"} />
    </div>
  );
}
