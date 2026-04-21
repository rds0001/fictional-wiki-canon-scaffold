export type EntityKind =
  | "overview"
  | "person"
  | "place"
  | "event"
  | "organization"
  | "artifact"
  | "technology"
  | "concept"
  | "other";

export type CanonPredicate =
  | "located_in"
  | "part_of"
  | "member_of"
  | "governed_by"
  | "controls"
  | "founded_in"
  | "born_in"
  | "born_year"
  | "died_year"
  | "parent_of"
  | "child_of"
  | "allied_with"
  | "opposes"
  | "uses_technology"
  | "follows_doctrine"
  | "contains"
  | "connected_to"
  | "first_appeared";

export type LinkRef = {
  slug: string;
  title: string;
  kind: EntityKind;
};

export type CanonFact = {
  subjectSlug: string;
  predicate: CanonPredicate;
  object: string;
  objectSlug?: string;
  qualifier?: string;
};

export type EntityRecord = {
  slug: string;
  title: string;
  kind: EntityKind;
  summary: string;
  canonicalFacts: string[];
  aliases?: string[];
  era?: string;
  location?: string;
};

export type ArticleSection = {
  heading: string;
  paragraphs: string[];
};

export type CanonDraft = {
  facts: CanonFact[];
  outboundLinks: LinkRef[];
  usedContextSlugs: string[];
  openQuestions: string[];
  lead: string;
  sections: ArticleSection[];
};

export type ArticleCandidatePayload = {
  entity: Omit<EntityRecord, "canonicalFacts">;
  canon: CanonDraft;
};

export type WorldRecord = {
  worldTitle: string;
  homeSlug: string;
  premise: string;
  styleGuide: string;
  canonRules: string[];
  tabooRules: string[];
};

export type WorldBootstrapPayload = {
  world: WorldRecord;
  homePage: ArticleCandidatePayload;
  starterEntities: Array<Omit<EntityRecord, "canonicalFacts"> & { facts: CanonFact[] }>;
};

export type StoredArticle = {
  slug: string;
  title: string;
  kind: EntityKind;
  summary: string;
  aliases: string[];
  era?: string;
  location?: string;
  canonicalFacts: string[];
  facts: CanonFact[];
  markdown: string;
  outboundLinks: LinkRef[];
  openQuestions: string[];
  createdAt: string;
  updatedAt: string;
};

export type RelevantCanonSnapshot = {
  world: WorldRecord;
  targetSlug: string;
  targetTitle: string;
  targetEntity?: EntityRecord | null;
  homeArticle?: Pick<StoredArticle, "slug" | "title" | "summary" | "facts"> | null;
  inboundContexts: Array<Pick<StoredArticle, "slug" | "title" | "summary" | "facts">>;
  neighborEntities: EntityRecord[];
  recentArticles: Array<Pick<StoredArticle, "slug" | "title" | "summary" | "facts">>;
};
