import { Link } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { AccessibilityInfo, ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from "react-native";
import { hasSupabaseConfig, supabase } from "../src/lib/supabase";
import { isActiveMember } from "../src/lib/member-access";

const palette = {
  light: { background: "#f5f6fa", surface: "#ffffff", text: "#172033", muted: "#697386", accent: "#5367e8", accentSoft: "#eceeff", line: "#e6e8ef", good: "#21765b" },
  dark: { background: "#10131b", surface: "#1a1f2b", text: "#f2f4fa", muted: "#a7afc0", accent: "#aeb8ff", accentSoft: "#292f4c", line: "#303746", good: "#7fd8b5" },
};

export default function HomeScreen() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light";
  const colors = palette[scheme];
  const { width } = useWindowDimensions();
  const compact = width < 720;
  const [reduceMotion, setReduceMotion] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [membership, setMembership] = useState<"checking" | "active" | "inactive" | "error" | "signed-out">("checking");
  const mounted = useRef(false);
  const membershipRequest = useRef(0);

  const verifyMembership = useCallback(async (nextSession: Session | null) => {
    const requestId = ++membershipRequest.current;
    if (!mounted.current) return;
    setSession(nextSession);
    if (!nextSession || !supabase) {
      setMembership("signed-out");
      return;
    }
    setMembership("checking");
    try {
      const { data, error } = await supabase.from("profiles").select("status").eq("id", nextSession.user.id).maybeSingle();
      if (!mounted.current || requestId !== membershipRequest.current) return;
      setMembership(error ? "error" : isActiveMember(data?.status) ? "active" : "inactive");
    } catch {
      if (mounted.current && requestId === membershipRequest.current) setMembership("error");
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    if (!supabase) {
      setMembership("signed-out");
      return () => { mounted.current = false; };
    }
    void supabase.auth.getSession().then(({ data }) => { if (mounted.current) void verifyMembership(data.session); }).catch(() => {
      if (mounted.current) setMembership("signed-out");
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => { void verifyMembership(nextSession); });
    return () => {
      mounted.current = false;
      membershipRequest.current += 1;
      subscription.unsubscribe();
    };
  }, [verifyMembership]);

  const retryMembershipCheck = () => {
    if (session) void verifyMembership(session);
  };

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => subscription.remove();
  }, []);

  if (session) {
    if (membership !== "active") {
      return (
        <View style={[styles.page, styles.membershipPage, { backgroundColor: colors.background }]}>
          <View style={[styles.frame, styles.frameCompact, styles.membershipCard, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            {membership === "checking" ? <ActivityIndicator accessibilityLabel="Checking membership" color={colors.accent} /> : <Text accessibilityRole="header" style={[styles.valueTitle, { color: colors.text }]}>{membership === "error" ? "Couldn’t check your access" : "This space is for invited members"}</Text>}
            <Text accessibilityRole={membership === "inactive" ? "alert" : undefined} style={[styles.valueBody, styles.membershipCopy, { color: colors.muted }]}>
              {membership === "checking" ? "Checking your membership…" : membership === "error" ? "Check your connection and try again." : "This account isn’t active in OurSpace yet. Contact the owner if you think this is a mistake."}
            </Text>
            {membership === "error" && <Pressable accessibilityRole="button" onPress={retryMembershipCheck} style={[styles.membershipAction, { backgroundColor: colors.accent }]}><Text style={styles.membershipActionText}>Try again</Text></Pressable>}
            <Pressable accessibilityRole="button" onPress={() => void supabase?.auth.signOut()} style={styles.signOutButton}>
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
          </View>
        </View>
      );
    }
    return (
      <View style={[styles.page, { backgroundColor: colors.background, justifyContent: "center" }]}>
        <View style={[styles.frame, styles.frameCompact]}>
          <View style={styles.brandMark}><Text style={styles.brandGlyph}>o</Text></View>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text, marginTop: 24 }]}>You’re in your space.</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>{session.user.email}</Text>
          <View style={[styles.comingCard, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <Text style={[styles.valueTitle, { color: colors.text }]}>Your circle is taking shape</Text>
            <Text style={[styles.valueBody, { color: colors.muted }]}>Private conversations are the next implementation slice.</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => void supabase?.auth.signOut()} style={styles.signOutButton}>
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={[styles.page, { backgroundColor: colors.background }]}>
      <View style={[styles.frame, compact && styles.frameCompact]}>
        <View style={styles.topbar}>
          <View style={styles.brandMark}><Text style={styles.brandGlyph}>o</Text></View>
          <Text style={[styles.brandName, { color: colors.text }]}>ourspace</Text>
          <View style={styles.topbarSpacer} />
          <Text style={[styles.privatePill, { backgroundColor: colors.accentSoft, color: colors.accent }]}>PRIVATE SPACE</Text>
        </View>

        <View style={[styles.hero, { backgroundColor: colors.surface, borderColor: colors.line }, compact && styles.heroCompact]}>
          <View style={styles.heroCopy}>
            <Text style={[styles.eyebrow, { color: colors.accent }]}>A LITTLE CLOSER, EVERY DAY</Text>
            <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>Your people,{"\n"}all in one place.</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>A quiet space for the conversations and moments you want to keep close.</Text>
            <View style={styles.actions}>
              <Link href="/sign-in" asChild>
                <Pressable accessibilityRole="button" accessibilityLabel="Sign in to OurSpace" style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.accent, opacity: pressed && !reduceMotion ? 0.86 : 1 }]}>
                  <Text style={styles.primaryButtonText}>Sign in</Text><Text style={styles.buttonArrow}>›</Text>
                </Pressable>
              </Link>
              <Text style={[styles.inviteHint, { color: colors.muted }]}>Joining? You’ll need a private invite.</Text>
            </View>
          </View>
          <View accessible accessibilityLabel="A preview of a private conversation" style={[styles.preview, { backgroundColor: scheme === "dark" ? "#22283a" : "#f1f2ff" }]}>
            <View style={styles.previewTop}><View style={styles.avatar}><Text style={styles.avatarText}>M</Text></View><View><Text style={[styles.previewName, { color: colors.text }]}>Maya</Text><Text style={[styles.previewStatus, { color: colors.good }]}>● around today</Text></View><View style={styles.previewDots}><Text style={{ color: colors.muted }}>•••</Text></View></View>
            <View style={[styles.bubble, { backgroundColor: colors.surface }]}><Text style={[styles.bubbleText, { color: colors.text }]}>Made it home ✨</Text><Text style={[styles.bubbleTime, { color: colors.muted }]}>9:41</Text></View>
            <View style={[styles.bubble, styles.replyBubble, { backgroundColor: colors.accent }]}><Text style={styles.replyText}>Good. Save me a story for tomorrow.</Text><Text style={styles.replyTime}>9:42  ✓✓</Text></View>
            <View style={styles.composer}><Text style={{ color: colors.muted, fontSize: 16 }}>＋</Text><Text style={[styles.composerHint, { color: colors.muted }]}>A message, when you’re ready</Text><View style={[styles.sendDot, { backgroundColor: colors.accent }]}><Text style={styles.sendArrow}>↑</Text></View></View>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.valueItem}><View style={[styles.valueIcon, { backgroundColor: colors.accentSoft }]}><Text style={{ color: colors.accent }}>✳</Text></View><View><Text style={[styles.valueTitle, { color: colors.text }]}>Just your circle</Text><Text style={[styles.valueBody, { color: colors.muted }]}>Invited people, and no one else.</Text></View></View>
          <View style={styles.valueItem}><View style={[styles.valueIcon, { backgroundColor: colors.accentSoft }]}><Text style={{ color: colors.accent }}>⌁</Text></View><View><Text style={[styles.valueTitle, { color: colors.text }]}>Made for every day</Text><Text style={[styles.valueBody, { color: colors.muted }]}>A gentle home for staying close.</Text></View></View>
        </View>

        {!hasSupabaseConfig && <Text accessibilityRole="alert" style={[styles.configNote, { color: colors.muted }]}>Authentication setup is not configured yet.</Text>}
        <Text style={[styles.footer, { color: colors.muted }]}>A private space for the people who matter.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, minHeight: "100%", paddingHorizontal: 24, paddingBottom: 36 }, membershipPage: { justifyContent: "center" }, membershipCard: { borderWidth: 1, borderRadius: 24, padding: 24, gap: 12, alignItems: "flex-start" }, membershipCopy: { fontSize: 14, lineHeight: 21 }, membershipAction: { minHeight: 48, borderRadius: 15, paddingHorizontal: 18, alignItems: "center", justifyContent: "center", marginTop: 4 }, membershipActionText: { color: "white", fontSize: 14, fontWeight: "700" },
  frame: { width: "100%", maxWidth: 1120, alignSelf: "center" }, frameCompact: { maxWidth: 520 },
  topbar: { height: 84, flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 34, height: 34, borderRadius: 12, backgroundColor: "#5367e8", alignItems: "center", justifyContent: "center" }, brandGlyph: { color: "white", fontSize: 25, fontWeight: "700", marginTop: -3 },
  brandName: { fontSize: 18, fontWeight: "700", letterSpacing: -0.5 }, topbarSpacer: { flex: 1 }, privatePill: { fontSize: 10, fontWeight: "700", letterSpacing: 1.2, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, overflow: "hidden" },
  hero: { flexDirection: "row", borderWidth: 1, borderRadius: 30, padding: 48, gap: 42, alignItems: "center", shadowColor: "#19204a", shadowOpacity: 0.06, shadowRadius: 28, shadowOffset: { width: 0, height: 14 }, elevation: 2 }, heroCompact: { flexDirection: "column", padding: 26, gap: 30, alignItems: "stretch", borderRadius: 24 },
  heroCopy: { flex: 1, minWidth: 0 }, eyebrow: { fontSize: 11, letterSpacing: 1.6, fontWeight: "700", marginBottom: 18 }, title: { fontSize: 48, lineHeight: 55, fontWeight: "700", letterSpacing: -2 }, subtitle: { fontSize: 16, lineHeight: 25, maxWidth: 380, marginTop: 18 }, actions: { marginTop: 30, flexDirection: "row", alignItems: "center", gap: 16, flexWrap: "wrap" },
  primaryButton: { height: 52, paddingHorizontal: 21, borderRadius: 17, flexDirection: "row", alignItems: "center", gap: 24, justifyContent: "center" }, primaryButtonText: { color: "white", fontSize: 15, fontWeight: "700" }, buttonArrow: { color: "white", fontSize: 24, lineHeight: 26, marginTop: -2 }, inviteHint: { fontSize: 12 },
  preview: { width: 350, maxWidth: "100%", borderRadius: 24, padding: 18, minHeight: 290, gap: 14 }, previewTop: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }, avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#efc6a9", alignItems: "center", justifyContent: "center" }, avatarText: { color: "#60432e", fontWeight: "700" }, previewName: { fontSize: 14, fontWeight: "700" }, previewStatus: { fontSize: 10, marginTop: 3 }, previewDots: { marginLeft: "auto", letterSpacing: 2 },
  bubble: { maxWidth: "84%", alignSelf: "flex-start", borderRadius: 16, borderBottomLeftRadius: 5, paddingHorizontal: 13, paddingTop: 10, paddingBottom: 7 }, bubbleText: { fontSize: 13 }, bubbleTime: { fontSize: 9, alignSelf: "flex-end", marginTop: 5 }, replyBubble: { alignSelf: "flex-end", borderBottomLeftRadius: 16, borderBottomRightRadius: 5 }, replyText: { color: "white", fontSize: 13, lineHeight: 19 }, replyTime: { color: "#e0e3ff", fontSize: 9, alignSelf: "flex-end", marginTop: 5 },
  composer: { marginTop: "auto", borderRadius: 16, backgroundColor: "rgba(128,135,160,0.10)", minHeight: 46, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", gap: 9 }, composerHint: { fontSize: 11, flex: 1 }, sendDot: { width: 29, height: 29, borderRadius: 12, alignItems: "center", justifyContent: "center" }, sendArrow: { color: "white", fontSize: 17, fontWeight: "700" },
  bottomRow: { flexDirection: "row", gap: 32, paddingHorizontal: 12, paddingTop: 28, flexWrap: "wrap" }, valueItem: { flexDirection: "row", alignItems: "center", gap: 12, minWidth: 220 }, valueIcon: { width: 38, height: 38, borderRadius: 14, alignItems: "center", justifyContent: "center", fontSize: 18 }, valueTitle: { fontSize: 13, fontWeight: "700" }, valueBody: { marginTop: 4, fontSize: 11 }, configNote: { paddingHorizontal: 12, marginTop: 18, fontSize: 12 }, footer: { textAlign: "center", marginTop: 44, fontSize: 11 },
  comingCard: { borderWidth: 1, borderRadius: 22, padding: 22, marginTop: 30, gap: 8 }, signOutButton: { minHeight: 48, justifyContent: "center", paddingHorizontal: 20, marginTop: 16 }, signOutText: { color: "#5367e8", fontWeight: "700", fontSize: 14 },
});
