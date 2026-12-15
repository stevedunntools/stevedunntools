import { StyleSheet, Text, View } from "react-native";
import type { Section } from "@/content/legal";
import { useTheme } from "@/theme";

/** Headed paragraphs and bullet lists, for the About, Disclaimer and Privacy text. */
export function Sections({ sections }: { sections: Section[] }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sections}>
      {sections.map((s, i) => (
        <View key={s.heading ?? i} style={styles.section}>
          {s.heading ? (
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>
              {s.heading}
            </Text>
          ) : null}
          {s.paragraphs?.map((p) => (
            <Text key={p} style={[styles.body, { color: colors.text }]}>
              {p}
            </Text>
          ))}
          {s.bullets?.map((b) => (
            <View key={b} style={styles.bullet}>
              <Text style={[styles.body, { color: colors.muted }]}>•</Text>
              <Text style={[styles.body, styles.bulletText, { color: colors.text }]}>{b}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 18 },
  section: { gap: 8 },
  heading: { fontSize: 17, fontWeight: "600" },
  body: { fontSize: 15, lineHeight: 22 },
  bullet: { flexDirection: "row", gap: 8 },
  bulletText: { flex: 1 },
});
