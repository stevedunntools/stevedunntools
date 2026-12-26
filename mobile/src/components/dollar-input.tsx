import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { commaFmt } from "@web/lib/format";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";
import { useDoneBar } from "./done-bar";

interface DollarInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Read aloud by screen readers; use the field's visible label. */
  label: string;
  /** Tinted to show the app filled this field in, not the user. */
  computed?: boolean;
}

/**
 * A dollar amount field: number pad, "$" prefix, and commas added as you
 * type using the website's own formatter, so both accept the same input.
 */
export function DollarInput({ value, onChange, placeholder, label, computed }: DollarInputProps) {
  const { colors } = useTheme();
  const doneBar = useDoneBar();
  const [focused, setFocused] = useState(false);
  const report = useReport();
  if (report) {
    if (value !== "" && value !== "-") report.add({ kind: "row", label, value: value.startsWith("-") ? `-$${value.slice(1)}` : `$${value}` });
    return null;
  }
  return (
    <View
      style={[
        styles.box,
        {
          backgroundColor: computed ? colors.bg : colors.field,
          borderColor: focused || computed ? colors.accent : colors.border,
        },
      ]}
    >
      <Text style={[styles.prefix, { color: colors.muted }]}>$</Text>
      <TextInput
        value={value}
        onChangeText={(text) => onChange(commaFmt(text))}
        onFocus={() => {
          setFocused(true);
          doneBar.onFocus();
        }}
        onBlur={() => {
          setFocused(false);
          doneBar.onBlur();
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType="decimal-pad"
        inputMode="decimal"
        returnKeyType="done"
          accessibilityLabel={label}
        style={[styles.input, { color: colors.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  prefix: { fontSize: 17, marginRight: 6 },
  input: { flex: 1, fontSize: 17, paddingVertical: 10, fontVariant: ["tabular-nums"] },
});
