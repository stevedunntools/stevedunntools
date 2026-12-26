import { Image } from "expo-image";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import { ChevronRight } from "lucide-react-native";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BOOKING_BODY, BOOKING_HEADLINE, BOOKING_URL } from "@web/lib/booking";
import { Card } from "@/components/card";
import { Sections } from "@/components/sections";
import { ABOUT_TOOLS, BIO, CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_URL, WEBSITE_URL } from "@/content/legal";
import { useSidePadding } from "@/lib/insets";
import { MAX_CONTENT_WIDTH, useTheme } from "@/theme";

/** Who built the tools, how to book or reach Steve, and the disclaimer and privacy pages. */
export default function AboutScreen() {
  const { colors } = useTheme();
  const side = useSidePadding();
  const router = useRouter();
  const open = (url: string) => () => {
    Linking.openURL(url).catch(() => {});
  };

  const contact = [
    { label: "Email", value: CONTACT_EMAIL, url: `mailto:${CONTACT_EMAIL}` },
    { label: "Call or text", value: CONTACT_PHONE_DISPLAY, url: CONTACT_PHONE_URL },
    { label: "Website", value: "stevedunntools.com", url: WEBSITE_URL },
  ];

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={[styles.scroll, side]}>
      <View style={styles.column}>
        <Card>
          <View style={styles.header}>
            <Image
              source={require("../../../assets/images/steve-dunn-headshot.jpg")}
              style={styles.photo}
              contentFit="cover"
              accessibilityLabel="Steve Dunn, mediator and arbitrator"
            />
            <View style={styles.headerText}>
              <Text accessibilityRole="header" style={[styles.name, { color: colors.text }]}>
                Steve Dunn
              </Text>
              <Text style={[styles.role, { color: colors.muted }]}>Senior Neutral, Miles Mediation & Arbitration</Text>
            </View>
          </View>
          <Sections sections={BIO} />
        </Card>

        <Card title={BOOKING_HEADLINE}>
          <Text style={[styles.body, { color: colors.text }]}>{BOOKING_BODY}</Text>
          <Pressable
            onPress={open(BOOKING_URL)}
            accessibilityRole="link"
            style={({ pressed }) => [styles.button, { backgroundColor: colors.cta, opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={[styles.buttonText, { color: colors.onCta }]}>Check availability</Text>
          </Pressable>
        </Card>

        <Card title="About these tools">
          <Text style={[styles.body, { color: colors.text }]}>{ABOUT_TOOLS}</Text>
        </Card>

        <Card title="Contact" compact>
          {contact.map((c) => (
            <Pressable
              key={c.label}
              onPress={open(c.url)}
              accessibilityRole="link"
              accessibilityLabel={`${c.label}: ${c.value}`}
              style={[styles.row, { borderTopColor: colors.border }]}
            >
              <Text style={[styles.body, { color: colors.muted }]}>{c.label}</Text>
              <Text style={[styles.body, styles.link, { color: colors.accentText }]}>{c.value}</Text>
            </Pressable>
          ))}
        </Card>

        <Card compact>
          {(
            [
              { href: "/disclaimer", label: "Disclaimer" },
              { href: "/privacy", label: "Privacy Policy" },
            ] as const
          ).map((p, i) => (
            <Pressable
              key={p.href}
              onPress={() => router.push(p.href)}
              accessibilityRole="link"
              style={[styles.row, { borderTopColor: colors.border }, i === 0 && styles.firstRow]}
            >
              <Text style={[styles.body, { color: colors.text }]}>{p.label}</Text>
              <ChevronRight size={18} color={colors.muted} />
            </Pressable>
          ))}
        </Card>

        <Text style={[styles.version, { color: colors.muted }]}>Version {Constants.expoConfig?.version ?? "1.0.0"}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16 },
  column: { width: "100%", maxWidth: MAX_CONTENT_WIDTH, alignSelf: "center", gap: 16 },
  header: { flexDirection: "row", alignItems: "center", gap: 14 },
  headerText: { flex: 1, gap: 2 },
  photo: { width: 84, height: 84, borderRadius: 42 },
  name: { fontSize: 22, fontWeight: "700" },
  role: { fontSize: 14, lineHeight: 19 },
  body: { fontSize: 15, lineHeight: 22 },
  link: { fontWeight: "500" },
  button: { borderRadius: 10, minHeight: 48, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  buttonText: { fontSize: 16, fontWeight: "600" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 46, borderTopWidth: StyleSheet.hairlineWidth },
  firstRow: { borderTopWidth: 0 },
  version: { fontSize: 13, textAlign: "center" },
});
