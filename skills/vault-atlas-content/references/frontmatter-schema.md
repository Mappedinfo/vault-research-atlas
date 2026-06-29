# Frontmatter Schema

Every atlas-ready LLM Wiki page should begin with YAML frontmatter. Keep it small, explicit, and easy for deterministic scripts to parse.

## Minimal Example

```yaml
---
type: concept
status: active
updated: 2026-06-29
atlas_layer: knowledge_spine
atlas_group: core_topics
atlas_order: 20
atlas_summary: One or two sentences that make the atlas card useful.
source_paths:
  - Raw Notes/example-source.md
tags:
  - llm-wiki
  - concept
---
```

## Required Fields

`type`: one of `source_digest`, `concept`, `synthesis`, `overview`, `workflow`, `output`, or a locally documented extension.

`status`: use a compact state such as `draft`, `active`, `review`, `stable`, `deprecated`, or `needs_sources`.

`source_paths`: vault-relative paths or URLs used as evidence. Use an empty list only for index, log, or purely operational pages.

`tags`: short tags that support filtering, not a second prose summary.

## Atlas Placement Fields

`atlas_layer`: preferred deterministic placement. Generic defaults include:

- `raw_sources`
- `llm_wiki`
- `knowledge_spine`
- `methods_concepts_workflows`
- `outputs`

`atlas_group`: thematic zone. Generic starter groups include:

- `source_provenance`
- `wiki_operations`
- `core_topics`
- `concepts`
- `workflows`
- `outputs`
- `uncategorized`

`atlas_order`: optional number for stable ordering within a layer/group.

`atlas_summary`: short card text for `L=1` and `L=2`. It should be readable without opening the page.

## Recommended Fields

`updated`: ISO date, preferably `YYYY-MM-DD`.

`aliases`: alternate titles for Obsidian navigation.

`source_count`: optional explicit count. If omitted, the generator can infer it from `source_paths`.

## Placement Precedence

Use this order when deciding where a page belongs:

1. Page frontmatter `atlas_layer` and `atlas_group`.
2. Repo-local overrides in `config/atlas.layers.json`.
3. Generic keyword rules.
4. `uncategorized`, which should be treated as a prompt to improve metadata.

Prefer frontmatter for stable, author-owned placement. Prefer overrides when the source vault should remain untouched.
