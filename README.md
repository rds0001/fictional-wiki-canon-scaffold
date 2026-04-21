# Fictional Wiki Canon Scaffold

> A fork-ready MIT scaffold for **AI-generated fictional wikis**: persistent lore pages, structured canon facts, relevant context snapshots, and a conservative conflict-repair loop for worldbuilders, writers, game designers, tabletop RPG campaigns, and interactive fiction projects.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Status: archived](https://img.shields.io/badge/status-archived-lightgrey.svg)](ARCHIVED.md)
[![Built with Next.js](https://img.shields.io/badge/Next.js-App%20Router-black.svg)](https://nextjs.org/)

![Social preview](assets/social-card.png)

## Archive notice

This repository is intentionally published as an **archived reference scaffold**. It is not a maintained RiskDataScience GmbH product and no roadmap is promised. The goal is to make the concept easy to inspect, fork, and reuse under the MIT License.

## What this is for

This scaffold is for people who want to grow an invented universe as a wiki without losing internal consistency.

Typical use cases:

- **Novel and series worldbuilding** — factions, places, artifacts, doctrines, timelines, characters.
- **Tabletop RPG campaign bibles** — cities, NPCs, mysteries, organizations, history.
- **Game lore prototyping** — regions, quests, technologies, species, political systems.
- **Interactive fiction / simulation settings** — evolving encyclopedias for generated worlds.
- **Speculative design exercises** — fictional institutions, futures, rituals, infrastructures.

It is deliberately **not** positioned as a business knowledge base, compliance system, or production RAG replacement. It is a small local app that demonstrates one thing: fictional wiki generation becomes more useful when generated prose is backed by a structured canon layer.

## Why this exists

Andrej Karpathy's 2026 **LLM Wiki** idea popularized a simple pattern: an LLM can maintain a persistent wiki artifact instead of repeatedly rediscovering knowledge from raw sources or chat history. See the original gist: <https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f>.

This repository explores a related but narrower question:

> What would an LLM Wiki look like if the domain is not research notes, but a growing fictional universe whose canon must remain coherent?

The answer in this scaffold is: combine wiki pages with structured canon facts, context selection, and pre-persistence conflict checks.

## Core idea

Most generated fiction/wiki demos fail by drifting. A city changes country, a founder gets two birth years, a faction controls mutually exclusive territories, or a mythic law is quietly rewritten three pages later.

This scaffold reduces that drift by splitting generated output into two layers:

1. **Article prose** — readable wiki-style text.
2. **Canon facts** — structured subject/predicate/object records persisted in SQLite.

When a missing page is opened, the app builds a relevant canon snapshot, generates a structured candidate, validates selected facts against stored canon, and performs one conservative repair pass if contradictions are found. Only then is the article persisted.

## What the scaffold does

- Generates an initial fictional wiki world from one seed prompt.
- Persists generated pages locally in SQLite.
- Reuses existing pages instead of silently regenerating them.
- Stores structured canon facts separately from article prose.
- Builds a relevant canon snapshot before generating a missing page.
- Checks single-value facts such as location, founding date, origin, governance, and life dates.
- Runs a conservative repair pass if a candidate article conflicts with existing canon.
- Shows article prose, canon facts, outbound links, and open questions in a local web UI.

## How it relates to the LLM Wiki pattern

| LLM Wiki pattern | This scaffold |
| --- | --- |
| Raw sources | One world seed prompt plus accumulated canon facts |
| Wiki layer | Persisted generated articles in SQLite |
| Schema / agent instruction file | `AGENTS.md`, `lib/prompts.ts`, and JSON schemas |
| Agent operations | Bootstrap world, generate missing page, validate canon, repair conflict |
| Primary domain | Fictional worlds rather than personal research notes |

The deliberate twist is the **canon layer**. Generated prose is useful, but selected structured facts are treated as durable world state that future pages must respect.

## Architecture

```text
app/                    Next.js routes and UI
components/             UI forms, sidebar, reset button
lib/db.ts               SQLite schema and database lifecycle
lib/wiki.ts             Bootstrap, generation, validation, persistence
lib/schema.ts           Zod schemas and strict JSON schemas
lib/prompts.ts          Agent instructions for world/page/repair generation
types/wiki.ts           Shared TypeScript types
docs/                   Concept notes, use cases, publishing guide
assets/social-card.png  Social launch image
```

The central loop is:

```text
open /wiki/<slug>
  -> load stored article if it exists
  -> otherwise build a canon snapshot
  -> ask the model for a structured candidate
  -> normalize slugs, links, and facts
  -> validate candidate against existing canon
  -> repair once if needed
  -> persist article, links, facts, context
```

## Quick start

```bash
npm install
cp .env.example .env.local
# edit .env.local and set OPENAI_API_KEY
npm run dev
```

Open `http://localhost:3000` and enter a world seed prompt. The default prompt is intentionally fictional and worldbuilding-oriented; replace it with your own setting premise.

## Environment variables

```bash
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-5.4-mini
```

`OPENAI_MODEL` is optional. For local experimentation only, the app can also read `openaikey.txt` from the project root. Do **not** commit that file.

## Useful scripts

```bash
npm run dev           # start the local development server
npm run build         # build the Next.js app
npm run start         # serve the production build
npm run typecheck     # TypeScript check without emitting files
npm run reset-db      # delete the local SQLite database
npm run check-secrets # basic guard against accidentally committed keys
```

## What is intentionally missing

- No authentication or team permissions.
- No production deployment hardening.
- No full semantic truth engine.
- No vector database.
- No built-in versioning / retcon workflow.
- No editorial approval UI.
- No promise of maintenance by the original author.

Good fork directions:

1. Add backlinks and full-text search.
2. Add a timeline table and event validation.
3. Store conflict reports as an audit log.
4. Generate infoboxes from canon facts.
5. Export the generated wiki as static markdown, HTML, or Obsidian vault.
6. Add a deterministic graph layer for large worlds.
7. Add manual canon editing, retcons, and editorial review.
8. Add model/provider abstraction for local or hosted models.

## Repository status

This repo is intended to be marked **archived** on GitHub after publication. Forks are welcome. Pull requests may not be reviewed.

## License

MIT © 2026 RiskDataScience GmbH. See [LICENSE](LICENSE).

## Disclaimer

This is an experimental scaffold. Generated content may contain errors, bias, contradictions, or unsafe assumptions. Review generated output before using it as ground truth or publishing it further.
