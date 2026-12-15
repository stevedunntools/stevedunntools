import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { CalendarDays } from "lucide-react-native";
import { formatLongDate } from "@web/lib/date-utils";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";

export interface DateFieldProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  /** Read aloud by screen readers; use the field's visible label. */
  label: string;
}

/** The date with its time-of-day removed, as the date math expects. */
function dateOnly(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * A date chosen with the phone's own date picker. On iPhone the picker opens
 * under the field; on Android it opens as a dialog. (The browser preview uses
 * date-field.web.tsx, a typed field, because this picker does not run there.)
 */
export function DateField({ value, onChange, label }: DateFieldProps) {
  const { colors, dark } = useTheme();
  const [open, setOpen] = useState(false);

  function press() {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: value ?? new Date(),
        mode: "date",
        onValueChange: (_event, date) => onChange(dateOnly(date)),
      });
      return;
    }
    // The wheels open on today; make that the value so what shows is what is used.
    if (!open && value === null) onChange(dateOnly(new Date()));
    setOpen(!open);
  }

  const report = useReport();
  if (report) {
    if (value) report.add({ kind: "row", label, value: formatLongDate(value) });
    return null;
  }
  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={press}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatLongDate(value) : "not set"}`}
        accessibilityHint="Opens the date picker"
        style={[styles.field, { backgroundColor: colors.field, borderColor: open ? colors.accent : colors.border }]}
      >
        <Text style={[styles.text, { color: value ? colors.text : colors.muted }]}>
          {value ? formatLongDate(value) : "Select date"}
        </Text>
        <CalendarDays size={20} color={colors.muted} />
      </Pressable>
      {open && Platform.OS === "ios" ? (
        <View style={[styles.picker, { borderColor: colors.border, backgroundColor: colors.field }]}>
          <DateTimePicker
            value={value ?? new Date()}
            mode="date"
            display="spinner"
            themeVariant={dark ? "dark" : "light"}
            onValueChange={(_event, date) => onChange(dateOnly(date))}
          />
          <Pressable onPress={() => setOpen(false)} accessibilityRole="button" style={styles.done}>
            <Text style={[styles.doneText, { color: colors.accentText }]}>Done</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  field: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  text: { fontSize: 17 },
  picker: { borderWidth: 1, borderRadius: 10, overflow: "hidden" },
  done: { alignItems: "flex-end", paddingHorizontal: 16, minHeight: 44, justifyContent: "center" },
  doneText: { fontSize: 17, fontWeight: "600" },
});
