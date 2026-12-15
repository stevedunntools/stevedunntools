import { StyleSheet, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { TOOLS } from "@/lib/tools";
import { TOOL_SCREENS } from "@/tools";
import { useTheme } from "@/theme";

/** One route for every tool: looks the tool up by slug and shows its screen. */
export default function ToolRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useTheme();
  const tool = TOOLS.find((t) => t.slug === slug);
  const Screen = tool ? TOOL_SCREENS[tool.slug] : undefined;

  return (
    <>
      <Stack.Screen options={{ title: tool?.label ?? "Not found" }} />
      {Screen ? (
        <Screen />
      ) : (
        <View style={[styles.center, { backgroundColor: colors.bg }]}>
          <Text style={[styles.title, { color: colors.text }]}>{tool ? "Coming soon" : "Tool not found"}</Text>
          <Text style={[styles.body, { color: colors.muted }]}>
            {tool
              ? `${tool.label} has not been built for the app yet.`
              : "That tool does not exist. Go back and pick one from the list."}
          </Text>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 8 },
  title: { fontSize: 20, fontWeight: "600" },
  body: { fontSize: 15, lineHeight: 21, textAlign: "center" },
});
