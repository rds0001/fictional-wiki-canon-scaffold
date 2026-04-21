import Link from "next/link";

export function Sidebar({
  items,
  homeSlug,
  worldTitle
}: {
  items: Array<{ slug: string; title: string; kind: string; updated_at: string }>;
  homeSlug?: string;
  worldTitle?: string;
}) {
  return (
    <aside className="panel stack gap-md sidebar">
      <div className="stack gap-xs">
        <p className="eyebrow">LLM Wiki</p>
        <h2>{worldTitle || "No world yet"}</h2>
      </div>

      {homeSlug ? (
        <Link className="button ghost" href={`/wiki/${homeSlug}`}>
          Home article
        </Link>
      ) : null}

      <div className="stack gap-sm">
        <p className="label">Stored articles</p>
        <nav className="stack gap-xs">
          {items.length ? (
            items.map((item) => (
              <Link key={item.slug} className="card-link" href={`/wiki/${item.slug}`}>
                <strong>{item.title}</strong>
                <span className="muted small">{item.kind}</span>
              </Link>
            ))
          ) : (
            <p className="muted small">No articles have been stored yet.</p>
          )}
        </nav>
      </div>
    </aside>
  );
}
