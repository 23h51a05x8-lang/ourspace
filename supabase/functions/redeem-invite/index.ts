import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const sha256 = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json(503, { error: "Invitation service is not configured" });
  let body: { token?: string; email?: string; password?: string; displayName?: string };
  try { body = await request.json(); } catch { return json(400, { error: "Invalid request" }); }
  const token = body.token?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password ?? "";
  const displayName = body.displayName?.trim();
  if (!token || !email || !displayName || displayName.length > 80 || password.length < 12 || password.length > 128) {
    return json(400, { error: "Check the invite, email, name, and password. Passwords must be at least 12 characters." });
  }

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: userData, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { ourspace_role: "member" },
  });
  if (createError || !userData.user) return json(400, { error: "Could not create account. Check the invite and account details." });

  const tokenHash = await sha256(token);
  const { error: redemptionError } = await admin.rpc("complete_invitation", {
    p_token_hash: tokenHash,
    p_user_id: userData.user.id,
    p_email: email,
    p_display_name: displayName,
  });
  if (redemptionError) {
    await admin.auth.admin.deleteUser(userData.user.id);
    return json(400, { error: "This invitation is invalid, expired, revoked, already used, or assigned to another email." });
  }

  const { data: sessionData, error: signInError } = await admin.auth.signInWithPassword({ email, password });
  if (signInError || !sessionData.session) return json(201, { accountCreated: true, signInRequired: true });
  return json(201, { accountCreated: true, session: sessionData.session });
});
