import { db, resetDatabase } from "@/lib/db";
import { getModelName, getOpenAIClient } from "@/lib/openai";
import {
  articleCandidateJsonSchema,
  articleCandidateSchema,
  worldBootstrapJsonSchema,
  worldBootstrapSchema
} from "@/lib/schema";
import {
  ARTICLE_GENERATION_INSTRUCTIONS,
  ARTICLE_REPAIR_INSTRUCTIONS,
  WORLD_BOOTSTRAP_INSTRUCTIONS
} from "@/lib/prompts";
import { normalizeSlug, titleFromSlug } from "@/lib/slug";
import type {
  ArticleCandidatePayload,
  CanonFact,
  EntityRecord,
  LinkRef,
  RelevantCanonSnapshot,
  StoredArticle,
  WorldBootstrapPayload,
  WorldRecord
} from "@/types/wiki";

const SINGLE_VALUE_PREDICATES = new Set([
  "located_in",
  "part_of",
  "governed_by",
  "founded_in",
  "born_in",
  "born_year",
  "died_year",
  "first_appeared"
]);

function nowIso() {
  return new Date().toISOString();
}

function parseJson<T>(value: string): T {
  return JSON.parse(value) as T;
}

function uniqueStrings(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

function humanizePredicate(predicate: CanonFact["predicate"]) {
  switch (predicate) {
    case "located_in":
      return "located in";
    case "part_of":
      return "part of";
    case "member_of":
      return "member of";
    case "governed_by":
      return "governed by";
    case "controls":
      return "controls";
    case "founded_in":
      return "founded in";
    case "born_in":
      return "born in";
    case "born_year":
      return "born in year";
    case "died_year":
      return "died in year";
    case "parent_of":
      return "parent of";
    case "child_of":
      return "child of";
    case "allied_with":
      return "allied with";
    case "opposes":
      return "opposes";
    case "uses_technology":
      return "uses technology";
    case "follows_doctrine":
      return "follows doctrine";
    case "contains":
      return "contains";
    case "connected_to":
      return "connected to";
    case "first_appeared":
      return "first appeared in";
    default:
      return predicate;
  }
}

function factToLine(fact: CanonFact) {
  const qualifier = fact.qualifier ? ` (${fact.qualifier})` : "";
  return `${humanizePredicate(fact.predicate)} ${fact.object}${qualifier}`;
}

function sanitizeLink(link: LinkRef): LinkRef {
  const slug = normalizeSlug(link.slug || link.title);
  return {
    slug,
    title: link.title.trim() || titleFromSlug(slug),
    kind: link.kind
  };
}

function sanitizeFact(fact: CanonFact, fallbackSubjectSlug: string): CanonFact {
  const subjectSlug = normalizeSlug(fact.subjectSlug || fallbackSubjectSlug) || fallbackSubjectSlug;
  const objectSlug = fact.objectSlug ? normalizeSlug(fact.objectSlug) : undefined;
  return {
    subjectSlug,
    predicate: fact.predicate,
    object: fact.object.trim(),
    objectSlug: objectSlug || undefined,
    qualifier: fact.qualifier?.trim() || undefined
  };
}

function normalizeMarkdownLinks(markdown: string) {
  return markdown.replace(/\]\(\/wiki\/([^\)]+)\)/g, (_match, rawSlug) => {
    return `](/wiki/${normalizeSlug(String(rawSlug))})`;
  });
}

function renderCandidateMarkdown(candidate: ArticleCandidatePayload) {
  const parts: string[] = [];
  parts.push(candidate.canon.lead.trim());

  for (const section of candidate.canon.sections) {
    parts.push(`## ${section.heading.trim()}`);
    for (const paragraph of section.paragraphs) {
      parts.push(paragraph.trim());
    }
  }

  if (candidate.canon.outboundLinks.length) {
    parts.push("## See also");
    for (const link of candidate.canon.outboundLinks) {
      parts.push(`- [${link.title}](/wiki/${link.slug})`);
    }
  }

  return normalizeMarkdownLinks(parts.join("\n\n"));
}

