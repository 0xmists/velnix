import { describe, it, expect } from "vitest";
import { scoreOpportunity, tokenJaccard } from "./scoring";
import {
  CreatorProfileSchema,
  DEFAULT_PROFILE,
  ReportSchema,
  ResearchRequestSchema,
  TrendsResponseSchema,
  topicHash,
} from "./index";

describe("scoreOpportunity (D-009/D-016e)", () => {
  it("max score when all signals are ideal and effort is zero", () => {
    const r = scoreOpportunity({
      velocity: 1,
      audienceFit: 1,
      sourceDiversity: 1,
      saturation: 0,
      effortPenalty: 0,
    });
    // 0.35+0.25+0.2+0.2 = 1.0 -> 100
    expect(r.score).toBe(100);
  });

  it("min score clamps to 0 when signals are zero and effort is max", () => {
    const r = scoreOpportunity({
      velocity: 0,
      audienceFit: 0,
      sourceDiversity: 0,
      saturation: 1,
      effortPenalty: 1,
    });
    // 0 + 0 + 0 + 0 - 0.15 = -0.15 -> clamp 0
    expect(r.score).toBe(0);
  });

  it("returns full breakdown with weights", () => {
    const r = scoreOpportunity({
      velocity: 0.5,
      audienceFit: 0.5,
      sourceDiversity: 0.5,
      saturation: 0.5,
      effortPenalty: 0.5,
    });
    expect(r.breakdown.weights.velocity).toBeCloseTo(0.35);
    expect(r.breakdown.velocity).toBe(0.5);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThan(100);
  });

  it("is deterministic", () => {
    const a = scoreOpportunity({ velocity: 0.7, audienceFit: 0.2, sourceDiversity: 0.9, saturation: 0.1, effortPenalty: 0.3 });
    const b = scoreOpportunity({ velocity: 0.7, audienceFit: 0.2, sourceDiversity: 0.9, saturation: 0.1, effortPenalty: 0.3 });
    expect(a).toEqual(b);
  });
});

describe("tokenJaccard", () => {
  it("identical strings = 1", () => {
    expect(tokenJaccard("AI agents in crypto", "ai agents in crypto")).toBe(1);
  });
  it("disjoint strings = 0", () => {
    expect(tokenJaccard("bitcoin etf", "quantum physics")).toBe(0);
  });
  it("empty = 0", () => {
    expect(tokenJaccard("", "something")).toBe(0);
  });
});

describe("schemas", () => {
  it("default profile validates", () => {
    expect(CreatorProfileSchema.parse({})).toEqual(DEFAULT_PROFILE);
  });
  it("research request enforces topic length", () => {
    expect(() => ResearchRequestSchema.parse({ topic: "ab" })).toThrow();
    expect(ResearchRequestSchema.parse({ topic: "AI agents" }).depth).toBe("quick");
  });
  it("report claims require at least one source index (D-010)", () => {
    const bad = {
      id: "x", topic: "t", summary: "s",
      claims: [{ text: "claim", sourceIndexes: [] }],
      keyStats: [], angles: [], outline: [], score: 50,
      createdAt: new Date().toISOString(), provider: "demo",
    };
    expect(() => ReportSchema.parse(bad)).toThrow();
  });
  it("trends response shape", () => {
    const now = new Date().toISOString();
    const ok = TrendsResponseSchema.parse({
      trends: [], fetchedAt: now, expiresAt: now, sourceMix: {}, demo: true,
    });
    expect(ok.demo).toBe(true);
  });
  it("topicHash is deterministic and stable", () => {
    expect(topicHash("  AI Agents ")).toBe(topicHash("ai agents"));
    expect(topicHash("a")).not.toBe(topicHash("b"));
  });
});
