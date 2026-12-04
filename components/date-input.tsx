"use client";

import { useState, useMemo, useId } from "react";
import { MONTHS, daysInMonth, parseTextDate } from "@/lib/date-utils";
import { useHydrated } from "@/lib/use-session-state";

interface DateInputProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  label?: string;
  /** Accessible name for the field when no visible `label` is provided. */
  "aria-label"?: string;
}

const selectClass =
  "px-2 py-2.5 sm:py-2 text-base sm:text-sm border border-brand-border rounded-md bg-white text-brand-primary focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent";

const textClass =
  "w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-brand-border rounded-md bg-white text-brand-primary placeholder:text-brand-muted/50 focus:outline-none focus:border-brand-accent focus:ring-1 focus:ring-brand-accent";

/** 25 years back, 25 forward from the year the page is being used in. */
function yearRange(): number[] {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: 51 }, (_, i) => currentYear - 25 + i);
}

function formatDate(d: Date): string {
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

export default function DateInput({
  value,
  onChange,
  label,
  "aria-label": ariaLabel,
}: DateInputProps) {
  const textId = useId();
  // Field name used to disambiguate the Month/Day/Year selects when several
  // date inputs appear on the same page.
  const fieldName = label ?? ariaLabel;
  const [month, setMonth] = useState<number>(value ? value.getMonth() : -1);
  const [day, setDay] = useState<number>(value ? value.getDate() : -1);
  const [year, setYear] = useState<number>(value ? value.getFullYear() : -1);
  const [textValue, setTextValue] = useState(value ? formatDate(value) : "");
  const [error, setError] = useState<string | null>(null);

  // Sync internal state when the value prop changes externally (including to
  // null, e.g. "Clear All"). Render-phase adjustment instead of an effect.
  const [lastValue, setLastValue] = useState<Date | null>(value);
  if (value !== lastValue) {
    setLastValue(value);
    setMonth(value ? value.getMonth() : -1);
    setDay(value ? value.getDate() : -1);
    setYear(value ? value.getFullYear() : -1);
    setTextValue(value ? formatDate(value) : "");
    setError(null);
  }

  function emitDate(m: number, d: number, y: number) {
    if (m >= 0 && d > 0 && y > 0) {
      const maxDay = daysInMonth(y, m);
      const clampedDay = Math.min(d, maxDay);
      const date = new Date(y, m, clampedDay);
      onChange(date);
      setTextValue(formatDate(date));
    }
  }

  function handleMonthChange(val: number) {
    setMonth(val);
    emitDate(val, day, year);
  }

  function handleDayChange(val: number) {
    setDay(val);
    emitDate(month, val, year);
  }

  function handleYearChange(val: number) {
    setYear(val);
    emitDate(month, day, val);
  }

  function handleTextCommit() {
    const parsed = parseTextDate(textValue);
    if (parsed) {
      setError(null);
      setMonth(parsed.getMonth());
      setDay(parsed.getDate());
      setYear(parsed.getFullYear());
      onChange(parsed);
    } else if (textValue.trim() === "") {
      setError(null);
      setMonth(-1);
      setDay(-1);
      setYear(-1);
      onChange(null);
    } else {
      setError("Enter a date like 1/15/2026, 2026-01-15, or Jan 15, 2026");
    }
  }

  const maxDays = month >= 0 && year > 0 ? daysInMonth(year, month) : 31;

  // The year list is built on the client after mount, not at module load:
  // pages are prerendered at build time, so a list computed then would be a
  // year stale every January and would not match what the browser renders.
  // The selected year is always included, even when it falls outside the
  // standard range (the text input accepts any year back to 1900).
  const hydrated = useHydrated();
  const yearOptions = useMemo(() => {
    const years = hydrated ? yearRange() : [];
    if (year > 0 && !years.includes(year)) {
      return [...years, year].sort((a, b) => a - b);
    }
    return years;
  }, [hydrated, year]);

  return (
    <div>
      {label && (
        <label
          htmlFor={textId}
          className="block text-sm font-medium text-brand-primary mb-1.5"
        >
          {label}
        </label>
      )}
      {/* Text input */}
      <input
        type="text"
        id={textId}
        aria-label={label ? undefined : (ariaLabel ?? "Date")}
        aria-invalid={error ? true : undefined}
        value={textValue}
        onChange={(e) => {
          setTextValue(e.target.value);
          setError(null);
        }}
        onBlur={handleTextCommit}
        onKeyDown={(e) => e.key === "Enter" && handleTextCommit()}
        placeholder="MM/DD/YYYY"
        className={`${error ? textClass.replace("border-brand-border", "border-brand-error") : textClass} mb-2`}
      />
      {error && (
        <p role="alert" className="mb-2 -mt-1 text-xs text-brand-error">
          {error}
        </p>
      )}
      {/* Dropdowns */}
      <div className="flex gap-2">
        <select
          value={month}
          onChange={(e) => handleMonthChange(parseInt(e.target.value))}
          aria-label={fieldName ? `${fieldName} month` : "Month"}
          className={`${selectClass} flex-[3]`}
        >
          <option value={-1}>Month</option>
          {MONTHS.map((name, i) => (
            <option key={i} value={i}>{name}</option>
          ))}
        </select>
        <select
          value={day}
          onChange={(e) => handleDayChange(parseInt(e.target.value))}
          aria-label={fieldName ? `${fieldName} day` : "Day"}
          className={`${selectClass} flex-[2]`}
        >
          <option value={-1}>Day</option>
          {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => handleYearChange(parseInt(e.target.value))}
          aria-label={fieldName ? `${fieldName} year` : "Year"}
          className={`${selectClass} flex-[2]`}
        >
          <option value={-1}>Year</option>
          {yearOptions.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
