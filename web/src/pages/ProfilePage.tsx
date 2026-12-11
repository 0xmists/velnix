import { useState } from "react";
import { CreatorProfileSchema, type CreatorProfile } from "@velnix/shared";
import { loadProfile, saveProfile } from "../lib/api";

/** Profile — creator personalization, stored in localStorage only (D-006, no auth). */
export default function ProfilePage() {
  const [profile, setProfile] = useState<CreatorProfile>(loadProfile());
  const [saved, setSaved] = useState(false);

  function update(patch: Partial<CreatorProfile>) {
    setSaved(false);
    setProfile((p) => ({ ...p, ...patch }));
  }

  function save() {
    const parsed = CreatorProfileSchema.parse(profile);
    saveProfile(parsed);
    setProfile(parsed);
    setSaved(true);
  }

  return (
    <div>
      <section className="panel">
        <h2>Creator profile</h2>
        <p className="muted">Stored only in this browser's localStorage (no account, no server identity — D-006).</p>

        <label className="muted">Niche</label>
        <select value={profile.niche} onChange={(e) => update({ niche: e.target.value as CreatorProfile["niche"] })}>
          <option value="general">general</option>
          <option value="tech">tech</option>
          <option value="crypto">crypto</option>
        </select>

        <label className="muted" style={{ marginTop: 10, display: "block" }}>Interests (comma separated)</label>
        <input
          value={profile.interests.join(", ")}
          onChange={(e) => update({ interests: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
          placeholder="ai agents, defi, devtools"
        />

        <label className="muted" style={{ marginTop: 10, display: "block" }}>Tone</label>
        <input value={profile.tone} onChange={(e) => update({ tone: e.target.value })} />

        <label className="muted" style={{ marginTop: 10, display: "block" }}>Platforms (comma separated)</label>
        <input
          value={profile.platforms.join(", ")}
          onChange={(e) => update({ platforms: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
        />

        <label className="muted" style={{ marginTop: 10, display: "block" }}>Avoid (comma separated)</label>
        <input
          value={profile.avoid.join(", ")}
          onChange={(e) => update({ avoid: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
        />

        <div style={{ marginTop: 14 }}>
          <button onClick={save}>Save profile</button>{" "}
          {saved && <span className="badge ok">saved locally</span>}
        </div>
      </section>
    </div>
  );
}
