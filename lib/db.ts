import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "wiki.db");

let dbInstance: Database.Database | null = null;

export function db() {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(dataDir, { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS world_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      world_title TEXT NOT NULL,
      home_slug TEXT NOT NULL,
      premise TEXT NOT NULL,
      style_guide TEXT NOT NULL,
      canon_rules_json TEXT NOT NULL,
      taboo_rules_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS entities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      summary TEXT NOT NULL,
      aliases_json TEXT NOT NULL,
      era TEXT,
      location TEXT,
      canonical_facts_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_id INTEGER NOT NULL UNIQUE,
      markdown TEXT NOT NULL,
      outbound_links_json TEXT NOT NULL,
      context_slugs_json TEXT NOT NULL,
      open_questions_json TEXT NOT NULL,
      source_prompt TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(entity_id) REFERENCES entities(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_entity_id INTEGER NOT NULL,
      to_slug TEXT NOT NULL,
      to_title TEXT NOT NULL,
      to_kind TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(from_entity_id, to_slug),
      FOREIGN KEY(from_entity_id) REFERENCES entities(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS canon_facts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_slug TEXT NOT NULL,
      predicate TEXT NOT NULL,
      object_text TEXT NOT NULL,
      object_slug TEXT NOT NULL DEFAULT '',
      qualifier TEXT NOT NULL DEFAULT '',
      source_article_slug TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(subject_slug, predicate, object_text, object_slug, qualifier, source_article_slug)
    );

    CREATE TABLE IF NOT EXISTS article_context (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_slug TEXT NOT NULL,
      context_slug TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(article_slug, context_slug)
    );

    CREATE INDEX IF NOT EXISTS idx_links_to_slug ON links(to_slug);
    CREATE INDEX IF NOT EXISTS idx_canon_subject ON canon_facts(subject_slug);
    CREATE INDEX IF NOT EXISTS idx_canon_subject_predicate ON canon_facts(subject_slug, predicate);
    CREATE INDEX IF NOT EXISTS idx_context_article ON article_context(article_slug);
  `);

  dbInstance = sqlite;
  return sqlite;
}

export function resetDatabase() {
  const sqlite = db();
  sqlite.exec(`
    DELETE FROM article_context;
    DELETE FROM links;
    DELETE FROM articles;
    DELETE FROM canon_facts;
    DELETE FROM entities;
    DELETE FROM world_settings;
  `);
}
