import { describe, expect, it } from "vitest";
import { getSupabasePublicConfig } from "./supabase-config";

describe("Supabase public configuration", () => {
  it("allows the app foundation to load without cloud credentials", () => {
    expect(getSupabasePublicConfig()).toBeNull();
  });

  it("accepts HTTPS endpoints and publishable keys", () => {
    expect(getSupabasePublicConfig("https://example.supabase.co", "sb_publishable_demo"))
      .toEqual({ url: "https://example.supabase.co", publishableKey: "sb_publishable_demo" });
  });

  it("rejects malformed or insecure remote endpoints", () => {
    expect(getSupabasePublicConfig("not-a-url", "sb_publishable_demo")).toBeNull();
    expect(getSupabasePublicConfig("http://example.supabase.co", "sb_publishable_demo")).toBeNull();
  });
});
