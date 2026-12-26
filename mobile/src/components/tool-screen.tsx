import { Children, isValidElement, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Download } from "lucide-react-native";
import { ReportContext, type ReportEntry } from "@/lib/report";
import { useSidePadding } from "@/lib/insets";
import { buildReportHtml } from "@/lib/report-html";
import { shareHtmlAsPdf } from "@/lib/share-pdf";
import { toolBySlug } from "@/lib/tools";
import { MAX_CONTENT_WIDTH, MAX_TWO_PANE_WIDTH, useTheme, useTwoPane } from "@/theme";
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
 * Marks the part of a tool that is output: breakdowns, charts, tables. On a
 * phone it changes nothing; the cards stay where they are in the column. On a
 * wide screen (an unfolded iPhone Duo, a tablet) ToolScreen moves everything
 * inside Results to a pane of its own on the right, beside the inputs. Must be
 * a direct child of ToolScreen; a tool may use it more than once.
 */
export function Results({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/**
 * The frame every tool shares: description, the tool's cards, Clear All, the
 * folded-away explanation, and the headline result pinned above the keyboard
 * so it stays visible while typing.
 */
export function ToolScreen({ slug, resultLabel, resultValue, disclaimer = true, onClearAll, children }: ToolScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const side = useSidePadding();
  const tool = toolBySlug(slug);
  const { width, height } = useWindowDimensions();
  // True while one of this screen's number fields is being typed in: makes room for the Done bar.
  // Folding or unfolding the phone can drop a field's focus without telling it, so the note is
  // kept with the window size it was made at and stops counting when the size changes.
  const size = `${width}x${height}`;
  const [editingAt, setEditingAt] = useState<string | null>(null);
  const editing = editingAt === size;
  // The scrolling column that holds the inputs: how far it has scrolled and how tall it is on screen.
  const inputScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrolled = useRef(0);
  const scrollHeight = useRef(0);
  const topRef = useRef(0);
  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // A field that takes focus can be sitting where the keyboard is about to be,
  // most easily on a short screen such as an unfolded phone held sideways. Once
  // the keyboard has settled, scroll just far enough to bring the field clear.
  const revealFocused = () => {
    const input = TextInput.State.currentlyFocusedInput();
    if (!input || !inputScroll.current || scrollHeight.current === 0) return;
    input.measureInWindow((_x, y, _w, h) => {
      const margin = 16;
      const visibleTop = topRef.current + margin;
      const visibleBottom = topRef.current + scrollHeight.current - margin;
      const over = y + h - visibleBottom;
      const under = visibleTop - y;
      if (over > 0) inputScroll.current?.scrollTo({ y: scrolled.current + over, animated: true });
      else if (under > 0) inputScroll.current?.scrollTo({ y: Math.max(0, scrolled.current - under), animated: true });
    });
  };
  const doneBar = useMemo(
    () => ({
      onFocus: () => {
        setEditingAt(size);
        // After the keyboard's slide-in, which takes about a quarter of a second. One check at a
        // time: two running together each scroll by the full distance and overshoot.
        if (revealTimer.current) clearTimeout(revealTimer.current);
        revealTimer.current = setTimeout(revealFocused, 350);
      },
      onBlur: () => setEditingAt(null),
    }),
    // revealFocused only reads refs, so a stale copy behaves the same.
    [size],
  );
  // How far down the window this screen starts (the title bar's height), which
  // the keyboard padding needs. Measured, because the title bar is not the same
  // height on every device.
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [top, setTop] = useState(0);
  const parts = Children.toArray(children);
  const isResults = (part: (typeof parts)[number]) => isValidElement(part) && part.type === Results;
  const twoPane = useTwoPane() && parts.some(isResults);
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

  const description = <Text style={[styles.description, { color: colors.muted }]}>{tool.pageDescription}</Text>;
  const disclaimerNote = disclaimer ? (
    <Note>
      This is an estimate for settlement discussion purposes only. It is not legal advice and does not account for all
      possible factors.
    </Note>
  ) : null;
  // The out-of-sight second render that "Share as PDF" collects the report from.
  const reportPass =
    pdfState === "collecting" ? (
      <View style={styles.hidden}>
        <ReportContext.Provider value={{ add: (entry) => collected.current.push(entry) }}>{children}</ReportContext.Provider>
      </View>
    ) : null;
  const pdfButton = (
    <>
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
    </>
  );
  const clearButton = onClearAll ? (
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
  ) : null;
  const showDone = editing && Platform.OS === "ios";
  const resultBar =
    resultLabel === undefined ? null : (
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.bar,
          { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: showDone && !twoPane ? 10 : Math.max(insets.bottom, 10) },
          twoPane ? { paddingRight: side.paddingRight } : side,
        ]}
      >
        <View style={styles.barInner}>
          <Text style={[styles.barLabel, { color: colors.muted }]}>{resultLabel}</Text>
          <Text style={[styles.barValue, { color: colors.accent }]} numberOfLines={1} adjustsFontSizeToFit>
            {resultValue}
          </Text>
        </View>
      </View>
    );

  return (
    <View
      ref={frame}
      style={styles.flex}
      onLayout={() =>
        frame.current?.measureInWindow((_x, y) => {
          topRef.current = y;
          setTop(Math.round(y));
        })
      }
    >
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? top : 0}
    >
      {twoPane ? (
        <View style={[styles.flex, styles.panes, { maxWidth: Math.min(width, MAX_TWO_PANE_WIDTH) }]}>
          <ScrollView
            ref={inputScroll}
            onScroll={(e) => {
              scrolled.current = e.nativeEvent.contentOffset.y;
            }}
            scrollEventThrottle={32}
            onLayout={(e) => {
              scrollHeight.current = e.nativeEvent.layout.height;
            }}
            style={styles.flex}
            contentContainerStyle={[styles.scroll, { paddingLeft: side.paddingLeft }]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
          >
            <View style={styles.pane}>
              {description}
              <DoneBarContext.Provider value={doneBar}>{parts.filter((part) => !isResults(part))}</DoneBarContext.Provider>
              {clearButton}
              <ToolAbout slug={slug} />
            </View>
          </ScrollView>
          <View style={[styles.flex, styles.resultsPane, { borderLeftColor: colors.border }]}>
            <ScrollView style={styles.flex} contentContainerStyle={[styles.scroll, { paddingRight: side.paddingRight }]} keyboardShouldPersistTaps="handled">
              <View style={styles.pane}>
                <DoneBarContext.Provider value={doneBar}>{parts.filter(isResults)}</DoneBarContext.Provider>
                {disclaimerNote}
                {pdfButton}
              </View>
            </ScrollView>
            {resultBar}
          </View>
          {reportPass}
        </View>
      ) : (
        <ScrollView
          ref={inputScroll}
          onScroll={(e) => {
            scrolled.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={32}
          onLayout={(e) => {
            scrollHeight.current = e.nativeEvent.layout.height;
          }}
          style={styles.flex}
          contentContainerStyle={[styles.scroll, side]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        >
          <View style={styles.column}>
            {description}
            <DoneBarContext.Provider value={doneBar}>{children}</DoneBarContext.Provider>
            {disclaimerNote}
            {reportPass}
            {pdfButton}
            {clearButton}
            <ToolAbout slug={slug} />
          </View>
        </ScrollView>
      )}
      {twoPane ? null : resultBar}
      <DoneBar visible={editing} />
    </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 28 },
  column: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center", gap: 16 },
  // Two equal panes, so the join falls on the fold of a folding phone.
  panes: { flexDirection: "row", width: "100%", alignSelf: "center" },
  pane: { gap: 16 },
  resultsPane: { borderLeftWidth: StyleSheet.hairlineWidth },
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
