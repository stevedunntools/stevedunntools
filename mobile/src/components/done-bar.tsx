import { createContext, useContext } from "react";
import { InputAccessoryView, Keyboard, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme";

/**
 * Each tool screen has its own Done bar, and its number fields point at it by
 * id. The id must be unique per screen: when one tool opens another (the
 * W-2/1099 link to the tax estimator) both screens exist at once, and two
 * bars sharing an id leaves the front screen without one.
 */
export const DoneBarContext = createContext<string | undefined>(undefined);

/** The id a number field passes as `inputAccessoryViewID`. */
export function useDoneBarId(): string | undefined {
  return useContext(DoneBarContext);
}

/**
 * The iPhone number pad has no key to close itself, so iOS apps add a "Done"
 * bar above it. Android's keyboard has its own, and so does the browser.
 */
export function DoneBar({ id }: { id: string }) {
  const { colors } = useTheme();
  if (Platform.OS !== "ios") return null;
  return (
    <InputAccessoryView nativeID={id}>
      <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <Pressable onPress={Keyboard.dismiss} accessibilityRole="button" hitSlop={8} style={styles.button}>
          <Text style={[styles.text, { color: colors.accentText }]}>Done</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: StyleSheet.hairlineWidth, alignItems: "flex-end", paddingHorizontal: 16 },
  button: { minHeight: 44, justifyContent: "center" },
  text: { fontSize: 17, fontWeight: "600" },
});
