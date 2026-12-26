import { StyleSheet, Text, View } from "react-native";
import {
  addSubtractDate,
  parseCount,
  type Direction,
  type HolidayMode,
} from "@web/app/tools/add-subtract-date/calculate";
import { formatLongDate } from "@web/lib/date-utils";
import { Row } from "@/components/breakdown";
import { Card, Field } from "@/components/card";
import { DateField } from "@/components/date-field";
import { ChoiceGroup, Note, NumberInput, SwitchRow } from "@/components/fields";
import { Results, ToolScreen } from "@/components/tool-screen";
import { ReportRows } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme } from "@/theme";

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: "add", label: "Add" },
  { value: "subtract", label: "Subtract" },
];
const HOLIDAY_MODES: { value: HolidayMode; label: string }[] = [
  { value: "federal", label: "Weekends + federal holidays" },
  { value: "weekends-only", label: "Weekends only" },
];

/** Same inputs and results as the website's Add/Subtract from Date. */
export default function AddSubtractDate() {
  const { colors } = useTheme();
  const [startDate, setStartDate] = useToolState<Date | null>("tool:add-subtract:start", null);
  const [direction, setDirection] = useToolState<Direction>("tool:add-subtract:direction", "add");
  const [years, setYears] = useToolState("tool:add-subtract:years", "");
  const [months, setMonths] = useToolState("tool:add-subtract:months", "");
  const [weeks, setWeeks] = useToolState("tool:add-subtract:weeks", "");
  const [days, setDays] = useToolState("tool:add-subtract:days", "");
  const [businessDays, setBusinessDays] = useToolState("tool:add-subtract:businessDays", false);
  const [holidayMode, setHolidayMode] = useToolState<HolidayMode>("tool:add-subtract:holidayMode", "federal");

  function clearAll() {
    setStartDate(null);
    setDirection("add");
    setYears("");
    setMonths("");
    setWeeks("");
    setDays("");
    setBusinessDays(false);
    setHolidayMode("federal");
    clearToolKeys("tool:add-subtract:");
  }

  const result = startDate
    ? addSubtractDate({
        startDate,
        direction,
        years: parseCount(years),
        months: parseCount(months),
        weeks: parseCount(weeks),
        days: parseCount(days),
        businessDays,
        holidayMode,
      })
    : null;
  const landed = result && !result.tooLarge ? result : null;

  const hasAny = startDate !== null || years !== "" || months !== "" || weeks !== "" || days !== "";
  const dash = "—";
  const amount = (label: string, value: string, onChange: (v: string) => void) => (
    <View style={styles.amount}>
      <Field label={label}>
        <NumberInput label={label} value={value} onChange={onChange} placeholder="0" />
      </Field>
    </View>
  );

  return (
    <ToolScreen
      slug="add-subtract-date"
      resultLabel="Result"
      resultValue={landed ? formatLongDate(landed.date) : dash}
      disclaimer={false}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card title="Start Date">
        <DateField label="Start date" value={startDate} onChange={setStartDate} />
      </Card>

      <Card title="Operation">
        <ChoiceGroup label="Operation" value={direction} onChange={setDirection} options={DIRECTIONS} />
        <View style={styles.amounts}>
          {amount("Years", years, setYears)}
          {amount("Months", months, setMonths)}
          {amount("Weeks", weeks, setWeeks)}
          {amount("Days", days, setDays)}
        </View>
      </Card>

      <Card title="Business Days">
        <SwitchRow
          label="Calculate days in business days"
          description="When on, the “days” field counts only business days. Years, months, and weeks are always calendar-based."
          value={businessDays}
          onChange={setBusinessDays}
        />
        {businessDays ? (
          <Field label="Exclude">
            <ChoiceGroup label="Exclude" value={holidayMode} onChange={setHolidayMode} options={HOLIDAY_MODES} />
          </Field>
        ) : null}
      </Card>

      <Results>
      <Card title="Resulting Date">
        {result?.tooLarge ? (
          <Note>That span is too large to calculate — this tool supports spans up to about 100 years.</Note>
        ) : landed ? (
          <View>
            <ReportRows
              rows={[
                ["Date", formatLongDate(landed.date)],
                ["Day of the week", landed.date.toLocaleDateString("en-US", { weekday: "long" })],
              ]}
            />
            <Text style={[styles.date, { color: colors.accent }]}>{formatLongDate(landed.date)}</Text>
            <Text style={[styles.weekday, { color: colors.muted }]}>
              {landed.date.toLocaleDateString("en-US", { weekday: "long" })}
            </Text>
          </View>
        ) : (
          <Text style={[styles.date, { color: colors.muted }]}>{dash}</Text>
        )}
      </Card>

      {landed ? (
        <Card title="Summary" compact>
          <Row label="Calendar days" value={landed.totalCalendarDays.toLocaleString("en-US")} bold />
          <Row label="Business days" value={landed.totalBusinessDays.toLocaleString("en-US")} bold />
        </Card>
      ) : null}
      </Results>
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  amounts: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  amount: { flexGrow: 1, flexBasis: "40%" },
  date: { fontSize: 24, fontWeight: "700" },
  weekday: { fontSize: 15, marginTop: 4 },
});
