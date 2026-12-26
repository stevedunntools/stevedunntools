import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";
import { useDoneBar } from "./done-bar";

/** Small grey explanatory text. */
export function Note({ children, error }: { children: ReactNode; error?: boolean }) {
  const { colors } = useTheme();
  if (useReport()) return null;
  return <Text style={[styles.note, { color: error ? colors.error : colors.muted }]}>{children}</Text>;
}

interface NumberInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Read aloud by screen readers; use the field's visible label. */
  label: string;
  /** Whole numbers only: other characters are dropped as they are typed. */
  integer?: boolean;
  /** Tinted to show the app filled this field in, not the user. */
  computed?: boolean;
}

/** A plain number field (years, hours, a count), with no "$" and no commas. */
export function NumberInput({ value, onChange, placeholder, label, integer, computed }: NumberInputProps) {
  const { colors } = useTheme();
  const doneBar = useDoneBar();
  const [focused, setFocused] = useState(false);
  const report = useReport();
  if (report) {
    if (value !== "") report.add({ kind: "row", label, value });
    return null;
  }
  return (
    <TextInput
      value={value}
      onChangeText={(t) => onChange(integer ? t.replace(/[^0-9]/g, "") : t)}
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
      keyboardType={integer ? "number-pad" : "decimal-pad"}
      inputMode={integer ? "numeric" : "decimal"}
      returnKeyType="done"
      accessibilityLabel={label}
      style={[
        styles.input,
        {
          color: colors.text,
          backgroundColor: computed ? colors.bg : colors.field,
          borderColor: focused || computed ? colors.accent : colors.border,
        },
      ]}
    />
  );
}

interface ChoiceGroupProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
  /** Read aloud by screen readers before the chosen option. */
  label: string;
  /** One full-width option per line, for long option text. */
  stacked?: boolean;
}

/** Pick one of a few options; the app's stand-in for the website's drop-down menus. */
export function ChoiceGroup<T extends string>({ value, onChange, options, label, stacked }: ChoiceGroupProps<T>) {
  const { colors } = useTheme();
  const report = useReport();
  if (report) {
    report.add({ kind: "row", label, value: options.find((o) => o.value === value)?.label ?? "" });
    return null;
  }
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={stacked ? styles.choicesStacked : styles.choices}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            style={[
              styles.choice,
              stacked && styles.choiceStacked,
              {
                backgroundColor: selected ? colors.cta : colors.field,
                borderColor: selected ? colors.cta : colors.border,
              },
            ]}
          >
            <Text style={[styles.choiceText, { color: selected ? colors.onCta : colors.text }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface SwitchRowProps {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
  /** Smaller explanatory text under the label. */
  description?: string;
}

/** An on/off option; the app's stand-in for the website's checkboxes. */
export function SwitchRow({ value, onChange, label, description }: SwitchRowProps) {
  const { colors } = useTheme();
  const report = useReport();
  if (report) {
    report.add({ kind: "row", label, value: value ? "Yes" : "No" });
    return null;
  }
  return (
    <View style={styles.switchRow}>
      <View style={styles.switchText}>
        <Text style={[styles.switchLabel, { color: colors.text }]}>{label}</Text>
        {description ? <Note>{description}</Note> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.accent, false: colors.border }}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 13, lineHeight: 18, marginTop: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 48,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
  },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choicesStacked: { gap: 8 },
  choiceStacked: { paddingVertical: 10 },
  choice: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, minHeight: 44, justifyContent: "center" },
  choiceText: { fontSize: 15, fontWeight: "500" },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  switchText: { flex: 1, gap: 3 },
  switchLabel: { fontSize: 15, lineHeight: 20 },
});
