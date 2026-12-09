import { Link, router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { hasSupabaseConfig, supabase } from "../src/lib/supabase";
import { normalizeInviteDetails, validateInviteDetails } from "../src/lib/invite-validation";

export default function JoinScreen() {
  const [token, setToken] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);
  const [loading, setLoading] = useState(false);

  const redeem = async () => {
    setError("");
    setCreated(false);
    if (!supabase || !hasSupabaseConfig) return setError("Account setup is not configured yet.");
    const details = normalizeInviteDetails({ token, displayName, email, password });
    const validationError = validateInviteDetails(details);
    if (validationError) return setError(validationError);
    setLoading(true);
    try {
      const { data, error: redeemError } = await supabase.functions.invoke("redeem-invite", { body: details });
      if (redeemError || !data?.accountCreated) {
        setError(data?.error ?? "We couldn’t use this invitation. Check it and try again.");
        return;
      }
      if (!data.session) {
        setCreated(true);
        setPassword("");
        return;
      }
      const { error: sessionError } = await supabase.auth.setSession({ access_token: data.session.access_token, refresh_token: data.session.refresh_token });
      if (sessionError) {
        setCreated(true);
        setPassword("");
        return;
      }
      router.replace("/");
    } catch {
      setError("We couldn’t reach OurSpace. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.page}>
      <Link href="/" style={styles.back}>‹  Back to home</Link>
      <Text accessibilityRole="header" style={styles.title}>You’re invited.</Text>
      <Text style={styles.copy}>Use the private invitation you received to join your circle.</Text>
      {created ? <View accessibilityRole="alert" style={styles.successCard}>
        <Text style={styles.successTitle}>Your account is ready.</Text>
        <Text style={styles.successCopy}>Sign in with {email.trim().toLowerCase()} to continue.</Text>
        <Link href="/sign-in" style={styles.primaryLink}>Go to sign in</Link>
      </View> : <View style={styles.form}>
        <Field label="Invitation code" value={token} onChangeText={setToken} placeholder="Paste your invite code" autoCapitalize="none" />
        <Field label="Your name" value={displayName} onChangeText={setDisplayName} placeholder="How should we call you?" autoCapitalize="words" />
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" />
        <Field label="Create a password" value={password} onChangeText={setPassword} placeholder="At least 12 characters" autoCapitalize="none" secureTextEntry />
        {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        <Pressable accessibilityRole="button" disabled={loading} onPress={redeem} style={({ pressed }) => [styles.primary, pressed && styles.pressed, loading && styles.disabled]}>
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.primaryText}>Join OurSpace</Text>}
        </Pressable>
      </View>}
      {!created && <Text style={styles.joinLine}>Already part of the circle? <Link href="/sign-in" style={styles.joinLink}>Sign in</Link></Text>}
    </View>
  );
}

function Field(props: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; autoCapitalize?: "none" | "sentences" | "words" | "characters"; keyboardType?: "default" | "email-address"; secureTextEntry?: boolean }) {
  return <><Text style={styles.label}>{props.label}</Text><TextInput accessibilityLabel={props.label} value={props.value} onChangeText={props.onChangeText} placeholder={props.placeholder} placeholderTextColor="#9299aa" style={styles.input} autoCapitalize={props.autoCapitalize} keyboardType={props.keyboardType} secureTextEntry={props.secureTextEntry} /></>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f5f6fa", justifyContent: "center", padding: 28, maxWidth: 520, width: "100%", alignSelf: "center" },
  back: { color: "#5367e8", fontSize: 14, marginBottom: 34 }, title: { color: "#172033", fontSize: 34, fontWeight: "700", letterSpacing: -1.2 }, copy: { color: "#697386", fontSize: 15, lineHeight: 23, marginTop: 10 }, form: { marginTop: 22 }, label: { color: "#343d50", fontSize: 13, fontWeight: "600", marginBottom: 8, marginTop: 14 },
  input: { height: 50, borderRadius: 15, borderWidth: 1, borderColor: "#e1e4ec", backgroundColor: "white", paddingHorizontal: 15, color: "#172033", fontSize: 15 }, primary: { height: 52, borderRadius: 16, backgroundColor: "#5367e8", alignItems: "center", justifyContent: "center", marginTop: 22 }, primaryText: { color: "white", fontSize: 15, fontWeight: "700" }, primaryLink: { color: "#5367e8", fontWeight: "700", paddingVertical: 14 }, successCard: { marginTop: 22, padding: 20, borderRadius: 18, borderWidth: 1, borderColor: "#c9e9dc", backgroundColor: "#f0fbf5", gap: 10 }, successTitle: { color: "#173b2e", fontSize: 19, fontWeight: "700" }, successCopy: { color: "#426456", fontSize: 14, lineHeight: 21 }, pressed: { opacity: 0.86 }, disabled: { opacity: 0.65 }, error: { color: "#b33d50", fontSize: 13, lineHeight: 19, marginTop: 14 }, joinLine: { color: "#697386", textAlign: "center", marginTop: 26, fontSize: 13 }, joinLink: { color: "#5367e8", fontWeight: "700" },
});
