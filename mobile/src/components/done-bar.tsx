import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSidePadding } from "@/lib/insets";
import { useTheme } from "@/theme";

/** What a number field tells its screen: "I am being typed in" and "I am not". */
export interface DoneBarControl {
  onFocus: () => void;
  onBlur: () => void;
}

/** Each tool screen provides its own, so a field only ever shows the bar of the screen it is on. */
export const DoneBarContext = createContext<DoneBarControl | undefined>(undefined);

/**
 * The focus and blur handlers a number field calls. Outside a tool screen they
 * do nothing. A field that is removed from the screen while it has focus (the
 * Visualizer swaps its offer field for two bracket fields) never gets a blur
 * event, so this reports the blur for it when it goes.
 */
export function useDoneBar(): DoneBarControl {
  const control = useContext(DoneBarContext);
  const focused = useRef(false);
  const latest = useRef(control);
  useEffect(() => {
    latest.current = control;
  });
  useEffect(
    () => () => {
      if (focused.current) latest.current?.onBlur();
    },
    [],
  );
  return useMemo(
    () => ({
      onFocus: () => {
        focused.current = true;
        latest.current?.onFocus();
      },
      onBlur: () => {
        focused.current = false;
        latest.current?.onBlur();
      },
    }),
    [],
  );
}

/**
 * From iOS 27 the system puts its own "Done" button over the number pad, so
 * the app does not draw a second one.
 */
const SYSTEM_DONE = Platform.OS === "ios" && parseInt(String(Platform.Version), 10) >= 27;
/** Room for that system button when it has no keyboard under it: about 37 points tall, 8 off the bottom. */
const SYSTEM_DONE_SPACE = 52;

/** Whether the on-screen keyboard is up. It is not when a hardware keyboard is attached. */
function useKeyboardUp(): boolean {
  const [up, setUp] = useState(false);
  useEffect(() => {
    // Taller than any bare button strip, so only a real keyboard counts.
    const show = Keyboard.addListener("keyboardWillShow", (e) => setUp(e.endCoordinates.height > 100));
    const hide = Keyboard.addListener("keyboardWillHide", () => setUp(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return up;
}

/**
 * The iPhone number pad has no key to close itself. Before iOS 27, apps add a
 * "Done" bar above it; this is that bar. Android's keyboard has its own, and
 * so does the browser.
 *
 * The bar is an ordinary row at the bottom of the screen's layout, shown while
 * a number field has focus. It is deliberately not attached to the keyboard
 * (React Native's InputAccessoryView), which floats over the page.
 *
 * On iOS 27 and later the system's own Done button does the job. With the
 * on-screen keyboard up it sits on the keyboard and needs nothing from us.
 * With no on-screen keyboard (a hardware keyboard is attached) it floats over
 * the bottom of the page, where it covered the headline result; there this
 * component is an empty strip that keeps the page clear of it.
 */
export function DoneBar({ visible }: { visible: boolean }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const side = useSidePadding();
  const keyboardUp = useKeyboardUp();
  if (Platform.OS !== "ios" || !visible) return null;
  if (SYSTEM_DONE) {
    return keyboardUp ? null : <View style={{ height: SYSTEM_DONE_SPACE, backgroundColor: colors.surface }} />;
  }
  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: keyboardUp ? 0 : insets.bottom },
        side,
      ]}
    >
      <Pressable onPress={Keyboard.dismiss} accessibilityRole="button" hitSlop={8} style={styles.button}>
        <Text style={[styles.text, { color: colors.accentText }]}>Done</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: StyleSheet.hairlineWidth, alignItems: "flex-end" },
  button: { minHeight: 44, justifyContent: "center" },
  text: { fontSize: 17, fontWeight: "600" },
});
