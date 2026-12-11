import { useEffect, useState } from "react";
import { getTrends, loadProfile, type TrendsResult } from "../lib/api";
import { scoreOpportunity } from "@velnix/shared";

/** Trends — Discover step of the MVP loop. Phase 2: demo data via API or bundled fallback. */
export default function TrendsPage() {
  const profile = loadProfile();
  const [niche, setNiche] = useState<string>(profile.niche);
  const [result, setResult] = useState<TrendsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(n: string, refresh = false) {
    setLoading(true);
    setError(null);
    try {
      setResult(await getTrends(n, refresh));
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(niche);
  }, [niche]);

  return (
    <div>
      <section className="panel">
        <h2>Trending topics</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
          <select value={niche} onChange={(e) => setNiche(e.target.value)} style={{ maxWidth: 160 }}>
            <option value="general">general</option>
            <option value="tech">tech</option>
            <option value="crypto">crypto</option>
          </select>
          <button onClick={() => void load(niche, true)} disabled={loading}>
            {loading ? "refreshing…" : "refresh"}
          </button>
        </div>
        {result?.data.demo && (
          <p>
            <span className="badge">demo data</span>{" "}
            <span className="muted">
              {result.demoFallback
                ? "API unreachable — serving bundled curated demo data (D-008)."
                : "API served curated demo data (Phase 2; live sources land in Phase 3)."}
            </span>
          </p>
        )}
        {error && <p className="error">{error}</p>}
        {result?.data.trends.map((t) => {
          const s = scoreOpportunity({
            velocity: t.velocity,
            audienceFit: 0.5,
            sourceDiversity: Math.min(1, t.signals.length / 5),
            saturation: t.saturation,
            effortPenalty: 0.3,
          });
          return (
            <div className="trend" key={t.id}>
              <h3>{t.title}</h3>
              <div className="meta">
                niche: {t.niche} · sources: {t.signals.map((x) => x.source).join(", ")} · velocity{" "}
                {t.velocity.toFixed(2)}
              </div>
              <div className="scorebar" title={`opportunity signal ${s.score}/100 (not a reach prediction)`}>
                <div style={{ width: `${s.score}%` }} />
              </div>
              <div className="meta">opportunity signal: {s.score}/100 — research signal, not a reach prediction</div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
