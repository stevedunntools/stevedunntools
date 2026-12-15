import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { commaFmt } from "@web/lib/format";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";
import { useDoneBarId } from "./done-bar";

interface DollarInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Read aloud by screen readers; use the field's visible label. */
  label: string;
  /** Tinted to show the app filled this field in, not the user. */
  computed?: boolean;
  /**
   * Adds a "+/−" button. The phone number pad has no minus key, and a few
   * tools (offers in a negotiation) legitimately take negative amounts.
   */
  allowNegative?: boolean;
}

/**
 * A dollar amount field: number pad, "$" prefix, and commas added as you
 * type using the website's own formatter, so both accept the same input.
 */
export function DollarInput({ value, onChange, placeholder, label, computed, allowNegative }: DollarInputProps) {
  const { colors } = useTheme();
  const doneBarId = useDoneBarId();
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
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType="decimal-pad"
        inputMode="decimal"
        returnKeyType="done"
        inputAccessoryViewID={doneBarId}
        accessibilityLabel={label}
        style={[styles.input, { color: colors.text }]}
      />
      {allowNegative ? (
        <Pressable
          onPress={() => onChange(value.startsWith("-") ? value.slice(1) : `-${value}`)}
          accessibilityRole="button"
          accessibilityLabel={`${label}: make ${value.startsWith("-") ? "positive" : "negative"}`}
          hitSlop={8}
          style={[styles.sign, { borderColor: colors.border }]}
        >
          <Text style={[styles.signText, { color: colors.muted }]}>+/−</Text>
        </Pressable>
      ) : null}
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
  sign: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, minHeight: 32, justifyContent: "center" },
  signText: { fontSize: 14, fontWeight: "500" },
  input: { flex: 1, fontSize: 17, paddingVertical: 10, fontVariant: ["tabular-nums"] },
});
