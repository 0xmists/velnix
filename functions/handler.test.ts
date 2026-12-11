/**
 * Functions handler tests — run under vitest with mocked PagesFunction context.
 * Phase 2 scope: health + trends (demo) + score.
 */
import { describe, it, expect } from "vitest";
import { onRequestGet as healthGet } from "./api/health";
import { onRequestGet as trendsGet } from "./api/trends";
import { onRequestPost as scorePost } from "./api/score";

function ctx(request: Request, env: Record<string, unknown> = {}) {
  return { request, env, params: {}, data: {}, next: async () => new Response("next"), waitUntil: () => {} } as never;
}

describe("GET /api/health", () => {
  it("returns ok with always-available providers", async () => {
    const res = await healthGet(ctx(new Request("https://x.test/api/health"), {}) as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.providers).toContain("workers-ai");
    expect(body.providers).toContain("curated-demo");
  });

  it("lists providers only when keys are present (names only, no secret values)", async () => {
    const res = await healthGet(
      ctx(new Request("https://x.test/api/health"), { GROQ_API_KEY: "gsk_secret_value" }) as never,
    );
    const body = await res.json();
    expect(body.providers).toContain("groq");
    expect(JSON.stringify(body)).not.toContain("gsk_secret_value");
  });
});

describe("GET /api/trends", () => {
  it("returns demo trends flagged demo:true", async () => {
    const res = await trendsGet(ctx(new Request("https://x.test/api/trends?niche=tech")) as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.demo).toBe(true);
    expect(Array.isArray(body.trends)).toBe(true);
    expect(body.trends.length).toBeGreaterThan(0);
    expect(body.expiresAt).toBeTruthy();
  });

  it("rejects invalid niche", async () => {
    const res = await trendsGet(ctx(new Request("https://x.test/api/trends?niche=nope")) as never);
    expect(res.status).toBe(400);
  });
});

describe("POST /api/score", () => {
  it("scores with breakdown and signal disclaimer note", async () => {
    const req = new Request("https://x.test/api/score", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topic: "AI agents for onchain automation", profile: { niche: "tech", interests: ["ai agents", "onchain"] } }),
    });
    const res = await scorePost(ctx(req) as never);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.score).toBeGreaterThanOrEqual(0);
    expect(body.score).toBeLessThanOrEqual(100);
    expect(body.breakdown.weights.velocity).toBeCloseTo(0.35);
    expect(body.note).toMatch(/not a prediction/i);
  });

  it("rejects short topic", async () => {
    const req = new Request("https://x.test/api/score", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topic: "ab" }),
    });
    const res = await scorePost(ctx(req) as never);
    expect(res.status).toBe(400);
  });
});
