import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Side padding for a screen's content: the usual 16 points plus whatever the
 * device reserves at each side. On most iPhones held upright that is nothing,
 * but it is not always: the iPhone Duo's outer screen keeps a strip down the
 * right-hand side for the clock and camera, and a phone turned sideways
 * reserves room for its sensor housing. The two sides are often unequal.
 */
export function useSidePadding(base = 16): { paddingLeft: number; paddingRight: number } {
  const { left, right } = useSafeAreaInsets();
  return { paddingLeft: base + left, paddingRight: base + right };
}
