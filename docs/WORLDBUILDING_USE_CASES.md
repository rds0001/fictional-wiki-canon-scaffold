# Worldbuilding use cases

## What this scaffold is good at

The scaffold is useful when a fictional setting needs to grow through many small entries while keeping a stable canon.

Examples:

| Use case | What the app can help with |
| --- | --- |
| Novel worldbuilding | Generate and preserve encyclopedia entries for factions, cities, dynasties, rituals, technologies, and conflicts. |
| Tabletop RPG campaigns | Maintain a living campaign wiki with NPCs, regions, mysteries, artifacts, gods, factions, and open hooks. |
| Game lore prototypes | Rapidly expand regions, quests, species, items, institutions, and event histories while checking key facts. |
| Interactive fiction | Create a navigable reference layer for a generated setting. |
| Speculative design | Explore fictional futures, institutions, infrastructures, and governance systems. |
| AI research demos | Study persistence, drift, structured memory, and validation in a bounded creative domain. |

## Why fiction is a special case

For ordinary research notes, contradictions can often be resolved by returning to source documents. In fictional worlds, the source of truth is the evolving canon itself. That means the app needs to treat previously stored facts as durable world state.

This scaffold does that by storing canonical relations separately from article prose. The prose can be rich and literary; the facts remain simple and checkable.

## Good seed prompt ingredients

A strong seed prompt usually names:

- genre and tone
- physical or magical laws
- political structure
- central tensions
- forbidden contradictions
- intended article style
- what should remain mysterious

Example skeleton:

```text
Create an original fictional world for a persistent wiki.

Genre/tone:
Core laws:
Major factions:
Important places:
Technologies/magic/systems:
Central conflicts:
Things that must never be contradicted:
Things that should remain open:
Article style:
```

## What the scaffold should not be used for without major changes

- production knowledge management
- legal, medical, financial, or risk advice
- compliance evidence storage
- multi-user editorial workflows
- copyrighted universe cloning
- publishing generated content without human review
