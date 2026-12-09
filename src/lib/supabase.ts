import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "./supabase-config";

const config = getSupabasePublicConfig(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export const hasSupabaseConfig = Boolean(config);

export const supabase = hasSupabaseConfig
  ? createClient(config!.url, config!.publishableKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
    })
  : null;
