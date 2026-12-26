import { ScrollView, StyleSheet, View } from "react-native";
import { Card } from "@/components/card";
import { Sections } from "@/components/sections";
import { DISCLAIMER } from "@/content/legal";
import { useSidePadding } from "@/lib/insets";
import { MAX_CONTENT_WIDTH, useTheme } from "@/theme";

export default function DisclaimerScreen() {
  const { colors } = useTheme();
  const side = useSidePadding();
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={[styles.scroll, side]}>
      <View style={styles.column}>
        <Card>
          <Sections sections={DISCLAIMER} />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16 },
  column: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center" },
});
