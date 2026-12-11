/**
 * POST /api/score { topic, profile? }
 * Phase 2 scope: deterministic scoring with neutral trend inputs (velocity etc. = 0.5)
 * so the formula + breakdown are exercised end-to-end. Phase 3+ feeds real signals.
 * Score = research-opportunity signal only (D-016e).
 */
import { ResearchRequestSchema, ScoreResponseSchema, tokenJaccard } from "@velnix/shared";
import { scoreOpportunity } from "@velnix/shared";
import { jsonResponse, errorResponse } from "../lib/http";

interface Env {}

export const onRequestPost: PagesFunction<Env> = async ({ request }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "invalid JSON body");
  }
  const parsed = ResearchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(400, "invalid request: " + parsed.error.issues.map((i) => i.message).join("; "));
  }
  const { topic, profile } = parsed.data;

  const audienceFit = profile
    ? tokenJaccard(topic, [profile.niche, ...profile.interests].join(" "))
    : 0.5;

  const result = scoreOpportunity({
    velocity: 0.5, // Phase 2 neutral; Phase 3 computes from D1 snapshots
    audienceFit,
    sourceDiversity: 0.5,
    saturation: 0.5,
    effortPenalty: 0.3,
  });

  const body2 = ScoreResponseSchema.parse({ topic, score: result.score, breakdown: result.breakdown });
  return jsonResponse(body2);
};
