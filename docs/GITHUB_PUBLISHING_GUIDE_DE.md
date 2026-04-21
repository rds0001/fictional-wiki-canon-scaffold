# GitHub-Veröffentlichung: Schritt-für-Schritt

Diese Anleitung ist für eine einmalige Veröffentlichung als öffentliches, anschließend archiviertes MIT-Repository gedacht.

## 1. Repository vorbereiten

ZIP entpacken und in den Projektordner wechseln:

```bash
cd fictional-wiki-canon-scaffold
```

Optional lokal prüfen:

```bash
npm install
npm run check-secrets
npm run typecheck
```

Falls du keine Dependencies installieren willst, prüfe zumindest manuell, dass keine sensiblen Dateien vorhanden sind:

- keine `.env.local`
- keine `openaikey.txt`
- keine `data/wiki.db`
- keine privaten Prompts, Kundendaten oder API-Keys

## 2. Neues GitHub-Repository erstellen

Auf GitHub:

1. **New repository** anklicken.
2. Name: `fictional-wiki-canon-scaffold`
3. Sichtbarkeit: **Public**
4. Keine README, keine License, kein `.gitignore` automatisch hinzufügen.
5. Repository erstellen.

## 3. Lokal initialisieren und pushen

```bash
git init
git add .
git commit -m "Initial archived MIT release"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USER>/fictional-wiki-canon-scaffold.git
git push -u origin main
```

## 4. Repository-Metadaten setzen

Empfohlene Kurzbeschreibung:

```text
Archived MIT scaffold for AI-generated fictional wikis with structured canon facts and conflict repair.
```

Empfohlene Topics:

```text
llm-wiki
worldbuilding
fictional-wiki
ai-agents
canon
lore
nextjs
sqlite
openai
codex
```

Website-Feld leer lassen oder auf deine Beratungsseite setzen, wenn du den Reputationseffekt bewusst mitnehmen möchtest.

## 5. Social Preview setzen

GitHub nutzt oft automatisch Bilder aus dem README. Optional kannst du unter Repository Settings ein Social Preview hochladen:

```text
assets/social-card.png
```

## 6. Release anlegen

Optional, aber sauber:

1. **Releases** → **Draft a new release**
2. Tag: `v0.1.0-archive`
3. Titel: `Initial archived MIT release`
4. Kurztext:

```text
Initial archived release of a fork-ready scaffold for AI-generated fictional wikis with structured canon facts, SQLite persistence, context snapshots, and conflict repair.
```

## 7. Repository archivieren

Nach dem Push und optionalen Release:

1. **Settings** öffnen.
2. Ganz nach unten zu **Danger Zone**.
3. **Archive this repository** auswählen.
4. Bestätigen.

Dadurch ist klar: Das Projekt ist verfügbar, aber nicht als aktiv gepflegtes Produkt zu verstehen.

## 8. Bekanntgabe posten

Nutze den Text in:

```text
docs/TWITTER_ANNOUNCEMENT.md
```

und das Bild:

```text
assets/social-card.png
```
