# AGENTS.md

## Project goal

This app is a reference scaffold for a **persistent LLM-generated fictional wiki with a canon layer**. It is designed for worldbuilders, writers, game designers, tabletop RPG campaign keepers, and interactive fiction projects.

The app generates missing wiki pages on demand, stores them locally, extracts structured canon facts, and checks those facts before persisting new content.

The project is intentionally archived. Treat changes as fork work, not as upstream maintenance.

## Domain framing

This is not a general enterprise knowledge base. The primary domain is invented lore:

- fictional places, factions, artifacts, technologies, rituals, species, events, and characters
- internally consistent world rules
- stable canon across many generated pages
- explicit open questions instead of unsupported invention

## Hard rules for agent changes

1. Never silently regenerate existing articles during rendering.
2. Treat structured canon facts as more durable than article prose.
3. Validate new article candidates before saving them.
4. Internal links must use `/wiki/<slug>`.
5. Slugs must be stable and URL-safe.
6. World rules and taboo rules override creative expansion.
7. Conflicts must be repaired or surfaced, not hidden.
8. Prefer open questions over brittle invented facts.
9. Do not copy existing fictional universes, living authors' settings, copyrighted game worlds, or real mythologies as direct substitutes.
10. Do not commit API keys, local databases, or generated `.env*` files.

## Good extension tasks

- Add backlinks and search.
- Add full-text search over articles and facts.
- Add timeline/event validation.
- Store conflict reports as an audit log.
- Generate infoboxes from canon facts.
- Export the wiki as static markdown/HTML or an Obsidian vault.
- Add graph traversal for deterministic context selection.
- Add a Retcon workflow with explicit version history.
- Add manual canon editing and editorial approval.
- Add provider abstraction for local/open-source models.

## Main entry points

- `lib/wiki.ts` — generation, snapshot, validation, repair, persistence
- `lib/schema.ts` — Zod schemas and strict JSON schemas
- `lib/prompts.ts` — prompt strategy
- `lib/db.ts` — SQLite schema
- `app/wiki/[slug]/page.tsx` — article page
- `app/page.tsx` — bootstrap and overview page

## Style preferences

- Keep changes small and auditable.
- Prefer deterministic data models over prompt magic.
- Keep canon validation visible and debuggable.
- Prefer boring SQLite tables before introducing infrastructure.
- Keep the README honest about limitations.
