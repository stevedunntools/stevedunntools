import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { toolContent } from "@web/lib/tool-content";
import { slugFromHref } from "@/lib/tools";
import { useTheme } from "@/theme";

// The website's explanation text marks links as [anchor text](/href).
const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * The website's explanation for a tool (how it works, a worked example, when
 * to use it, FAQ), read from the same file the site uses and folded away
 * under one heading so the calculator stays first.
 */
export function ToolAbout({ slug }: { slug: string }) {
  const { colors } = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const content = toolContent[`/tools/${slug}`];
  if (!content) return null;

  function inline(text: string): ReactNode {
    const nodes: ReactNode[] = [];
    let last = 0;
    for (const match of text.matchAll(LINK_PATTERN)) {
      const [full, label, href] = match;
      if (match.index > last) nodes.push(text.slice(last, match.index));
      const target = slugFromHref(href);
      nodes.push(
        target ? (
          <Text
            key={match.index}
            accessibilityRole="link"
            onPress={() => router.push(`/tools/${target}`)}
            style={{ color: colors.accentText, textDecorationLine: "underline" }}
          >
            {label}
          </Text>
        ) : (
          label
        ),
      );
      last = match.index + full.length;
    }
    if (last < text.length) nodes.push(text.slice(last));
    return nodes;
  }

  const paragraph = (text: string, i: number) => (
    <Text key={i} style={[styles.body, { color: colors.text }]}>
      {inline(text)}
    </Text>
  );
  const heading = (text: string) => (
    <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>
      {text}
    </Text>
  );
  const Chevron = open ? ChevronUp : ChevronDown;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.toggle}
      >
        <Text style={[styles.toggleText, { color: colors.text }]}>
          How this tool works, with a worked example and FAQ
        </Text>
        <Chevron size={20} color={colors.muted} />
      </Pressable>
      {open ? (
        <View style={styles.content}>
          {heading("How it works")}
          {content.howItWorks.map(paragraph)}
          {heading("Worked example")}
          {content.example.map(paragraph)}
          {heading("When to use it")}
          {content.whenToUse.map(paragraph)}
          {heading("Frequently asked questions")}
          {content.faqs.map((faq, i) => (
            <View key={i} style={styles.faq}>
              <Text style={[styles.question, { color: colors.text }]}>{faq.q}</Text>
              <Text style={[styles.body, { color: colors.text }]}>{inline(faq.a)}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14 },
  toggle: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, minHeight: 56 },
  toggleText: { flex: 1, fontSize: 16, fontWeight: "600" },
  content: { paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
  heading: { fontSize: 17, fontWeight: "600", marginTop: 8 },
  body: { fontSize: 15, lineHeight: 22 },
  faq: { gap: 4, marginTop: 4 },
  question: { fontSize: 15, lineHeight: 22, fontWeight: "600" },
});
