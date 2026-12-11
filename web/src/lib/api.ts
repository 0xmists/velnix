/**
 * API client for the SPA. Same-origin /api/* (Pages Functions).
 * Falls back to bundled demo data when the API is unreachable (D-008/D-017),
 * so the demo works even fully offline.
 */
import {
  CreatorProfileSchema,
  DEFAULT_PROFILE,
  HealthResponseSchema,
  ScoreResponseSchema,
  TrendsResponseSchema,
  type CreatorProfile,
  type HealthResponse,
  type ScoreResponse,
  type TrendsResponse,
} from "@velnix/shared";
import demoTrends from "../data/demo-trends";

const PROFILE_KEY = "velnix:profile";

export function loadProfile(): CreatorProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return CreatorProfileSchema.parse(JSON.parse(raw));
  } catch {
    /* fall through to default */
  }
  return DEFAULT_PROFILE;
}

export function saveProfile(p: CreatorProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(CreatorProfileSchema.parse(p)));
}

async function api<T>(path: string, schema: { parse: (x: unknown) => T }, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "content-type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`);
  return schema.parse(await res.json());
}

export async function getHealth(): Promise<HealthResponse> {
  return api("/api/health", HealthResponseSchema);
}

export interface TrendsResult {
  data: TrendsResponse;
  demoFallback: boolean; // true if we served bundled demo instead of API
}

export async function getTrends(niche: string, refresh = false): Promise<TrendsResult> {
  try {
    const data = await api(`/api/trends?niche=${niche}${refresh ? "&refresh=1" : ""}`, TrendsResponseSchema);
    return { data, demoFallback: false };
  } catch {
    // D-008: curated demo fallback, flagged
    const demo = demoTrends as TrendsResponse;
    return { data: { ...demo, demo: true }, demoFallback: true };
  }
}

export async function getScore(topic: string, profile: CreatorProfile): Promise<ScoreResponse> {
  return api("/api/score", ScoreResponseSchema, {
    method: "POST",
    body: JSON.stringify({ topic, profile }),
  });
}
