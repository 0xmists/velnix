/**
 * GET /api/health — liveness + which AI providers have keys configured (names only, never values).
 * Phase 2 scope: static provider list derived from env presence (D-005 chain).
 */
import { HealthResponseSchema, type HealthResponse } from "@velnix/shared";
import { jsonResponse } from "../lib/http";

interface Env {
  GROQ_API_KEY?: string;
  GEMINI_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  NVIDIA_API_KEY?: string;
  COINGECKO_API_KEY?: string;
}

export const onRequestGet: PagesFunction<Env> = ({ env }) => {
  const providers: string[] = [];
  if (env.GROQ_API_KEY) providers.push("groq");
  if (env.GEMINI_API_KEY) providers.push("gemini");
  // Workers AI needs no key (same account); always available within neuron budget
  providers.push("workers-ai");
  if (env.OPENROUTER_API_KEY) providers.push("openrouter");
  if (env.NVIDIA_API_KEY) providers.push("nvidia-nim");
  providers.push("curated-demo"); // always available (D-008)

  const body: HealthResponse = {
    ok: true,
    service: "velnix-api",
    version: "0.1.0",
    providers,
    time: new Date().toISOString(),
  };
  const parsed = HealthResponseSchema.parse(body);
  return jsonResponse(parsed);
};
