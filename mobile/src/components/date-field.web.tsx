import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { formatLongDate, parseTextDate } from "@web/lib/date-utils";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";
import type { DateFieldProps } from "./date-field";

function short(d: Date | null): string {
  return d ? `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}` : "";
}

/**
 * Browser-preview stand-in for the phone's date picker: a typed date, read
 * with the website's own date parser. Phones never load this file.
 */
export function DateField({ value, onChange, label }: DateFieldProps) {
  const { colors } = useTheme();
  const [text, setText] = useState(short(value));
  const [error, setError] = useState(false);

  // Follow changes from outside (Clear All).
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value === null || parseTextDate(text)?.getTime() !== value.getTime()) setText(short(value));
    setError(false);
  }

  function change(t: string) {
    setText(t);
    setError(false);
    const parsed = parseTextDate(t);
    if (parsed) {
      setLastValue(parsed);
      onChange(parsed);
    } else if (t.trim() === "" && value !== null) {
      setLastValue(null);
      onChange(null);
    }
  }

  const report = useReport();
  if (report) {
    if (value) report.add({ kind: "row", label, value: formatLongDate(value) });
    return null;
  }
  return (
    <View style={styles.wrap}>
      <TextInput
        value={text}
        onChangeText={change}
        onBlur={() => setError(text.trim() !== "" && parseTextDate(text) === null)}
        placeholder="MM/DD/YYYY"
        placeholderTextColor={colors.muted}
        accessibilityLabel={label}
        style={[
          styles.input,
          { color: colors.text, backgroundColor: colors.field, borderColor: error ? colors.error : colors.border },
        ]}
      />
      {error ? (
        <Text style={[styles.error, { color: colors.error }]}>Enter a date like 1/15/2026 or Jan 15, 2026</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, minHeight: 48, fontSize: 17 },
  error: { fontSize: 13 },
});
