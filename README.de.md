# Fictional Wiki Canon Scaffold

Ein bewusst archiviertes, fork-fähiges MIT-Scaffold für **LLM-generierte fiktive Wikis**: persistente Lore-Seiten, strukturierte Kanon-Fakten, relevante Kontext-Snapshots und eine konservative Konflikt-/Reparaturrunde.

## Wozu dient das?

Das Projekt richtet sich nicht primär an klassische Unternehmens-Wissensdatenbanken, sondern an erfundene Welten:

- Worldbuilding für Romane, Serien und Story-Bibles
- Pen-&-Paper-/Tabletop-RPG-Kampagnen
- Game-Lore-Prototyping
- Interactive Fiction und Simulation Settings
- spekulative Designübungen mit Institutionen, Orten, Technologien und Mythen

Der praktische Nutzen: Eine fiktive Wiki kann wachsen, ohne bei jedem neuen Artikel den bestehenden Kanon stillschweigend umzuschreiben.

## Kurzfassung

Die App erzeugt aus einem Welt-Prompt eine fiktive Wiki-Welt. Bereits erzeugte Seiten werden lokal gespeichert und nicht automatisch neu generiert. Neue Seiten werden aus Weltregeln, einem relevanten Kanon-Snapshot und strukturierten Fakten erzeugt. Vor dem Speichern prüft die App einfache, aber wichtige Widersprüche, etwa Ort, Zugehörigkeit, Herkunft, Gründungsdaten oder Lebensdaten.

## Bezug zur LLM-Wiki-Idee

Karpathys LLM-Wiki-Idee beschreibt ein Muster, bei dem ein LLM eine dauerhafte Wiki als Wissensartefakt pflegt. Dieses Scaffold überträgt die Idee auf **fiktionalen Kanon**: Nicht Forschungsnotizen stehen im Vordergrund, sondern konsistente erfundene Enzyklopädien.

Der eigene Akzent ist die Kanon-Schicht:

- strukturierte Canon-Facts statt nur Fließtext
- SQLite-Persistenz
- relevante Kontextauswahl vor jeder Neugenerierung
- Konfliktprüfung vor Persistierung
- konservative Reparaturrunde
- klare Agent-/Codex-Anweisungen in `AGENTS.md`

## Warum veröffentlichen?

Der Wert liegt weniger in einem fertigen Produkt als in einem kompakten Referenzmuster. Für RiskDataScience GmbH ist es kein Kerngeschäft, aber es zeigt glaubwürdig die Verbindung aus LLM-Anwendungen, Persistenz, Validierung und Risikodenken: kreative Generierung plus Kontrollschicht.

## Schnellstart

```bash
npm install
cp .env.example .env.local
# OPENAI_API_KEY in .env.local setzen
npm run dev
```

Dann `http://localhost:3000` öffnen und einen Welt-Prompt eingeben.

## Status

Dieses Repository ist als Archiv gedacht. Es ist kein aktiv gepflegtes Produkt der RiskDataScience GmbH. Interessierte können es forken und weiterentwickeln.

## Lizenz

MIT © 2026 RiskDataScience GmbH.
