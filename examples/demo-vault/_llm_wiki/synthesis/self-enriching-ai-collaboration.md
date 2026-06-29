---
type: synthesis
status: active
updated: 2026-06-29
atlas_layer: knowledge_spine
atlas_group: core_topics
atlas_order: 2
atlas_summary: AI collaboration becomes self-enriching when reading, writing, and coding all feed a maintained wiki instead of isolated chat sessions.
source_count: 4
source_paths:
  - Raw Notes/ai-collaboration-seed.md
  - _llm_wiki/sources/llm-wiki-method-digest.md
  - _llm_wiki/concepts/persistent-wiki-vs-rag.md
  - _llm_wiki/workflows/ingest-query-lint.md
aliases:
  - Self-enriching AI collaboration
tags:
  - llm-wiki
  - synthesis
  - core
---

# Self-enriching AI Collaboration

## One-sentence Synthesis

AI collaboration compounds when every useful reading, writing, or coding interaction can update a persistent wiki with source paths and a maintenance log.

## Comparison

| Domain | Raw Input | Wiki Transformation | Durable Output |
|---|---|---|---|
| Reading | Highlights, clippings, notes | Source digests and concepts | Reading routes and synthesis pages |
| Writing | Claims, outlines, drafts | Comparisons and argument maps | Reports, essays, slide outlines |
| Coding | Decisions, errors, tests | Workflows and failure-mode notes | Reusable implementation guides |

## Route Or Argument

The human should not be asked to maintain every cross-reference manually. The AI should not be allowed to invent structure without evidence. The middle path is a schema-bound LLM Wiki: humans curate sources and direction, AI maintains the wiki, and deterministic tools render and audit it.

## Judgment

The atlas is valuable only after the wiki layer exists. A graph over raw files is usually noisy. A layered atlas over curated wiki pages gives a reader a map, then lets them open full Reading pages when they need judgment and evidence.

## Uncertainty

The method still depends on local habits. Some users will prefer batch ingestion; others need human review source by source. The schema should capture the local workflow rather than pretending one process fits every vault.

## Next Reading Or Action

Use [[_llm_wiki/workflows/ingest-query-lint|Ingest, Query, Lint]] as the first operating loop. Then adapt the frontmatter schema and atlas groups to the actual knowledge domain.
