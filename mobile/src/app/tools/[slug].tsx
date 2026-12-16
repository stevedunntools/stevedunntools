import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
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
  const { width } = useWindowDimensions();
  const title = tool?.label ?? "Not found";
  // The title bar shows one line and cuts off what does not fit ("W-2, 1099, and Attorney Fee Calc…").
  // Shrink a long name to fit instead: the back button and its mirror take about 120 points, and at the
  // standard 17-point size a character averages about 9.1 points wide.
  const titleSize = Math.max(12, Math.min(17, (17 * (width - 120)) / (title.length * 9.1)));

  return (
    <>
      <Stack.Screen options={{ title, headerTitleStyle: { color: colors.text, fontSize: titleSize } }} />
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
