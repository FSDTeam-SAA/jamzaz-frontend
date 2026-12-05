import type { SiteContentMap } from "@/types/content.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/**
 * Reads admin-edited page text on the server (rebuilt at most once a minute).
 * Returns null when the API cannot be reached: the page then shows its built-in text.
 */
export async function getSiteContent<K extends keyof SiteContentMap>(key: K): Promise<SiteContentMap[K] | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/content/${key}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const body = (await res.json()) as { data?: { data?: SiteContentMap[K] } };
    return body.data?.data ?? null;
  } catch {
    return null;
  }
}
