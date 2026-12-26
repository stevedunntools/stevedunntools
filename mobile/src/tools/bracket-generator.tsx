import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { solveBracket, type Field as BracketField } from "@web/app/tools/bracket-generator/logic";
import { commaFmtNum, fmt, parseNumOrNull } from "@web/lib/format";
import { Card, Field } from "@/components/card";
import { DollarInput } from "@/components/dollar-input";
import { Row, Separator, TotalRow } from "@/components/breakdown";
import { Note } from "@/components/fields";
import { Results, ToolScreen } from "@/components/tool-screen";
import { ReportRows, ScreenOnly } from "@/lib/report";
import { clearToolKeys, useToolState } from "@/lib/tool-state";
import { useTheme, useTwoPane } from "@/theme";

/**
 * The website's Bracket Generator. One difference: the website fills in the
 * other fields when you leave a field or press Enter; a phone's number pad
 * has no Enter, so here they fill in as you type. The results are the same.
 */
export default function BracketGenerator() {
  const { colors } = useTheme();
  const twoPane = useTwoPane();
  const [upperStr, setUpperStr] = useToolState("tool:bracket:upper", "");
  const [lowerStr, setLowerStr] = useToolState("tool:bracket:lower", "");
  const [midStr, setMidStr] = useToolState("tool:bracket:mid", "");
  // Which field the app filled in, and which field was being typed in when it
  // did. While typing continues in that same field, the filled-in number is a
  // by-product of a half-typed figure, so it is recalculated, not kept.
  const [auto, setAuto] = useState<{ field: BracketField | null; source: BracketField | null }>({
    field: null,
    source: null,
  });
  const autoField = auto.field;

  const strings = { upper: upperStr, lower: lowerStr, mid: midStr };
  const setters = { upper: setUpperStr, lower: setLowerStr, mid: setMidStr };

  function edit(field: BracketField, text: string) {
    setters[field](text);
    const stale = auto.source === field ? auto.field : null;
    const read = (f: BracketField, current: string) =>
      f === stale ? null : parseNumOrNull(f === field ? text : current);
    const parsed = { upper: read("upper", upperStr), lower: read("lower", lowerStr), mid: read("mid", midStr) };
    const solved = solveBracket(field, parsed);
    if (!solved) {
      // Not enough to go on (e.g. the field was emptied): blank what was filled in from it.
      if (stale) setters[stale]("");
      setAuto({ field: null, source: field });
      return;
    }
    for (const f of ["upper", "lower", "mid"] as const) {
      const v = solved.values[f];
      // Leave the field being typed in alone, and don't reformat unchanged ones.
      if (f !== field && v !== null && v !== parsed[f]) setters[f](commaFmtNum(v));
    }
    setAuto({ field: solved.autoField, source: field });
  }

  function clearAll() {
    setUpperStr("");
    setLowerStr("");
    setMidStr("");
    setAuto({ field: null, source: null });
    clearToolKeys("tool:bracket:");
  }

  const upper = parseNumOrNull(upperStr);
  const lower = parseNumOrNull(lowerStr);
  const mid = parseNumOrNull(midStr);
  const allFilled = upper !== null && lower !== null && mid !== null;
  const hasAny = upperStr !== "" || lowerStr !== "" || midStr !== "";

  const field = (f: BracketField, label: string, placeholder: string) => (
    <Field label={label}>
      <DollarInput
        label={label}
        value={strings[f]}
        onChange={(text) => edit(f, text)}
        placeholder={placeholder}
        computed={autoField === f}
      />
    </Field>
  );

  return (
    <ToolScreen
      slug="bracket-generator"
      resultLabel="Midpoint"
      resultValue={allFilled ? fmt(mid) : "—"}
      disclaimer={false}
      onClearAll={hasAny ? clearAll : undefined}
    >
      <Card>
        {field("upper", "Range boundary #1", "e.g. 500,000")}
        {field("mid", "Midpoint", "e.g. 350,000")}
        {field("lower", "Range boundary #2", "e.g. 200,000")}
        {allFilled ? (
          <ReportRows
            title="Bracket"
            rows={[
              ["Bracket", `${fmt(Math.min(upper, lower))} – ${fmt(Math.max(upper, lower))}`],
              ["Midpoint", fmt(mid)],
            ]}
          />
        ) : null}
        {allFilled && !twoPane ? (
          <View style={[styles.summary, { borderTopColor: colors.border }]}>
            <Text style={[styles.line, { color: colors.muted }]}>
              Bracket:{" "}
              <Text style={[styles.strong, { color: colors.text }]}>
                {fmt(Math.min(upper, lower))} – {fmt(Math.max(upper, lower))}
              </Text>
            </Text>
            <Text style={[styles.line, { color: colors.muted }]}>
              Midpoint: <Text style={[styles.strong, { color: colors.text }]}>{fmt(mid)}</Text>
            </Text>
          </View>
        ) : null}
      </Card>
      {twoPane ? (
        <Results>
          {/* The report already gets these two lines from the ReportRows above. */}
          <ScreenOnly>
          <Card title="Bracket" compact>
            {allFilled ? (
              <>
                <Row label="Bracket" value={`${fmt(Math.min(upper, lower))} – ${fmt(Math.max(upper, lower))}`} />
                <Separator />
                <TotalRow label="Midpoint" value={fmt(mid)} />
              </>
            ) : (
              <Note>Enter any two of the three numbers to see the bracket.</Note>
            )}
          </Card>
          </ScreenOnly>
        </Results>
      ) : null}
    </ToolScreen>
  );
}

const styles = StyleSheet.create({
  summary: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, gap: 4 },
  line: { fontSize: 15, lineHeight: 21 },
  strong: { fontWeight: "600" },
});
