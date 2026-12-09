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
  const ownerId = Deno.env.get("OURSPACE_OWNER_USER_ID");
  const authorization = request.headers.get("Authorization");
  if (!supabaseUrl || !serviceKey || !ownerId || !authorization) return json(503, { error: "Invitation service is not configured" });

  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const token = authorization.replace(/^Bearer\s+/i, "");
  const { data: { user }, error: authError } = await admin.auth.getUser(token);
  if (authError || !user || user.id !== ownerId) return json(403, { error: "Owner access required" });

  let body: { email?: string | null; expiresInHours?: number };
  try { body = await request.json(); } catch { return json(400, { error: "Invalid request" }); }
  const invitedEmail = body.email?.trim().toLowerCase() || null;
  const expiresInHours = Number(body.expiresInHours ?? 168);
  if (!Number.isInteger(expiresInHours) || expiresInHours < 1 || expiresInHours > 168) return json(400, { error: "Expiry must be from 1 to 168 hours" });
  if (invitedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invitedEmail)) return json(400, { error: "Enter a valid email address" });

  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const inviteToken = btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
  const tokenHash = await sha256(inviteToken);
  const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000).toISOString();
  const { error } = await admin.from("invitations").insert({ token_hash: tokenHash, created_by: user.id, invited_email: invitedEmail, expires_at: expiresAt });
  if (error) return json(500, { error: "Could not create invitation" });
  return json(201, { token: inviteToken, expiresAt, invitedEmail });
});
