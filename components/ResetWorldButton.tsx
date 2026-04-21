"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResetWorldButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    if (!window.confirm("Delete the entire local world and all generated articles?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/reset", { method: "POST" });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(body?.error || "Reset failed.");
      }
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="stack gap-xs">
      <button type="button" className="button danger" onClick={onClick} disabled={loading}>
        {loading ? "Deleting world …" : "Reset world"}
      </button>
      {error ? <p className="error small">{error}</p> : null}
    </div>
  );
}
