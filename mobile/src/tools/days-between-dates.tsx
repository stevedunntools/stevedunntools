import { StyleSheet, Text } from "react-native";
import { daysBetween, formatDuration } from "@web/app/tools/days-between-dates/calculate";
import { Card, Field } from "@/components/card";
import { DateField } from "@/components/date-field";
import { SwitchRow } from "@/components/fields";
import { Results, ToolScreen } from "@/components/tool-screen";
import { ReportRows } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

/** Same inputs and results as the website's Days Between Dates. */
export default function DaysBetweenDates() {
  const { colors } = useTheme();
  const [startDate, setStartDate] = useToolState<Date | null>("tool:days-between:start", null);
  const [endDate, setEndDate] = useToolState<Date | null>("tool:days-between:end", null);
  const [includeEndDay, setIncludeEndDay] = useToolState("tool:days-between:includeEndDay", false);

  function clearAll() {
    setStartDate(null);
    setEndDate(null);
    setIncludeEndDay(false);
    clearToolKeys("tool:days-between:");
  }

  const result = startDate && endDate ? daysBetween(startDate, endDate, includeEndDay) : null;
  const hasAny = startDate !== null || endDate !== null;
  const dash = "—";
  const line = (text: string) => <Text style={[styles.line, { color: colors.accentText }]}>{text}</Text>;

  return (
    <ToolScreen
      slug="days-between-dates"
      resultLabel="Total days"
      resultValue={result ? `${result.totalDays.toLocaleString("en-US")} days` : dash}
      disclaimer={false}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Dates">
        <Field label="Start date">
          <DateField label="Start date" value={startDate} onChange={setStartDate} />
        </Field>
        <Field label="End date">
          <DateField label="End date" value={endDate} onChange={setEndDate} />
        </Field>
        <SwitchRow label="Include end day (add 1 day)" value={includeEndDay} onChange={setIncludeEndDay} />
      </Card>

      <Results>
      <Card title="Duration">
        {result ? (
          <>
            {line(
              formatDuration([
                { value: result.years, label: "years" },
                { value: result.months, label: "months" },
                { value: result.days, label: "days" },
              ]),
            )}
            {line(
              formatDuration([
                { value: result.totalMonths, label: "months" },
                { value: result.monthsDays, label: "days" },
              ]),
            )}
            {line(
              formatDuration([
                { value: result.weeks, label: "weeks" },
                { value: result.weeksDays, label: "days" },
              ]),
            )}
            {line(`${result.totalDays.toLocaleString("en-US")} days`)}
            <ReportRows
              rows={[
                ["Total days", `${result.totalDays.toLocaleString("en-US")} days`],
                [
                  "In years, months and days",
                  formatDuration([
                    { value: result.years, label: "years" },
                    { value: result.months, label: "months" },
                    { value: result.days, label: "days" },
                  ]),
                ],
                [
                  "In months and days",
                  formatDuration([
                    { value: result.totalMonths, label: "months" },
                    { value: result.monthsDays, label: "days" },
                  ]),
                ],
                [
                  "In weeks and days",
                  formatDuration([
                    { value: result.weeks, label: "weeks" },
                    { value: result.weeksDays, label: "days" },
                  ]),
                ],
              ]}
            />
          </>
        ) : (
          <Text style={[styles.line, { color: colors.muted }]}>{dash}</Text>
        )}
      </Card>
      </Results>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  line: { fontSize: 20, fontWeight: "700", lineHeight: 26 },
});
