import { z } from "zod";

export const entityKindValues = [
  "overview",
  "person",
  "place",
  "event",
  "organization",
  "artifact",
  "technology",
  "concept",
  "other"
] as const;

export const predicateValues = [
  "located_in",
  "part_of",
  "member_of",
  "governed_by",
  "controls",
  "founded_in",
  "born_in",
  "born_year",
  "died_year",
  "parent_of",
  "child_of",
  "allied_with",
  "opposes",
  "uses_technology",
  "follows_doctrine",
  "contains",
  "connected_to",
  "first_appeared"
] as const;

const optionalString = z.preprocess((value) => (value === null ? undefined : value), z.string().optional());

export const canonicalFactSchema = z.object({
  subjectSlug: z.string().min(1),
  predicate: z.enum(predicateValues),
  object: z.string().min(1),
  objectSlug: optionalString,
  qualifier: optionalString
});

export const entitySeedSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  kind: z.enum(entityKindValues),
  summary: z.string().min(1),
  aliases: z.array(z.string()).max(10).optional().default([]),
  era: optionalString,
  location: optionalString
});

export const articleSectionSchema = z.object({
  heading: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1).max(4)
});

export const linkRefSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  kind: z.enum(entityKindValues)
});

export const articleCandidateSchema = z.object({
  entity: entitySeedSchema,
  canon: z.object({
    facts: z.array(canonicalFactSchema).min(3).max(24),
    outboundLinks: z.array(linkRefSchema).max(16),
    usedContextSlugs: z.array(z.string()).max(20),
    openQuestions: z.array(z.string()).max(8),
    lead: z.string().min(1),
    sections: z.array(articleSectionSchema).min(2).max(6)
  })
});

export const worldBootstrapSchema = z.object({
  world: z.object({
    worldTitle: z.string().min(1),
    homeSlug: z.string().min(1),
    premise: z.string().min(1),
    styleGuide: z.string().min(1),
    canonRules: z.array(z.string()).min(6).max(16),
    tabooRules: z.array(z.string()).min(4).max(12)
  }),
  homePage: articleCandidateSchema,
  starterEntities: z
    .array(entitySeedSchema.extend({ facts: z.array(canonicalFactSchema).min(2).max(12) }))
    .min(4)
    .max(10)
});

const nullableString = { type: ["string", "null"] } as const;

const entitySeedJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["slug", "title", "kind", "summary", "aliases", "era", "location"],
  properties: {
    slug: { type: "string" },
    title: { type: "string" },
    kind: { type: "string", enum: [...entityKindValues] },
    summary: { type: "string" },
    aliases: { type: "array", items: { type: "string" }, maxItems: 10 },
    era: nullableString,
    location: nullableString
  }
} as const;

const canonicalFactJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["subjectSlug", "predicate", "object", "objectSlug", "qualifier"],
  properties: {
    subjectSlug: { type: "string" },
    predicate: { type: "string", enum: [...predicateValues] },
    object: { type: "string" },
    objectSlug: nullableString,
    qualifier: nullableString
  }
} as const;

const linkRefJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["slug", "title", "kind"],
  properties: {
    slug: { type: "string" },
    title: { type: "string" },
    kind: { type: "string", enum: [...entityKindValues] }
  }
} as const;

const articleSectionJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["heading", "paragraphs"],
  properties: {
    heading: { type: "string" },
    paragraphs: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: { type: "string" }
    }
  }
} as const;

export const articleCandidateJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["entity", "canon"],
  properties: {
    entity: entitySeedJsonSchema,
    canon: {
      type: "object",
      additionalProperties: false,
      required: ["facts", "outboundLinks", "usedContextSlugs", "openQuestions", "lead", "sections"],
      properties: {
        facts: {
          type: "array",
          minItems: 3,
          maxItems: 24,
          items: canonicalFactJsonSchema
        },
        outboundLinks: {
          type: "array",
          maxItems: 16,
          items: linkRefJsonSchema
        },
        usedContextSlugs: {
          type: "array",
          maxItems: 20,
          items: { type: "string" }
        },
        openQuestions: {
          type: "array",
          maxItems: 8,
          items: { type: "string" }
        },
        lead: { type: "string" },
        sections: {
          type: "array",
          minItems: 2,
          maxItems: 6,
          items: articleSectionJsonSchema
        }
      }
    }
  }
} as const;

export const worldBootstrapJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["world", "homePage", "starterEntities"],
  properties: {
    world: {
      type: "object",
      additionalProperties: false,
      required: ["worldTitle", "homeSlug", "premise", "styleGuide", "canonRules", "tabooRules"],
      properties: {
        worldTitle: { type: "string" },
        homeSlug: { type: "string" },
        premise: { type: "string" },
        styleGuide: { type: "string" },
        canonRules: {
          type: "array",
          minItems: 6,
          maxItems: 16,
          items: { type: "string" }
        },
        tabooRules: {
          type: "array",
          minItems: 4,
          maxItems: 12,
          items: { type: "string" }
        }
      }
    },
    homePage: articleCandidateJsonSchema,
    starterEntities: {
      type: "array",
      minItems: 4,
      maxItems: 10,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["slug", "title", "kind", "summary", "aliases", "era", "location", "facts"],
        properties: {
          ...entitySeedJsonSchema.properties,
          facts: {
            type: "array",
            minItems: 2,
            maxItems: 12,
            items: canonicalFactJsonSchema
          }
        }
      }
    }
  }
} as const;
