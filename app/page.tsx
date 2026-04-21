import { BootstrapForm } from "@/components/BootstrapForm";
import { NewTopicForm } from "@/components/NewTopicForm";
import { ResetWorldButton } from "@/components/ResetWorldButton";
import { Sidebar } from "@/components/Sidebar";
import { getWorld, listArticleIndex } from "@/lib/wiki";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const world = getWorld();
  const items = listArticleIndex();

  return (
    <main className="shell">
      <div className="layout">
        <Sidebar items={items} homeSlug={world?.homeSlug} worldTitle={world?.worldTitle} />

        <section className="stack gap-lg">
          <header className="panel stack gap-md">
            <p className="eyebrow">Archived fictional wiki scaffold</p>
            <h1>AI-generated fictional wikis with a structured canon layer</h1>
            <p className="lede">
              A local Next.js + SQLite scaffold for worldbuilders, writers, RPG campaigns, and game-lore prototypes.
              It stores generated lore pages, extracts durable canon facts, loads relevant context, and checks new pages
              before they become part of the fictional world state.
            </p>
            <div className="row gap-sm wrap">
              <span className="kicker">Worldbuilding</span>
              <span className="kicker">SQLite</span>
              <span className="kicker">Next.js</span>
              <span className="kicker">Canon facts</span>
              <span className="kicker">Conflict repair</span>
            </div>
          </header>

          {!world ? (
            <>
              <div className="grid-2">
                <div className="panel stack gap-sm">
                  <h2>1. Enter a world seed</h2>
                  <p className="muted">
                    Describe an original fictional setting: genre, laws, factions, places, conflicts, taboos, and style.
                  </p>
                </div>
                <div className="panel stack gap-sm">
                  <h2>2. Grow a canon-aware wiki</h2>
                  <p className="muted">
                    The app creates a home article, starter entities, structured canon facts, and future links.
                  </p>
                </div>
              </div>
              <BootstrapForm />
            </>
          ) : (
            <>
              <div className="panel stack gap-sm">
                <p className="eyebrow">Active fictional world</p>
                <h2>{world.worldTitle}</h2>
                <p>{world.premise}</p>
                <div className="row gap-sm wrap">
                  <Link className="button" href={`/wiki/${world.homeSlug}`}>
                    Open home article
                  </Link>
                  <ResetWorldButton />
                </div>
              </div>

              <NewTopicForm />

              <div className="grid-2">
                <div className="panel stack gap-sm">
                  <h3>Canon rules</h3>
                  <ul>
                    {world.canonRules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
                <div className="panel stack gap-sm">
                  <h3>Taboo / contradiction rules</h3>
                  <ul>
                    {world.tabooRules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
