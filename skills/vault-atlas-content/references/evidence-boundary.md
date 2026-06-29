# Evidence Boundary

The evidence boundary is the line between what the source material supports and what the AI page infers. Every LLM Wiki page should make this boundary auditable.

## Source Paths

Use `source_paths` for every source that materially shaped the page. Paths should be vault-relative when they point into an Obsidian vault. URLs are acceptable for external web sources.

Good examples:

```yaml
source_paths:
  - Raw Notes/meeting-notes-2026-06-29.md
  - References/example-paper-note.md
  - https://example.org/source
```

Avoid vague entries such as:

```yaml
source_paths:
  - many notes
  - web
  - old folder
```

## Evidence Labels

Use direct language in the page body:

- `source claim`: a claim made by a source;
- `inference`: a conclusion drawn across sources;
- `working assumption`: useful but not yet fully verified;
- `gap`: something missing from the source set;
- `trap`: a likely mistake or misleading simplification.

## Status Values

Suggested `status` values:

- `draft`: readable but not checked carefully;
- `active`: currently useful;
- `review`: needs source or structure review;
- `stable`: mature enough to rely on;
- `needs_sources`: prose exists but evidence is too weak;
- `deprecated`: kept for traceability but no longer recommended.

## Logs

When substantial AI rewriting happens, keep a short log entry in the wiki or project notes if the vault uses one. The log should state:

- what sources were read;
- what page was created or changed;
- what judgment or placement changed;
- what remains unresolved.

## What Not To Do

- Do not present a synthesis as fact when it is only a route or hypothesis.
- Do not omit source paths because the page "sounds obvious".
- Do not mix copied source prose with AI prose without marking it.
- Do not use the atlas UI as the evidence record. The atlas displays evidence metadata; the wiki page owns it.
