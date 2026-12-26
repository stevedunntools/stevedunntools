import { useState } from "react";
import { Pressable, SectionList, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight, Search } from "lucide-react-native";
import { CATEGORIES, TOOLS, toolIcon, type ToolDef } from "@/lib/tools";
import { TOOL_SCREENS } from "@/tools";
import { useSidePadding } from "@/lib/insets";
import { MAX_CONTENT_WIDTH, useTheme } from "@/theme";

/** Every tool, grouped by the website's four categories, with a search box. */
export default function ToolsScreen() {
  const { colors, category } = useTheme();
  const router = useRouter();
  const side = useSidePadding();
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const matches = (t: ToolDef) =>
    q === "" || t.label.toLowerCase().includes(q) || t.cardDescription.toLowerCase().includes(q);
  const sections = CATEGORIES.map((c) => ({
    title: c.label,
    description: c.description,
    data: TOOLS.filter((t) => t.category === c.label && matches(t)),
  })).filter((s) => s.data.length > 0);

  return (
    <SectionList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.list, side]}
      sections={sections}
      keyExtractor={(t) => t.slug}
      stickySectionHeadersEnabled={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        <View style={[styles.search, { backgroundColor: colors.field, borderColor: colors.border }]}>
          <Search size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search tools"
            placeholderTextColor={colors.muted}
            autoCorrect={false}
            clearButtonMode="while-editing"
            returnKeyType="search"
            accessibilityLabel="Search tools"
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
      }
      ListEmptyComponent={
        <Text style={[styles.empty, { color: colors.muted }]}>No tools match “{query.trim()}”.</Text>
      }
      renderSectionHeader={({ section }) => (
        <View style={[styles.sectionHeader, { borderLeftColor: category[section.title].ink }]}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, { color: colors.text }]}>
            {section.title}
          </Text>
          <Text style={[styles.sectionDescription, { color: colors.muted }]}>{section.description}</Text>
        </View>
      )}
      renderItem={({ item }) => {
        const Icon = toolIcon(item);
        const tint = category[item.category];
        const ready = item.slug in TOOL_SCREENS;
        return (
          <Pressable
            onPress={() => router.push(`/tools/${item.slug}`)}
            accessibilityRole="button"
            accessibilityLabel={`${item.label}. ${item.cardDescription}${ready ? "" : " Coming soon."}`}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: pressed ? colors.border : colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.tile, { backgroundColor: tint.tile }]}>
              <Icon size={20} color={tint.ink} />
            </View>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>{item.label}</Text>
              <Text style={[styles.rowDescription, { color: colors.muted }]}>{item.cardDescription}</Text>
              {ready ? null : <Text style={[styles.soon, { color: colors.muted }]}>Coming soon</Text>}
            </View>
            <ChevronRight size={18} color={colors.muted} />
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 32, width: "100%", maxWidth: MAX_CONTENT_WIDTH + 32, alignSelf: "center" },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: 8 },
  empty: { fontSize: 15, textAlign: "center", marginTop: 32 },
  sectionHeader: { borderLeftWidth: 4, paddingLeft: 10, marginTop: 24, marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "600" },
  sectionDescription: { fontSize: 14, lineHeight: 19, marginTop: 2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
  },
  tile: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 16, fontWeight: "600" },
  rowDescription: { fontSize: 14, lineHeight: 19 },
  soon: { fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 0.5, marginTop: 2 },
});
