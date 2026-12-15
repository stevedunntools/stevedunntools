import type { ReactNode } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/theme";

interface ToolLinkProps {
  slug: string;
  /** Runs just before the other tool opens, e.g. to hand it some numbers. */
  onBeforeOpen?: () => void;
  children: ReactNode;
}

/** An underlined text link that opens another tool. Use inside a Text or Note. */
export function ToolLink({ slug, onBeforeOpen, children }: ToolLinkProps) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Text
      accessibilityRole="link"
      onPress={() => {
        onBeforeOpen?.();
        router.push(`/tools/${slug}`);
      }}
      style={{ color: colors.accentText, textDecorationLine: "underline" }}
    >
      {children}
    </Text>
  );
}
