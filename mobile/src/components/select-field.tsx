import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, ChevronDown } from "lucide-react-native";
import { useReport } from "@/lib/report";
import { useTheme } from "@/theme";

interface SelectFieldProps {
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  /** Shown as the picker's title and read aloud by screen readers. */
  label: string;
}

/**
 * Pick one item from a long list (for example a state). Tapping the field
 * opens a full-screen list with a search box.
 */
export function SelectField({ value, onChange, options, label }: SelectFieldProps) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const current = options.find((o) => o.value === value);
  const q = query.trim().toLowerCase();
  const shown = q === "" ? options : options.filter((o) => o.label.toLowerCase().includes(q));

  function close() {
    setOpen(false);
    setQuery("");
  }

  const report = useReport();
  if (report) {
    report.add({ kind: "row", label, value: current?.label ?? "" });
    return null;
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current?.label ?? "not set"}`}
        accessibilityHint="Opens a list to choose from"
        style={[styles.field, { backgroundColor: colors.field, borderColor: colors.border }]}
      >
        <Text style={[styles.fieldText, { color: colors.text }]} numberOfLines={1}>
          {current?.label ?? "Select"}
        </Text>
        <ChevronDown size={20} color={colors.muted} />
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
        <SafeAreaView style={[styles.sheet, { backgroundColor: colors.bg }]}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
              {label}
            </Text>
            <Pressable onPress={close} accessibilityRole="button" hitSlop={12}>
              <Text style={[styles.cancel, { color: colors.accentText }]}>Cancel</Text>
            </Pressable>
          </View>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search"
            placeholderTextColor={colors.muted}
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel={`Search ${label}`}
            style={[styles.search, { color: colors.text, backgroundColor: colors.field, borderColor: colors.border }]}
          />
          <FlatList
            data={shown}
            keyExtractor={(o) => o.value}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const selected = item.value === value;
              return (
                <Pressable
                  onPress={() => {
                    onChange(item.value);
                    close();
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={item.label}
                  style={({ pressed }) => [
                    styles.option,
                    { borderBottomColor: colors.border, backgroundColor: pressed ? colors.border : "transparent" },
                  ]}
                >
                  <Text style={[styles.optionText, { color: colors.text, fontWeight: selected ? "600" : "400" }]}>
                    {item.label}
                  </Text>
                  {selected ? <Check size={20} color={colors.accentText} /> : null}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  fieldText: { flex: 1, fontSize: 17 },
  sheet: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16 },
  title: { fontSize: 20, fontWeight: "600" },
  cancel: { fontSize: 17 },
  search: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
    fontSize: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  optionText: { fontSize: 17 },
});
