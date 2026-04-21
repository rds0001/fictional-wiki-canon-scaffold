import { NewTopicForm } from "@/components/NewTopicForm";
import { Sidebar } from "@/components/Sidebar";
import { renderWikiMarkdown } from "@/lib/markdown";
import { ensureArticle, getWorld, listArticleIndex } from "@/lib/wiki";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function WikiArticlePage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const world = getWorld();

  if (!world) {
    redirect("/");
  }

  const article = await ensureArticle(slug).catch((error) => {
    console.error(error);
    return null;
  });

  if (!article) {
    notFound();
  }

  const items = listArticleIndex();
  const html = renderWikiMarkdown(article.markdown);

  return (
    <main className="shell">
      <div className="layout">
        <Sidebar items={items} homeSlug={world.homeSlug} worldTitle={world.worldTitle} />

        <article className="stack gap-lg">
          <header className="panel stack gap-sm">
            <p className="eyebrow">{article.kind}</p>
            <h1>{article.title}</h1>
            <p className="lede">{article.summary}</p>
            <div className="row gap-sm wrap">
              <Link className="button ghost" href="/">
                Overview
              </Link>
              <Link className="button ghost" href={`/wiki/${world.homeSlug}`}>
                Home article
              </Link>
            </div>
          </header>

          <NewTopicForm />

          <section className="panel stack gap-md">
            <h2>Lore article</h2>
            <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
          </section>

          <section className="panel stack gap-sm">
            <h2>Structured canon facts</h2>
            <table className="fact-table">
              <thead>
                <tr>
                  <th>Predicate</th>
                  <th>Object</th>
                  <th>Qualifier</th>
                </tr>
              </thead>
              <tbody>
                {article.facts.map((fact, index) => (
                  <tr key={`${fact.subjectSlug}-${fact.predicate}-${fact.object}-${index}`}>
                    <td>{fact.predicate}</td>
                    <td>{fact.object}</td>
                    <td>{fact.qualifier || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <div className="grid-2">
            <section className="panel stack gap-sm">
              <h2>Linked lore topics</h2>
              <div className="link-grid">
                {article.outboundLinks.length ? (
                  article.outboundLinks.map((link) => (
                    <Link key={`${article.slug}:${link.slug}`} href={`/wiki/${link.slug}`} className="card-link">
                      <strong>{link.title}</strong>
                      <span className="muted small">{link.kind}</span>
                    </Link>
                  ))
                ) : (
                  <p className="muted">This article does not currently link to other pages.</p>
                )}
              </div>
            </section>

            <section className="panel stack gap-sm">
              <h2>Open questions</h2>
              {article.openQuestions.length ? (
                <ul>
                  {article.openQuestions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No open questions were stored for this article.</p>
              )}
            </section>
          </div>
        </article>
      </div>
    </main>
  );
}
