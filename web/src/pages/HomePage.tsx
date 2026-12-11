import { useEffect, useState } from "react";
import { getHealth, loadProfile } from "../lib/api";
import type { HealthResponse } from "@velnix/shared";

/** Home / Discover — Phase 2: health check + entry point to the MVP loop. */
export default function HomePage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch((e) => setError(String(e)));
  }, []);

  return (
    <div>
      <section className="panel">
        <h2>What should I create next, and why?</h2>
        <p className="muted">
          Velnix discovers trending topics, researches them with evidence and source links,
          scores them as research opportunities, and gives you angles + an outline.
        </p>
        <p className="muted">
          MVP loop: <strong>Discover → Research → Evidence → Score → Angles</strong>
        </p>
      </section>

      <section className="panel">
        <h2>API status</h2>
        {error && <p className="error">health check failed: {error}</p>}
        {health ? (
          <p className="muted">
            <span className="badge ok">ok</span> velnix-api v{health.version} · providers:{" "}
            {health.providers.join(", ")}
          </p>
        ) : (
          !error && <p className="muted">checking /api/health…</p>
        )}
      </section>

      <section className="panel">
        <h2>Start</h2>
        <p className="muted">
          Head to <a href="/trends" style={{ color: "var(--accent)" }}>Trends</a> to see what's moving
          (demo data in Phase 2), then set your <a href="/profile" style={{ color: "var(--accent)" }}>Profile</a>.
        </p>
      </section>
    </div>
  );
}
