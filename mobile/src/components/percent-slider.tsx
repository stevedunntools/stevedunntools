import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import Slider from "@react-native-community/slider";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";
import { useDoneBar } from "./done-bar";

interface PercentSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Helper text under the slider. */
  hint?: string;
  /** Read aloud by screen readers, e.g. "Contingency fee percentage". */
  label: string;
  /** Allow typing a figure above the slider's maximum. */
  allowOverflow?: boolean;
}

function formatPct(n: number) {
  return Number.isInteger(n) ? n.toString() : n.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
}

/**
 * A percentage set by dragging or by typing an exact figure (up to three
 * decimals, e.g. 33.333). Same rules as the website's slider.
 */
export function PercentSlider({ value, onChange, min = 0, max = 100, step = 1, hint, label, allowOverflow = false }: PercentSliderProps) {
  const { colors } = useTheme();
  const doneBar = useDoneBar();
  const [text, setText] = useState(formatPct(value));
  const [error, setError] = useState<string | null>(null);

  // Keep the text box in step when the value changes from outside (slider
  // drag, Clear All). Adjusted during render rather than in an effect.
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    setText(formatPct(value));
    setError(null);
  }

  // Apply a valid figure as it is typed, so the result updates without
  // leaving the field (the iPhone number pad has no Return key).
  function changeText(t: string) {
    setText(t);
    setError(null);
    const parsed = Math.round(parseFloat(t) * 1000) / 1000;
    if (Number.isFinite(parsed) && parsed >= min && (allowOverflow || parsed <= max) && parsed !== value) {
      // Mark this value as already seen, so the sync above leaves a
      // half-typed figure such as "33." alone.
      setLastValue(parsed);
      onChange(parsed);
    }
  }

  // On leaving the field: tidy the text, or explain what was wrong with it.
  function commitText() {
    // Round to the three decimals shown, so the math uses what is displayed.
    const parsed = Math.round(parseFloat(text) * 1000) / 1000;
    if (!Number.isFinite(parsed) || parsed < min || (!allowOverflow && parsed > max)) {
      setError(allowOverflow ? `Enter a number ${min} or greater` : `Enter a number between ${min} and ${max}`);
      setText(formatPct(value));
      return;
    }
    setError(null);
    onChange(parsed);
    setText(formatPct(parsed));
  }

  const report = useReport();
  if (report) {
    report.add({ kind: "row", label, value: `${formatPct(value)}%` });
    return null;
  }
  return (
    <View style={styles.wrap}>
      <View style={styles.top}>
        <Text style={[styles.bound, { color: colors.muted }]}>{min}%</Text>
        <View style={styles.exact}>
          <TextInput
            value={text}
            onChangeText={changeText}
            onFocus={doneBar.onFocus}
            onBlur={() => {
              commitText();
              doneBar.onBlur();
            }}
            onSubmitEditing={commitText}
            keyboardType="decimal-pad"
            inputMode="decimal"
            returnKeyType="done"
            selectTextOnFocus
            accessibilityLabel={`${label}, exact value`}
            style={[
              styles.exactInput,
              { color: colors.accentText, borderBottomColor: error ? colors.error : colors.border },
            ]}
          />
          <Text style={[styles.exactSign, { color: colors.accentText }]}>%</Text>
        </View>
        <Text style={[styles.bound, { color: colors.muted }]}>{max}%</Text>
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={[styles.hint, { color: colors.error }]}>
          {error}
        </Text>
      ) : null}
      <Slider
        value={Math.min(value, max)}
        onValueChange={(v) => onChange(Math.round(v / step) * step)}
        minimumValue={min}
        maximumValue={max}
        step={step}
        minimumTrackTintColor={colors.accent}
        maximumTrackTintColor={colors.border}
        thumbTintColor={colors.accent}
        accessibilityLabel={`${label} slider`}
        style={styles.slider}
      />
      {hint ? <Text style={[styles.hint, { color: colors.muted }]}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  bound: { fontSize: 14 },
  exact: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  exactInput: {
    width: 92,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
    borderBottomWidth: 1,
    paddingVertical: 4,
    fontVariant: ["tabular-nums"],
  },
  exactSign: { fontSize: 22, fontWeight: "600" },
  slider: { width: "100%", height: 40 },
  hint: { fontSize: 13, lineHeight: 18 },
});
