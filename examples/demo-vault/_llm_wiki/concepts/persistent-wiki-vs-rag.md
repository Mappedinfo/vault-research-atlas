---
type: concept
status: active
updated: 2026-06-29
atlas_layer: methods_concepts_workflows
atlas_group: concepts
atlas_order: 0
atlas_summary: A persistent LLM Wiki compiles knowledge into maintained pages, while query-time RAG reconstructs answers from retrieved fragments.
source_count: 2
source_paths:
  - _llm_wiki/sources/llm-wiki-method-digest.md
  - Raw Notes/ai-collaboration-seed.md
aliases:
  - Persistent Wiki vs RAG
tags:
  - llm-wiki
  - concept
  - methodology
---

# Persistent Wiki vs RAG

## Working Definition

A persistent LLM Wiki is a maintained set of Markdown pages that accumulates source digests, concepts, synthesis, workflows, and outputs over time.

Query-time RAG retrieves relevant chunks from raw files when a question is asked. It can answer well, but it often reconstructs context from scratch.

## Boundaries

This distinction is not anti-search. Search is still useful. The difference is where synthesis lives. In a persistent wiki, synthesis becomes a durable artifact that can be updated, linked, inspected, and rendered.

## Common Traps

- Treating a folder of clipped articles as a wiki.
- Generating one-off summaries without updating related concept or synthesis pages.
- Letting chat answers disappear when they should become wiki material.
- Drawing every link as a graph instead of curating stable layers and groups.

## Related Ideas

| Idea | Relationship |
|---|---|
| Source digest | First transformation from raw source to wiki layer. |
| Knowledge spine | Stable topics that organize a growing wiki. |
| Atlas | Deterministic rendering and navigation over curated wiki metadata. |

## Source Basis

The method digest provides the persistent wiki argument. The seed note applies it to reading, writing, and coding workflows.
