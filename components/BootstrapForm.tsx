"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const defaultPrompt = `Create an original, internally consistent fictional universe for a persistent wiki application.

Intended use: worldbuilding for writers, tabletop RPG campaigns, game-lore prototyping, and interactive fiction.

The world has objective mythic physics: names, memory, ritual law, identity fragments, underworld transit, and cosmic balance are measurable phenomena that advanced civilizations can engineer around.

Important constraints:
- no Earth
- no direct copy of historical mythology or existing fictional universes
- no parody
- strong factions, places, technologies, rituals, and conflicts
- a sober wiki-style home article with internal links
- durable canon facts for many later articles
- explicit open questions where the setting should remain mysterious`;

export function BootstrapForm() {
  const router = useRouter();
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });

      const body = (await response.json().catch(() => null)) as { error?: string; homeSlug?: string } | null;
      if (!response.ok || !body?.homeSlug) {
        throw new Error(body?.error || "Initialization failed.");
      }

      router.push(`/wiki/${body.homeSlug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="panel stack gap-md">
      <div className="stack gap-sm">
        <label htmlFor="world-prompt" className="label">
          Fictional world seed prompt
        </label>
        <textarea
          id="world-prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          className="textarea"
          placeholder="Describe the initial fictional world"
        />
      </div>

      <div className="stack gap-xs muted small">
        <p>This field is the root source for the first generated fictional wiki state.</p>
        <p>On first run, the app creates world rules, starter entities, the home article, and structured canon facts.</p>
      </div>

      <button type="submit" className="button" disabled={loading || !prompt.trim()}>
        {loading ? "Generating fictional world …" : "Generate fictional wiki"}
      </button>

      {error ? <p className="error">{error}</p> : null}
    </form>
  );
}
