---
type: llm_wiki_index
status: active
updated: 2026-06-29
atlas_layer: llm_wiki
atlas_group: wiki_operations
atlas_order: 1
atlas_summary: Entry point for the public self-demo LLM Wiki layer.
source_paths:
  - Raw Notes/capture-inbox.md
  - Raw Notes/ai-collaboration-seed.md
aliases:
  - Demo LLM Wiki Index
tags:
  - llm-wiki
  - index
---

# Public Demo LLM Wiki Index

This page is the entry point for a small public demo vault. The demo uses Vault Research Atlas to explain its own method: AI collaboration and self-enriching knowledge across reading, writing, and coding.

## Entry Route

| Page | Type | Role |
|---|---|---|
| [[_llm_wiki/overviews/ai-collaboration-knowledge-base|AI Collaboration Knowledge Base]] | overview | Public entry page for the demo topic. |
| [[_llm_wiki/sources/llm-wiki-method-digest|LLM Wiki Method Digest]] | source_digest | Digest of the public LLM Wiki methodology source. |
| [[_llm_wiki/concepts/persistent-wiki-vs-rag|Persistent Wiki vs RAG]] | concept | Explains the core distinction behind the method. |
| [[_llm_wiki/workflows/ingest-query-lint|Ingest, Query, Lint]] | workflow | Repeatable maintenance loop for the wiki. |
| [[_llm_wiki/synthesis/self-enriching-ai-collaboration|Self-enriching AI Collaboration]] | synthesis | Connects reading, writing, and coding into one operating model. |
| [[_llm_wiki/outputs/public-demo-brief|Public Demo Brief]] | output | Shareable explanation of what the public site demonstrates. |

## Supporting Pages

| Page | Type | Role |
|---|---|---|
| [[_llm_wiki/sources/capture-inbox-digest|Capture Inbox Digest]] | source_digest | Turns raw notes into traceable wiki input. |
| [[_llm_wiki/concepts/knowledge-spine|Knowledge Spine]] | concept | Defines the stable topic layer. |
| [[_llm_wiki/concepts/linking-discipline|Linking Discipline]] | concept | Explains how links stay useful without becoming a dense graph. |
| [[_llm_wiki/synthesis/working-knowledge-map|Working Knowledge Map]] | synthesis | Connects raw notes, wiki pages, and outputs. |

## Method Notes

- Raw sources stay stable and source-like.
- The LLM Wiki is the authored layer where AI writes digests, concepts, workflows, synthesis, and outputs.
- The atlas renders and validates the maintained wiki; it does not generate claims in the browser.
- Durable answers should be filed back into the wiki when they are useful beyond one chat session.

## Maintenance Notes

- Keep source paths traceable.
- Use atlas frontmatter for explicit placement.
- Promote output-ready material into an output folder or publishing workflow.
- Append dated operation entries to [[_llm_wiki/log|log.md]] when the wiki changes.
