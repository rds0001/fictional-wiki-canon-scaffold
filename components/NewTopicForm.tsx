"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

function clientSlugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function NewTopicForm() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const slug = clientSlugify(value);
    if (!slug) return;
    router.push(`/wiki/${encodeURIComponent(slug)}`);
    setValue("");
  }

  return (
    <form onSubmit={onSubmit} className="panel stack gap-sm">
      <label htmlFor="new-topic" className="label">
        Open or generate a lore topic
      </label>
      <div className="row gap-sm wrap">
        <input
          id="new-topic"
          className="input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="e.g. The Glass Meridian"
        />
        <button type="submit" className="button secondary">
          Open
        </button>
      </div>
      <p className="muted small">
        If the page does not exist yet, the app generates it from world rules, structured facts, and relevant context.
      </p>
    </form>
  );
}
