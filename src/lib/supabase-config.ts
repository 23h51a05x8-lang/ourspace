export type SupabasePublicConfig = { url: string; publishableKey: string };

export function getSupabasePublicConfig(url?: string, publishableKey?: string): SupabasePublicConfig | null {
  if (!url || !publishableKey) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost") return null;
  } catch {
    return null;
  }
  return { url, publishableKey };
}
