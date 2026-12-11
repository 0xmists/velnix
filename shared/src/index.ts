/**
 * Velnix shared schemas — single source of truth for web + functions.
 * Aligned with docs/ARCHITECTURE.md §4 (API structure) and D-001..D-017.
 * NOTE: opportunity score = research-opportunity SIGNAL, not a reach/demand prediction (D-016e).
 */
import { z } from "zod";

// ---------- Creator profile (localStorage in MVP, D-006; sent as JSON body) ----------
export const NicheSchema = z.enum(["tech", "crypto", "general"]);
export type Niche = z.infer<typeof NicheSchema>;

export const CreatorProfileSchema = z.object({
  niche: NicheSchema.default("general"),
  interests: z.array(z.string().min(1).max(60)).max(20).default([]),
  tone: z.string().max(120).default("casual, direct"),
  platforms: z.array(z.string().min(1).max(40)).max(10).default(["x"]),
  avoid: z.array(z.string().min(1).max(60)).max(20).default([]),
});
export type CreatorProfile = z.infer<typeof CreatorProfileSchema>;

export const DEFAULT_PROFILE: CreatorProfile = {
  niche: "general",
  interests: [],
  tone: "casual, direct",
  platforms: ["x"],
  avoid: [],
};

// ---------- Evidence (D-010: every claim must reference evidence URLs) ----------
export const EvidenceSchema = z.object({
  sourceUrl: z.string().url(),
  sourceTitle: z.string().max(300),
  source: z.string().max(60), // e.g. "hn-algolia", "gdelt", "google-search-grounding"
  snippet: z.string().max(500).default(""),
  fetchedAt: z.string().datetime({ offset: true }),
});
export type Evidence = z.infer<typeof EvidenceSchema>;

// ---------- Trend signal / Trend (ARCHITECTURE §4) ----------
export const TrendSignalSchema = z.object({
  source: z.string().max(60),
  metric: z.string().max(60),
  value: z.number(),
  url: z.string().url(),
});
export type TrendSignal = z.infer<typeof TrendSignalSchema>;

export const TrendSchema = z.object({
  id: z.string().max(120),
  title: z.string().min(1).max(200),
  niche: NicheSchema,
  signals: z.array(TrendSignalSchema).max(20),
  velocity: z.number().min(0).max(1), // measured, not predicted (D-016e)
  saturation: z.number().min(0).max(1),
  firstSeen: z.string().datetime({ offset: true }),
  lastSeen: z.string().datetime({ offset: true }),
});
export type Trend = z.infer<typeof TrendSchema>;

export const TrendsResponseSchema = z.object({
  trends: z.array(TrendSchema),
  fetchedAt: z.string().datetime({ offset: true }),
  expiresAt: z.string().datetime({ offset: true }),
  sourceMix: z.record(z.string(), z.number()),
  demo: z.boolean(),
});
export type TrendsResponse = z.infer<typeof TrendsResponseSchema>;

// ---------- Scoring (ARCHITECTURE §5; D-009/D-016e) ----------
export const SCORE_WEIGHTS = {
  velocity: 0.35,
  audienceFit: 0.25,
  sourceDiversity: 0.2,
  inverseSaturation: 0.2,
  effortPenalty: 0.15,
} as const;

export const ScoreBreakdownSchema = z.object({
  velocity: z.number().min(0).max(1),
  audienceFit: z.number().min(0).max(1),
  sourceDiversity: z.number().min(0).max(1),
  saturation: z.number().min(0).max(1),
  effortPenalty: z.number().min(0).max(1),
  weights: z.object({
    velocity: z.number(),
    audienceFit: z.number(),
    sourceDiversity: z.number(),
    inverseSaturation: z.number(),
    effortPenalty: z.number(),
  }),
});
export type ScoreBreakdown = z.infer<typeof ScoreBreakdownSchema>;

export const ScoreResponseSchema = z.object({
  topic: z.string().max(200),
  score: z.number().min(0).max(100),
  breakdown: ScoreBreakdownSchema,
  note: z.string().default(
    "Research-opportunity signal only — not a prediction of reach or audience demand."
  ),
});
export type ScoreResponse = z.infer<typeof ScoreResponseSchema>;

// ---------- Report (ARCHITECTURE §4) ----------
export const ClaimSchema = z.object({
  text: z.string().min(1).max(600),
  sourceIndexes: z.array(z.number().int().min(0)).min(1), // indexes into evidence[]
});
export type Claim = z.infer<typeof ClaimSchema>;

export const ReportSchema = z.object({
  id: z.string().max(120),
  topic: z.string().min(1).max(200),
  summary: z.string().max(2000),
  claims: z.array(ClaimSchema).max(30),
  keyStats: z.array(z.object({ label: z.string().max(80), value: z.string().max(120) })).max(10),
  angles: z.array(z.string().max(300)).max(8),
  outline: z.array(z.string().max(200)).max(12),
  score: z.number().min(0).max(100),
  createdAt: z.string().datetime({ offset: true }),
  provider: z.string().max(60),
});
export type Report = z.infer<typeof ReportSchema>;

export const ResearchRequestSchema = z.object({
  topic: z.string().min(3).max(200),
  profile: CreatorProfileSchema.optional(),
  depth: z.enum(["quick", "deep"]).default("quick"),
});
export type ResearchRequest = z.infer<typeof ResearchRequestSchema>;

export const ResearchResponseSchema = z.object({
  report: ReportSchema,
  evidence: z.array(EvidenceSchema),
  score: ScoreResponseSchema,
  provider: z.string().max(60),
  cached: z.boolean(),
  demo: z.boolean(),
});
export type ResearchResponse = z.infer<typeof ResearchResponseSchema>;

// ---------- Health ----------
export const HealthResponseSchema = z.object({
  ok: z.boolean(),
  service: z.string(),
  version: z.string(),
  providers: z.array(z.string()),
  time: z.string().datetime({ offset: true }),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

// ---------- Helpers ----------
export function topicHash(topic: string): string {
  // FNV-1a 32-bit, hex — deterministic, dependency-free (Workers-safe)
  let h = 0x811c9dc5;
  const s = topic.trim().toLowerCase();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export { scoreOpportunity, tokenJaccard } from "./scoring";
export type { ScoreInput, ScoreResult } from "./scoring";

