import { StyleSheet, Text, View } from "react-native";
import { fmtCents } from "@web/lib/format";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";

interface RowProps {
  label: string;
  /** A number is formatted as dollars; a string is shown as given. */
  value: string | number;
  /** Shown in red and in parentheses, as a deduction. */
  negative?: boolean;
  /** A subtotal: darker and heavier than an ordinary line. */
  bold?: boolean;
}

/** One line of a breakdown: label on the left, amount on the right. */
export function Row({ label, value, negative, bold }: RowProps) {
  const { colors } = useTheme();
  const isDeduction = negative && typeof value === "number" && value !== 0;
  const text = typeof value === "number" ? (isDeduction ? `(${fmtCents(Math.abs(value))})` : fmtCents(value)) : value;
  const report = useReport();
  if (report) {
    report.add({ kind: "row", label, value: text, emphasis: bold ? "bold" : undefined });
    return null;
  }
  return (
    <View style={styles.row}>
      <Text style={[styles.label, bold && styles.bold, { color: bold ? colors.text : colors.muted }]}>{label}</Text>
      <Text
        style={[
          styles.value,
          bold && styles.bold,
          { color: bold ? colors.text : isDeduction ? colors.error : colors.muted },
        ]}
      >
        {text}
      </Text>
    </View>
  );
}

export function Separator() {
  const { colors } = useTheme();
  if (useReport()) return null;
  return <View style={[styles.separator, { backgroundColor: colors.border }]} />;
}

/** The emphasised final line of a breakdown. */
export function TotalRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  const report = useReport();
  if (report) {
    report.add({ kind: "row", label, value, emphasis: "total" });
    return null;
  }
  return (
    <View style={styles.row}>
      <Text style={[styles.label, styles.total, { color: colors.text }]}>{label}</Text>
      <Text style={[styles.value, styles.total, { color: colors.accentText }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 5 },
  label: { flex: 1, fontSize: 15, lineHeight: 20 },
  value: { fontSize: 15, lineHeight: 20, textAlign: "right", fontVariant: ["tabular-nums"] },
  bold: { fontWeight: "500" },
  total: { fontWeight: "600" },
  separator: { height: StyleSheet.hairlineWidth, marginVertical: 6 },
});
