/**
 * GET /api/trends?niche=tech|crypto|general&refresh=1
 *
 * Phase 2 scope: serves the curated demo snapshot (demo:true) so the full
 * Discover step works end-to-end before Phase 3 wires live keyless sources.
 * Phase 3 will add: D1/KV cache (TTL 60 min, D-017), on-demand collection,
 * per-IP refresh budget, per-source down-flags.
 */
import { NicheSchema, TrendsResponseSchema } from "@velnix/shared";
import { jsonResponse, errorResponse } from "../lib/http";
import { DEMO_TRENDS } from "../lib/demo";

interface Env {}

export const onRequestGet: PagesFunction<Env> = ({ request }) => {
  const url = new URL(request.url);
  const niche = url.searchParams.get("niche") ?? "general";
  const parsedNiche = NicheSchema.safeParse(niche);
  if (!parsedNiche.success) {
    return errorResponse(400, `invalid niche: must be one of tech|crypto|general`);
  }

  const all = DEMO_TRENDS.trends.filter((t) => t.niche === parsedNiche.data || parsedNiche.data === "general");
  const body = TrendsResponseSchema.parse({
    trends: all.length > 0 ? all : DEMO_TRENDS.trends,
    fetchedAt: DEMO_TRENDS.fetchedAt,
    expiresAt: DEMO_TRENDS.expiresAt,
    sourceMix: DEMO_TRENDS.sourceMix,
    demo: true, // Phase 2: always demo until Phase 3 collectors land
  });
  return jsonResponse(body, 200, { "cache-control": "public, max-age=60" });
};
