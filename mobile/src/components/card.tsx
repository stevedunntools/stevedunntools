import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";

interface CardProps {
  title?: string;
  /** For breakdown tables: rows sit close together instead of spaced like form fields. */
  compact?: boolean;
  children: ReactNode;
}

/** A titled panel; the building block of every tool screen. */
export function Card({ title, compact, children }: CardProps) {
  const { colors } = useTheme();
  const report = useReport();
  if (report) {
    if (title) report.add({ kind: "section", title });
    return <>{children}</>;
  }
  return (
    <View style={[styles.card, compact && styles.compact, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {title ? (
        <Text accessibilityRole="header" style={[styles.title, compact && styles.compactTitle, { color: colors.text }]}>
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

/** A label above an input. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  const { colors } = useTheme();
  if (useReport()) return <>{children}</>;
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 16, gap: 14 },
  compact: { gap: 0 },
  title: { fontSize: 17, fontWeight: "600" },
  compactTitle: { marginBottom: 10 },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: "500" },
});
