import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useTheme } from "@/theme";

/** Root of the app: the two tabs, with tool screens sliding in over them. */
export default function RootLayout() {
  const { dark, colors } = useTheme();
  const base = dark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accentText,
      background: colors.bg,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={dark ? "light" : "dark"} />
      {/* The title bar gets a solid colour on purpose. Left unset, the newest iOS draws it as see-through
          glass and starts each page underneath it, which hid the first lines of every tool's description. */}
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: "minimal",
          headerTintColor: colors.accentText,
          headerTitleStyle: { color: colors.text },
          headerStyle: { backgroundColor: colors.surface },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="disclaimer" options={{ title: "Disclaimer" }} />
        <Stack.Screen name="privacy" options={{ title: "Privacy Policy" }} />
      </Stack>
    </ThemeProvider>
  );
}
