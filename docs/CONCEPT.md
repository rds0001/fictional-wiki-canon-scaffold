# Concept note

## One-sentence summary

A local web app that lets an LLM grow a **fictional wiki** over time while storing structured canon facts separately from prose and checking new pages for obvious contradictions before persistence.

## Intended audience

This scaffold is meant for:

- worldbuilders
- novelists and screenwriters
- tabletop RPG campaign designers
- game-lore teams
- interactive-fiction authors
- simulation and speculative-design practitioners
- developers exploring persistent LLM wiki patterns

The core use case is not “answer questions about my documents.” It is “help me grow a coherent invented encyclopedia.”

## Origin

The initial prototype was a German-language Codex CLI scaffold for a fictional wiki generation app. It used Next.js, SQLite, the OpenAI SDK, and prompt/schema files that let an agent create a persistent world encyclopedia.

This public version turns the prototype into a small archived reference repository that is easier to fork.

## Core idea

Most generated wiki demos fail in the same way: every new page sounds plausible, but facts drift over time. A place changes allegiance, a person receives contradictory dates, a faction controls incompatible regions, or a cosmological rule is rewritten because the model prefers novelty over continuity.

This scaffold reduces drift by splitting the wiki into two layers:

1. **Article prose** — human-readable wiki text.
2. **Canon facts** — structured subject/predicate/object records persisted in SQLite.

New articles are generated only if they do not exist. Before a new article is saved, the app compares its structured facts with already stored canon facts. If a single-value fact conflicts, the model gets one conservative repair pass. If conflicts remain, the app refuses to persist the article.

## Runtime flow

```text
world seed prompt
  -> bootstrap world settings, taboos, starter entities, home article
  -> save articles and canon facts in SQLite

user opens /wiki/<slug>
  -> if article exists: load it
  -> if article is missing: build relevant canon snapshot
  -> generate structured candidate
  -> normalize slugs and links
  -> validate against stored facts
  -> repair if needed
  -> persist article, facts, links, and context
```

## Why this is adjacent to the LLM Wiki pattern

Karpathy's LLM Wiki pattern treats the wiki as a persistent artifact maintained by the LLM. The important shift is that knowledge compounds in pages instead of disappearing into chat history or being re-derived from raw sources every time.

This scaffold explores the same persistence idea, but for fictional canon:

- The wiki is the durable artifact.
- The LLM maintains it.
- The schema/agent instructions discipline generation.
- Structured facts act as a lightweight deterministic memory.
- Conflict checks act as a small risk-control layer before persistence.

## What is different from a normal LLM Wiki

A normal personal LLM wiki starts from raw sources and compiles them into notes. This scaffold starts from a **world seed** and generates an invented encyclopedia. That makes consistency management more important, because there may be no external ground truth to fall back on.

The scaffold therefore gives special attention to:

- canon rules and taboo rules
- stable entity slugs
- relation predicates
- single-value facts
- relevant context snapshots
- repair prompts
- open questions

## Why not make this a product?

Because the current implementation is intentionally small:

- single-user only
- local database only
- no auth
- no full semantic verification
- no editor or approval workflow
- no production hardening
- no active maintenance commitment

That makes it useful as a public scaffold, but not a core business asset for a consulting company focused on AI and risk management.

## Best next forks

- Obsidian/Markdown export
- static site export
- backlink graph
- timeline/event graph
- conflict audit log
- deterministic graph traversal
- model/provider abstraction
- domain-specific canon predicates
- manual retcon workflow
- multiplayer review and approval workflow