async function callStructured<T>(args: {
  schemaName: string;
  schema: Record<string, unknown>;
  instructions: string;
  input: string;
}): Promise<T> {
  const client = getOpenAIClient();
  const response = await client.responses.create({
    model: getModelName(),
    instructions: args.instructions,
    input: args.input,
    store: false,
    text: {
      format: {
        type: "json_schema",
        name: args.schemaName,
        strict: true,
        schema: args.schema
      }
    }
  });

  if (!response.output_text) {
    throw new Error("Empty response from the OpenAI Responses API.");
  }

  return JSON.parse(response.output_text) as T;
}

export function getWorld(): WorldRecord | null {
  const row = db()
    .prepare(
      `SELECT world_title, home_slug, premise, style_guide, canon_rules_json, taboo_rules_json
       FROM world_settings WHERE id = 1`
    )
    .get() as
    | {
        world_title: string;
        home_slug: string;
        premise: string;
        style_guide: string;
        canon_rules_json: string;
        taboo_rules_json: string;
      }
    | undefined;

  if (!row) return null;

  return {
    worldTitle: row.world_title,
    homeSlug: row.home_slug,
    premise: row.premise,
    styleGuide: row.style_guide,
    canonRules: parseJson<string[]>(row.canon_rules_json),
    tabooRules: parseJson<string[]>(row.taboo_rules_json)
  };
}

function upsertWorld(world: WorldRecord) {
  const timestamp = nowIso();
  db()
    .prepare(
      `INSERT INTO world_settings
       (id, world_title, home_slug, premise, style_guide, canon_rules_json, taboo_rules_json, created_at, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         world_title = excluded.world_title,
         home_slug = excluded.home_slug,
         premise = excluded.premise,
         style_guide = excluded.style_guide,
         canon_rules_json = excluded.canon_rules_json,
         taboo_rules_json = excluded.taboo_rules_json,
         updated_at = excluded.updated_at`
    )
    .run(
      world.worldTitle,
      world.homeSlug,
      world.premise,
      world.styleGuide,
      JSON.stringify(world.canonRules),
      JSON.stringify(world.tabooRules),
      timestamp,
      timestamp
    );
}

function getEntityShell(slug: string): EntityRecord | null {
  const row = db()
    .prepare(
      `SELECT slug, title, kind, summary, aliases_json, era, location, canonical_facts_json
       FROM entities WHERE slug = ?`
    )
    .get(slug) as
    | {
        slug: string;
        title: string;
        kind: EntityRecord["kind"];
        summary: string;
        aliases_json: string;
        era: string | null;
        location: string | null;
        canonical_facts_json: string;
      }
    | undefined;

  if (!row) return null;

  return {
    slug: row.slug,
    title: row.title,
    kind: row.kind,
    summary: row.summary,
    aliases: parseJson<string[]>(row.aliases_json),
    era: row.era || undefined,
    location: row.location || undefined,
    canonicalFacts: parseJson<string[]>(row.canonical_facts_json)
  };
}

function syncEntityCanonicalPreview(slug: string) {
  const rows = db()
    .prepare(
      `SELECT predicate, object_text, qualifier
       FROM canon_facts
       WHERE subject_slug = ?
       ORDER BY id ASC`
    )
    .all(slug) as Array<{ predicate: CanonFact["predicate"]; object_text: string; qualifier: string }>;

  const preview = rows.slice(0, 8).map((row) => {
    const qualifier = row.qualifier ? ` (${row.qualifier})` : "";
    return `${humanizePredicate(row.predicate)} ${row.object_text}${qualifier}`;
  });

  db().prepare(`UPDATE entities SET canonical_facts_json = ?, updated_at = ? WHERE slug = ?`).run(
    JSON.stringify(preview),
    nowIso(),
    slug
  );
}

