import { Link, router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { hasSupabaseConfig, supabase } from "../src/lib/supabase";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    setError("");
    if (!supabase || !hasSupabaseConfig) return setError("Sign-in is not configured yet.");
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (authError) return setError("We couldn’t sign you in. Check your details and try again.");
    router.replace("/");
  };

  return (
    <View style={styles.page}>
      <Link href="/" style={styles.back}>‹  Back to home</Link>
      <Text accessibilityRole="header" style={styles.title}>Welcome back</Text>
      <Text style={styles.copy}>Sign in to return to your private space.</Text>
      <View style={styles.form}>
        <Text style={styles.label}>Email</Text>
        <TextInput accessibilityLabel="Email address" autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="emailAddress" value={email} onChangeText={setEmail} style={styles.input} placeholder="you@example.com" placeholderTextColor="#9299aa" />
        <Text style={styles.label}>Password</Text>
        <TextInput accessibilityLabel="Password" autoCapitalize="none" autoComplete="current-password" secureTextEntry value={password} onChangeText={setPassword} onSubmitEditing={signIn} style={styles.input} placeholder="Your password" placeholderTextColor="#9299aa" />
        {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
        <Pressable accessibilityRole="button" disabled={loading} onPress={signIn} style={({ pressed }) => [styles.primary, pressed && styles.pressed, loading && styles.disabled]}>
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.primaryText}>Sign in</Text>}
        </Pressable>
      </View>
      <Text style={styles.joinLine}>New to OurSpace? <Link href="/join" style={styles.joinLink}>Join with an invite</Link></Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f5f6fa", justifyContent: "center", padding: 28, maxWidth: 520, width: "100%", alignSelf: "center" },
  back: { color: "#5367e8", fontSize: 14, marginBottom: 42 }, title: { color: "#172033", fontSize: 34, fontWeight: "700", letterSpacing: -1.2 },
  copy: { color: "#697386", fontSize: 15, lineHeight: 23, marginTop: 10 }, form: { marginTop: 30 }, label: { color: "#343d50", fontSize: 13, fontWeight: "600", marginBottom: 8, marginTop: 16 },
  input: { height: 52, borderRadius: 15, borderWidth: 1, borderColor: "#e1e4ec", backgroundColor: "white", paddingHorizontal: 15, color: "#172033", fontSize: 15 },
  primary: { height: 52, borderRadius: 16, backgroundColor: "#5367e8", alignItems: "center", justifyContent: "center", marginTop: 22 }, primaryText: { color: "white", fontSize: 15, fontWeight: "700" }, pressed: { opacity: 0.86 }, disabled: { opacity: 0.65 },
  error: { color: "#b33d50", fontSize: 13, lineHeight: 19, marginTop: 14 }, joinLine: { color: "#697386", textAlign: "center", marginTop: 30, fontSize: 13 }, joinLink: { color: "#5367e8", fontWeight: "700" },
});
