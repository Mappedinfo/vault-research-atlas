---
name: vault-atlas-content
description: Use when maintaining Obsidian vaults that follow a raw sources to persistent LLM Wiki to atlas workflow, especially for ingest/query/lint operations, source digests, concept pages, synthesis pages, reading overviews, source_paths, index.md, log.md, atlas frontmatter, and layered knowledge-map sites.
---

# Vault Atlas Content

## Overview

Use this skill to maintain a persistent, AI-authored LLM Wiki from raw Obsidian vault material. The atlas app should scan metadata, build links, and render pages; it should not be responsible for deciding what matters or auto-concatenating raw Markdown into prose.

The durable architecture is:

```text
raw sources -> program scan -> metadata / source_paths -> AI-authored LLM Wiki -> atlas render
```

## Workflow

1. Inspect the target vault and identify the `_llm_wiki` root, raw source folders, and existing atlas layer/group conventions.
2. Read the relevant raw notes, references, clippings, logs, or prior wiki pages. Keep a running list of every source path used.
3. Choose the operation: `ingest`, `query`, `lint`, `schema`, or `output`.
4. Choose the page type: `source_digest`, `concept`, `synthesis`, `overview`, `workflow`, or `output`.
5. Write a human-readable Markdown page with explicit sections, not a pasted sequence of source excerpts.
6. Update `index.md` and append a dated entry to `log.md` when the wiki changes.
7. Add valid frontmatter with `source_paths`, `atlas_layer`, `atlas_group`, and a short `atlas_summary`.
8. Run deterministic checks when available: generator, validator, app build, and this skill's wiki audit script.

## Page Types

Use `source_digest` for one source or a small source bundle. Explain what the source says, what evidence level it supports, what claims are usable, and what gaps remain.

Use `concept` for a reusable idea. Define it, set boundaries, identify traps or false friends, connect related ideas, and state the source basis.

Use `synthesis` for comparison and judgment across notes. Write the route, argument, tradeoffs, uncertainty, and next reading or action.

Use `overview` for a human-readable entry page into a theme or project area. It should orient a reader before they navigate the atlas.

Use `workflow` for repeatable operating routines such as ingest, query, lint, or publishing.

Use `output` for audience-facing pages derived from the wiki, such as briefs, reports, slide outlines, or public demo pages.

## Operating Rules

- AI writes the reading content; code renders it.
- Do not create Reading pages by concatenating Markdown files.
- Do not hide weak evidence. Mark draft claims, traps, unresolved conflicts, and unsupported assumptions.
- Keep `source_paths` narrow enough that a reader can audit the basis of the page.
- Prefer stable page titles and explicit atlas placement over clever graph extraction.
- Preserve useful details from sources, but compress repetition and separate fact, interpretation, and next action.
- Treat `index.md` as the content catalog and `log.md` as the chronological maintenance record.
- Treat schema files such as `AGENTS.md`, `CLAUDE.md`, or this repo-local skill as the maintainer protocol that keeps future AI sessions disciplined.

## References

- `references/content-architecture.md`: division of labor between raw sources, AI wiki writing, and atlas rendering.
- `references/llm-wiki-methodology.md`: persistent wiki method, operations, index/log, schema, and optional tooling.
- `references/frontmatter-schema.md`: required and recommended frontmatter fields.
- `references/reading-page-patterns.md`: templates for readable source digests, concepts, synthesis pages, and overviews.
- `references/evidence-boundary.md`: rules for source paths, uncertainty labels, logs, and auditability.

## Tools

Use `scripts/audit_llm_wiki.py` after writing or revising wiki pages:

```bash
python3 skills/vault-atlas-content/scripts/audit_llm_wiki.py /path/to/vault/_llm_wiki --layers-config config/atlas.layers.json
```

The audit is deterministic. It checks frontmatter presence, required `index.md` and `log.md`, page type distribution, source path coverage, and atlas layer/group values when a layer config is supplied. Add `--strict-log-headings` when the wiki should fail on log entries that do not use `## [YYYY-MM-DD] operation | title`.