function upsertEntity(entity: Omit<EntityRecord, "canonicalFacts"> & { canonicalFacts?: string[] }) {
  const existing = db()
    .prepare(`SELECT id, aliases_json, canonical_facts_json FROM entities WHERE slug = ?`)
    .get(entity.slug) as
    | { id: number; aliases_json: string; canonical_facts_json: string }
    | undefined;

  const timestamp = nowIso();
  const nextAliases = uniqueStrings([...(existing ? parseJson<string[]>(existing.aliases_json) : []), ...(entity.aliases || [])]);
  const previewFacts = entity.canonicalFacts || (existing ? parseJson<string[]>(existing.canonical_facts_json) : []);

  if (existing) {
    db()
      .prepare(
        `UPDATE entities
         SET title = ?, kind = ?, summary = ?, aliases_json = ?, era = ?, location = ?, canonical_facts_json = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        entity.title,
        entity.kind,
        entity.summary,
        JSON.stringify(nextAliases),
        entity.era || null,
        entity.location || null,
        JSON.stringify(previewFacts),
        timestamp,
        existing.id
      );
    return existing.id;
  }

  const result = db()
    .prepare(
      `INSERT INTO entities
       (slug, title, kind, summary, aliases_json, era, location, canonical_facts_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      entity.slug,
      entity.title,
      entity.kind,
      entity.summary,
      JSON.stringify(nextAliases),
      entity.era || null,
      entity.location || null,
      JSON.stringify(previewFacts),
      timestamp,
      timestamp
    );

  return Number(result.lastInsertRowid);
}

function persistFacts(subjectSlug: string, facts: CanonFact[], sourceArticleSlug: string) {
  const insert = db().prepare(
    `INSERT OR IGNORE INTO canon_facts
     (subject_slug, predicate, object_text, object_slug, qualifier, source_article_slug, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  const timestamp = nowIso();
  for (const fact of facts) {
    insert.run(
      subjectSlug,
      fact.predicate,
      fact.object,
      fact.objectSlug || "",
      fact.qualifier || "",
      sourceArticleSlug,
      timestamp
    );
  }

  syncEntityCanonicalPreview(subjectSlug);
}

function listFactsForSubject(subjectSlug: string): CanonFact[] {
  const rows = db()
    .prepare(
      `SELECT subject_slug, predicate, object_text, object_slug, qualifier
       FROM canon_facts
       WHERE subject_slug = ?
       ORDER BY id ASC`
    )
    .all(subjectSlug) as Array<{
      subject_slug: string;
      predicate: CanonFact["predicate"];
      object_text: string;
      object_slug: string;
      qualifier: string;
    }>;

  return rows.map((row) => ({
    subjectSlug: row.subject_slug,
    predicate: row.predicate,
    object: row.object_text,
    objectSlug: row.object_slug || undefined,
    qualifier: row.qualifier || undefined
  }));
}

export function listArticleIndex(limit = 40) {
  return db()
    .prepare(
      `SELECT e.slug, e.title, e.kind, a.updated_at
       FROM articles a
       JOIN entities e ON e.id = a.entity_id
       ORDER BY a.updated_at DESC
       LIMIT ?`
    )
    .all(limit) as Array<{ slug: string; title: string; kind: string; updated_at: string }>;
}

export function getStoredArticle(slug: string): StoredArticle | null {
  const row = db()
    .prepare(
      `SELECT
          e.slug,
          e.title,
          e.kind,
          e.summary,
          e.aliases_json,
          e.era,
          e.location,
          e.canonical_facts_json,
          a.markdown,
          a.outbound_links_json,
          a.open_questions_json,
          a.created_at,
          a.updated_at
        FROM entities e
        JOIN articles a ON a.entity_id = e.id
        WHERE e.slug = ?`
    )
    .get(slug) as
    | {
        slug: string;
        title: string;
        kind: StoredArticle["kind"];
        summary: string;
        aliases_json: string;
        era: string | null;
        location: string | null;
        canonical_facts_json: string;
        markdown: string;
        outbound_links_json: string;
        open_questions_json: string;
        created_at: string;
        updated_at: string;
      }
    | undefined;

  if (!row) return null;

  return {
    slug: row.slug,
    title: row.title,
    kind: row.kind,
    summary: row.summary,
    aliases: parseJson<string[]>(row.aliases_json),
    era: row.era || undefined,
    location: row.location || undefined,
    canonicalFacts: parseJson<string[]>(row.canonical_facts_json),
    facts: listFactsForSubject(row.slug),
    markdown: row.markdown,
    outboundLinks: parseJson<LinkRef[]>(row.outbound_links_json),
    openQuestions: parseJson<string[]>(row.open_questions_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function saveArticle(args: {
  entityId: number;
  entitySlug: string;
  markdown: string;
  outboundLinks: LinkRef[];
  contextSlugs: string[];
  openQuestions: string[];
  sourcePrompt: string;
}) {
  const timestamp = nowIso();
  const existing = db()
    .prepare(`SELECT id FROM articles WHERE entity_id = ?`)
    .get(args.entityId) as { id: number } | undefined;

  if (existing) {
    db()
      .prepare(
        `UPDATE articles
         SET markdown = ?, outbound_links_json = ?, context_slugs_json = ?, open_questions_json = ?, source_prompt = ?, updated_at = ?
         WHERE entity_id = ?`
      )
      .run(
        args.markdown,
        JSON.stringify(args.outboundLinks),
        JSON.stringify(args.contextSlugs),
        JSON.stringify(args.openQuestions),
        args.sourcePrompt,
        timestamp,
        args.entityId
      );
  } else {
    db()
      .prepare(
        `INSERT INTO articles
         (entity_id, markdown, outbound_links_json, context_slugs_json, open_questions_json, source_prompt, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        args.entityId,
        args.markdown,
        JSON.stringify(args.outboundLinks),
        JSON.stringify(args.contextSlugs),
        JSON.stringify(args.openQuestions),
        args.sourcePrompt,
        timestamp,
        timestamp
      );
  }

  db().prepare(`DELETE FROM links WHERE from_entity_id = ?`).run(args.entityId);
  db().prepare(`DELETE FROM article_context WHERE article_slug = ?`).run(args.entitySlug);

  const insertLink = db().prepare(
    `INSERT OR REPLACE INTO links
     (from_entity_id, to_slug, to_title, to_kind, created_at)
     VALUES (?, ?, ?, ?, ?)`
  );
  const insertContext = db().prepare(
    `INSERT OR IGNORE INTO article_context
     (article_slug, context_slug, created_at)
     VALUES (?, ?, ?)`
  );

  for (const link of args.outboundLinks) {
    insertLink.run(args.entityId, link.slug, link.title, link.kind, timestamp);
  }

  for (const contextSlug of args.contextSlugs) {
    if (contextSlug && contextSlug !== args.entitySlug) {
      insertContext.run(args.entitySlug, contextSlug, timestamp);
    }
  }
}

function yearValue(raw: string | undefined) {
  if (!raw) return null;
  const match = raw.match(/-?\d{1,6}/);
  return match ? Number(match[0]) : null;
}

function validateCandidateAgainstCanon(candidate: ArticleCandidatePayload, snapshot: RelevantCanonSnapshot) {
  const conflicts: string[] = [];
  const subjectSlug = candidate.entity.slug;
  const existingFacts = listFactsForSubject(subjectSlug);

  const seenThisPass = new Map<string, string>();
  for (const fact of candidate.canon.facts) {
    if (fact.subjectSlug !== subjectSlug) {
      conflicts.push(`Fact ${fact.predicate} does not belong to target entity ${subjectSlug}.`);
      continue;
    }

    const key = `${fact.subjectSlug}:${fact.predicate}`;
    if (SINGLE_VALUE_PREDICATES.has(fact.predicate)) {
      const prior = seenThisPass.get(key);
      if (prior && prior !== fact.object) {
        conflicts.push(`Ambiguous single-value fact for ${fact.predicate}: ${prior} vs. ${fact.object}.`);
      }
      seenThisPass.set(key, fact.object);
    }
  }

  for (const fact of candidate.canon.facts) {
    const existingForPredicate = existingFacts.filter((row) => row.predicate === fact.predicate);
    if (!SINGLE_VALUE_PREDICATES.has(fact.predicate)) continue;

    for (const current of existingForPredicate) {
      const sameObject =
        current.object === fact.object ||
        (Boolean(current.objectSlug) && Boolean(fact.objectSlug) && current.objectSlug === fact.objectSlug);
      if (!sameObject) {
        conflicts.push(
          `Conflict with existing canon: ${fact.predicate} is already stored as ${current.object} not ${fact.object}.`
        );
      }
    }
  }

  const bornYear = yearValue(
    candidate.canon.facts.find((fact) => fact.predicate === "born_year")?.object ||
      existingFacts.find((fact) => fact.predicate === "born_year")?.object
  );
  const diedYear = yearValue(
    candidate.canon.facts.find((fact) => fact.predicate === "died_year")?.object ||
      existingFacts.find((fact) => fact.predicate === "died_year")?.object
  );

  if (bornYear !== null && diedYear !== null && bornYear > diedYear) {
    conflicts.push(`Timeline conflict: born_year ${bornYear} is after died_year ${diedYear}.`);
  }

  if (snapshot.targetEntity) {
    if (
      snapshot.targetEntity.kind &&
      snapshot.targetEntity.kind !== candidate.entity.kind &&
      snapshot.targetEntity.kind !== "other"
    ) {
      conflicts.push(
        `Entity kind contradicts existing shell record: ${snapshot.targetEntity.kind} vs. ${candidate.entity.kind}.`
      );
    }
  }

  return uniqueStrings(conflicts);
}

function snapshotToPromptInput(snapshot: RelevantCanonSnapshot) {
  return JSON.stringify(snapshot, null, 2);
}

function normalizeCandidate(candidate: ArticleCandidatePayload, fallbackSlug: string) {
  const entitySlug = normalizeSlug(candidate.entity.slug || fallbackSlug) || fallbackSlug;
  const facts = candidate.canon.facts
    .map((fact) => sanitizeFact(fact, entitySlug))
    .filter((fact) => fact.subjectSlug === entitySlug);

  const outboundLinks = candidate.canon.outboundLinks
    .map(sanitizeLink)
    .filter((link) => link.slug && link.slug !== entitySlug);

  const usedContextSlugs = uniqueStrings(candidate.canon.usedContextSlugs.map((slug) => normalizeSlug(slug)));

  return articleCandidateSchema.parse({
    entity: {
      ...candidate.entity,
      slug: entitySlug,
      title: candidate.entity.title.trim() || titleFromSlug(entitySlug),
      summary: candidate.entity.summary.trim(),
      aliases: uniqueStrings(candidate.entity.aliases || []),
      era: candidate.entity.era?.trim() || undefined,
      location: candidate.entity.location?.trim() || undefined
    },
    canon: {
      ...candidate.canon,
      facts,
      outboundLinks,
      usedContextSlugs,
      openQuestions: uniqueStrings(candidate.canon.openQuestions),
      lead: candidate.canon.lead.trim(),
      sections: candidate.canon.sections.map((section) => ({
        heading: section.heading.trim(),
        paragraphs: section.paragraphs.map((paragraph) => normalizeMarkdownLinks(paragraph.trim()))
      }))
    }
  });
}

async function generateArticleCandidate(snapshot: RelevantCanonSnapshot) {
  const payload = await callStructured<ArticleCandidatePayload>({
    schemaName: "article_candidate",
    schema: articleCandidateJsonSchema,
    instructions: ARTICLE_GENERATION_INSTRUCTIONS,
    input: [
      `Target slug: ${snapshot.targetSlug}`,
      `Target title: ${snapshot.targetTitle}`,
      "Canon snapshot:",
      snapshotToPromptInput(snapshot)
    ].join("\n\n")
  });

  return normalizeCandidate(payload, snapshot.targetSlug);
}

async function repairArticleCandidate(args: {
  snapshot: RelevantCanonSnapshot;
  candidate: ArticleCandidatePayload;
  conflicts: string[];
}) {
  const payload = await callStructured<ArticleCandidatePayload>({
    schemaName: "article_candidate_repair",
    schema: articleCandidateJsonSchema,
    instructions: ARTICLE_REPAIR_INSTRUCTIONS,
    input: [
      `Target slug: ${args.snapshot.targetSlug}`,
      "Conflicts:",
      JSON.stringify(args.conflicts, null, 2),
      "Existing snapshot:",
      snapshotToPromptInput(args.snapshot),
      "Candidate to repair:",
      JSON.stringify(args.candidate, null, 2)
    ].join("\n\n")
  });

  return normalizeCandidate(payload, args.snapshot.targetSlug);
}

function persistCandidate(candidate: ArticleCandidatePayload, sourcePrompt: string) {
  const markdown = renderCandidateMarkdown(candidate);
  const facts = candidate.canon.facts;
  const previewFacts = facts.slice(0, 8).map(factToLine);
  const entityId = upsertEntity({
    ...candidate.entity,
    canonicalFacts: previewFacts
  });

  persistFacts(candidate.entity.slug, facts, candidate.entity.slug);

  for (const link of candidate.canon.outboundLinks) {
    if (!getEntityShell(link.slug)) {
      upsertEntity({
        slug: link.slug,
        title: link.title,
        kind: link.kind,
        summary: `${link.title} is a linked page that has not been fully generated yet.`,
        aliases: [],
        canonicalFacts: []
      });
    }
  }

  saveArticle({
    entityId,
    entitySlug: candidate.entity.slug,
    markdown,
    outboundLinks: candidate.canon.outboundLinks,
    contextSlugs: candidate.canon.usedContextSlugs,
    openQuestions: candidate.canon.openQuestions,
    sourcePrompt
  });

  return getStoredArticle(candidate.entity.slug);
}

function getInboundContexts(slug: string): RelevantCanonSnapshot["inboundContexts"] {
  const rows = db()
    .prepare(
      `SELECT DISTINCT e.slug
       FROM links l
       JOIN entities e ON e.id = l.from_entity_id
       WHERE l.to_slug = ?
       LIMIT 10`
    )
    .all(slug) as Array<{ slug: string }>;

  return rows
    .map((row) => getStoredArticle(row.slug))
    .filter((value): value is StoredArticle => Boolean(value))
    .map((article) => ({
      slug: article.slug,
      title: article.title,
      summary: article.summary,
      facts: article.facts.slice(0, 8)
    }));
}

function getRecentArticleContexts(): RelevantCanonSnapshot["recentArticles"] {
  const rows = db()
    .prepare(
      `SELECT e.slug
       FROM articles a
       JOIN entities e ON e.id = a.entity_id
       ORDER BY a.updated_at DESC
       LIMIT 6`
    )
    .all() as Array<{ slug: string }>;

  return rows
    .map((row) => getStoredArticle(row.slug))
    .filter((value): value is StoredArticle => Boolean(value))
    .map((article) => ({
      slug: article.slug,
      title: article.title,
      summary: article.summary,
      facts: article.facts.slice(0, 8)
    }));
}

function getNeighborEntities(slug: string): EntityRecord[] {
  const tokens = uniqueStrings(slug.split("-").filter((token) => token.length >= 3));
  const bySlug: EntityRecord[] = [];

  for (const token of tokens.slice(0, 4)) {
    const rows = db()
      .prepare(
        `SELECT slug FROM entities
         WHERE slug LIKE ? OR title LIKE ?
         LIMIT 4`
      )
      .all(`%${token}%`, `%${token}%`) as Array<{ slug: string }>;

    for (const row of rows) {
      const entity = getEntityShell(row.slug);
      if (entity) bySlug.push(entity);
    }
  }

  const map = new Map<string, EntityRecord>();
  for (const entity of bySlug) {
    if (entity.slug !== slug) map.set(entity.slug, entity);
  }

  return Array.from(map.values()).slice(0, 8);
}

function getRelevantCanonSnapshot(slug: string): RelevantCanonSnapshot {
  const world = getWorld();
  if (!world) {
    throw new Error("No world exists yet. Initialize one from the home page first.");
  }

  const targetSlug = normalizeSlug(slug);
  const targetEntity = getEntityShell(targetSlug);
  const homeArticle = getStoredArticle(world.homeSlug);

  return {
    world,
    targetSlug,
    targetTitle: targetEntity?.title || titleFromSlug(targetSlug),
    targetEntity,
    homeArticle: homeArticle
      ? {
          slug: homeArticle.slug,
          title: homeArticle.title,
          summary: homeArticle.summary,
          facts: homeArticle.facts.slice(0, 12)
        }
      : null,
    inboundContexts: getInboundContexts(targetSlug),
    neighborEntities: getNeighborEntities(targetSlug),
    recentArticles: getRecentArticleContexts()
  };
}

export async function bootstrapWorld(prompt: string) {
  const existing = getWorld();
  if (existing) return existing;

  const payload = await callStructured<WorldBootstrapPayload>({
    schemaName: "world_bootstrap",
    schema: worldBootstrapJsonSchema,
    instructions: WORLD_BOOTSTRAP_INSTRUCTIONS,
    input: prompt
  });

  const parsed = worldBootstrapSchema.parse(payload);
  const homeSlug =
    normalizeSlug(parsed.world.homeSlug) || normalizeSlug(parsed.homePage.entity.slug) || "home";

  upsertWorld({
    ...parsed.world,
    homeSlug
  });

  for (const starter of parsed.starterEntities) {
    const slug = normalizeSlug(starter.slug);
    upsertEntity({
      slug,
      title: starter.title,
      kind: starter.kind,
      summary: starter.summary,
      aliases: starter.aliases,
      era: starter.era,
      location: starter.location,
      canonicalFacts: starter.facts.map((fact) => factToLine(sanitizeFact(fact, slug)))
    });
    persistFacts(slug, starter.facts.map((fact) => sanitizeFact(fact, slug)), homeSlug);
  }

  const homeCandidate = normalizeCandidate({
    ...parsed.homePage,
    entity: {
      ...parsed.homePage.entity,
      slug: homeSlug
    }
  }, homeSlug);
  persistCandidate(homeCandidate, prompt);

  return getWorld();
}

export async function ensureArticle(slugOrTitle: string) {
  const desiredSlug = normalizeSlug(slugOrTitle);
  if (!desiredSlug) {
    throw new Error("Empty or invalid slug.");
  }

  const existing = getStoredArticle(desiredSlug);
  if (existing) return existing;

  const snapshot = getRelevantCanonSnapshot(desiredSlug);
  let candidate = await generateArticleCandidate(snapshot);
  let conflicts = validateCandidateAgainstCanon(candidate, snapshot);

  if (conflicts.length) {
    candidate = await repairArticleCandidate({ snapshot, candidate, conflicts });
    conflicts = validateCandidateAgainstCanon(candidate, snapshot);
  }

  if (conflicts.length) {
    throw new Error(`Canon conflict for ${desiredSlug}: ${conflicts.join(" | ")}`);
  }

  const preserved = snapshot.targetEntity;
  if (preserved) {
    candidate = {
      ...candidate,
      entity: {
        ...candidate.entity,
        title: preserved.title || candidate.entity.title,
        kind: preserved.kind || candidate.entity.kind,
        summary: candidate.entity.summary,
        aliases: uniqueStrings([...(preserved.aliases || []), ...(candidate.entity.aliases || [])]),
        era: preserved.era || candidate.entity.era,
        location: preserved.location || candidate.entity.location
      }
    };
  }

  const stored = persistCandidate(candidate, `ensureArticle:${desiredSlug}`);
  if (!stored) {
    throw new Error(`Article ${desiredSlug} could not be loaded after persistence.`);
  }
  return stored;
}

export async function resetWorld() {
  resetDatabase();
}
