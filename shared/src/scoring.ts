/**
 * Deterministic opportunity scoring — ARCHITECTURE §5, D-009, D-016e.
 * Pure function, unit-tested. A score is a research-opportunity SIGNAL,
 * not a prediction of reach or audience demand.
 */
import { SCORE_WEIGHTS, type ScoreBreakdown } from "./index";

export interface ScoreInput {
  /** log-scaled 24h-vs-7d mention ratio, already clamped to [0,1] */
  velocity: number;
  /** token-overlap (Jaccard) fit vs profile, [0,1] */
  audienceFit: number;
  /** distinct source operators / 5, capped at 1 */
  sourceDiversity: number;
  /** 0..1, higher = more similar topics already in list */
  saturation: number;
  /** 0..1 research-effort proxy */
  effortPenalty: number;
}

export interface ScoreResult {
  score: number; // 0..100
  breakdown: ScoreBreakdown;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function scoreOpportunity(input: ScoreInput): ScoreResult {
  const velocity = clamp01(input.velocity);
  const audienceFit = clamp01(input.audienceFit);
  const sourceDiversity = clamp01(input.sourceDiversity);
  const saturation = clamp01(input.saturation);
  const effortPenalty = clamp01(input.effortPenalty);

  const raw =
    SCORE_WEIGHTS.velocity * velocity +
    SCORE_WEIGHTS.audienceFit * audienceFit +
    SCORE_WEIGHTS.sourceDiversity * sourceDiversity +
    SCORE_WEIGHTS.inverseSaturation * (1 - saturation) -
    SCORE_WEIGHTS.effortPenalty * effortPenalty;

  const score = Math.round(Math.min(1, Math.max(0, raw)) * 10000) / 100; // 0..100, 2dp

  return {
    score,
    breakdown: {
      velocity,
      audienceFit,
      sourceDiversity,
      saturation,
      effortPenalty,
      weights: { ...SCORE_WEIGHTS },
    },
  };
}

/** Simple stemmed-token Jaccard similarity for audienceFit (no embeddings). */
export function tokenJaccard(a: string, b: string): number {
  const stem = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .map((w) => w.slice(0, 8));
  const A = new Set(stem(a));
  const B = new Set(stem(b));
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}
