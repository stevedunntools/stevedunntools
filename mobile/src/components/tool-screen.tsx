import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Download } from "lucide-react-native";
import { ReportContext, type ReportEntry } from "@/lib/report";
import { buildReportHtml } from "@/lib/report-html";
import { shareHtmlAsPdf } from "@/lib/share-pdf";
import { toolBySlug } from "@/lib/tools";
import { MAX_CONTENT_WIDTH, useTheme } from "@/theme";
import { DoneBar, DoneBarContext } from "./done-bar";
import { Note } from "./fields";
import { ToolAbout } from "./tool-about";

interface ToolScreenProps {
  slug: string;
  /** Headline result, pinned to the bottom of the screen. Omit both for a tool without one. */
  resultLabel?: string;
  resultValue?: string;
  /** The "estimate, not legal advice" line the website shows under results. */
  disclaimer?: boolean;
  /** Shown when there is something to clear. */
  onClearAll?: () => void;
  children: ReactNode;
}

/**
 * The frame every tool shares: description, the tool's cards, Clear All, the
 * folded-away explanation, and the headline result pinned above the keyboard
 * so it stays visible while typing.
 */
export function ToolScreen({ slug, resultLabel, resultValue, disclaimer = true, onClearAll, children }: ToolScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const tool = toolBySlug(slug);
  const doneBarId = `done-bar-${useId()}`;
  // "Share as PDF": render the content once more, out of sight, with a
  // collector that the shared components report their labels and values to.
  const [pdfState, setPdfState] = useState<"idle" | "collecting" | "failed">("idle");
  const collected = useRef<ReportEntry[]>([]);
  const latest = useRef({ label: tool.label, description: tool.pageDescription, resultLabel, resultValue, disclaimer, slug });
  useEffect(() => {
    latest.current = { label: tool.label, description: tool.pageDescription, resultLabel, resultValue, disclaimer, slug };
  });

  useEffect(() => {
    if (pdfState !== "collecting") return;
    // The hidden pass has rendered by the time this runs, so the entries are complete.
    const now = latest.current;
    const html = buildReportHtml({
      title: now.label,
      description: now.description,
      date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
      result: now.resultLabel !== undefined && now.resultValue !== undefined ? { label: now.resultLabel, value: now.resultValue } : undefined,
      entries: collected.current,
      disclaimer: now.disclaimer,
    });
    let cancelled = false;
    shareHtmlAsPdf(html, `${now.slug}.pdf`).then((ok) => {
      if (!cancelled) setPdfState(ok ? "idle" : "failed");
    });
    return () => {
      cancelled = true;
    };
  }, [pdfState]);

  function sharePdf() {
    collected.current = [];
    setPdfState("collecting");
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 44 : 0}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
      >
        <View style={styles.column}>
          <Text style={[styles.description, { color: colors.muted }]}>{tool.pageDescription}</Text>
          <DoneBarContext.Provider value={doneBarId}>{children}</DoneBarContext.Provider>
          {disclaimer ? (
            <Note>
              This is an estimate for settlement discussion purposes only. It is not legal advice and does not
              account for all possible factors.
            </Note>
          ) : null}
          {pdfState === "collecting" ? (
            <View style={styles.hidden}>
              <ReportContext.Provider value={{ add: (entry) => collected.current.push(entry) }}>{children}</ReportContext.Provider>
            </View>
          ) : null}
          <Pressable
            onPress={sharePdf}
            disabled={pdfState === "collecting"}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.clear,
              styles.pdf,
              { borderColor: colors.border, backgroundColor: pressed ? colors.border : colors.surface },
            ]}
          >
            <Download size={18} color={colors.text} />
            <Text style={[styles.clearText, { color: colors.text }]}>
              {pdfState === "collecting" ? "Preparing PDF…" : "Share as PDF"}
            </Text>
          </Pressable>
          {pdfState === "failed" ? <Note error>Could not create the PDF. Please try again.</Note> : null}
          {onClearAll ? (
            <Pressable
              onPress={onClearAll}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.clear,
                { borderColor: colors.border, backgroundColor: pressed ? colors.border : colors.surface },
              ]}
            >
              <Text style={[styles.clearText, { color: colors.text }]}>Clear All</Text>
            </Pressable>
          ) : null}
          <ToolAbout slug={slug} />
        </View>
      </ScrollView>
      <DoneBar id={doneBarId} />
      {resultLabel === undefined ? null : (
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.bar,
          { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <View style={styles.barInner}>
          <Text style={[styles.barLabel, { color: colors.muted }]}>{resultLabel}</Text>
          <Text style={[styles.barValue, { color: colors.accent }]} numberOfLines={1} adjustsFontSizeToFit>
            {resultValue}
          </Text>
        </View>
      </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 28 },
  column: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center", gap: 16 },
  description: { fontSize: 15, lineHeight: 21 },
  clear: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    minHeight: 44,
    justifyContent: "center",
  },
  clearText: { fontSize: 15, fontWeight: "500" },
  pdf: { flexDirection: "row", alignItems: "center", gap: 8 },
  hidden: { display: "none" },
  bar: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, paddingHorizontal: 16 },
  barInner: {
    width: "100%",
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  barLabel: { fontSize: 15 },
  barValue: { flexShrink: 1, fontSize: 26, fontWeight: "700", textAlign: "right", fontVariant: ["tabular-nums"] },
});
