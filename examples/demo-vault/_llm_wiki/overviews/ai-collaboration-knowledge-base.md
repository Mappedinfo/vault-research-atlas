---
type: overview
status: active
updated: 2026-06-29
atlas_layer: knowledge_spine
atlas_group: core_topics
atlas_order: 0
atlas_summary: A public entry page for using AI to maintain a persistent knowledge base across reading, writing, and coding.
source_count: 3
source_paths:
  - Raw Notes/ai-collaboration-seed.md
  - _llm_wiki/sources/llm-wiki-method-digest.md
  - _llm_wiki/workflows/ingest-query-lint.md
aliases:
  - AI collaboration knowledge base
tags:
  - llm-wiki
  - overview
  - core
---

# AI Collaboration Knowledge Base

## Why This Area Exists

AI collaboration becomes useful when conversations leave durable artifacts. A good knowledge base does not ask the model to rediscover the same context every time. It turns reading, writing, and coding work into a maintained wiki that can be rendered, audited, and reused.

## Core Questions

- What should remain raw source material?
- What deserves an AI-authored digest, concept, synthesis, or workflow page?
- Which answers are useful enough to file back into the wiki?
- How do source paths and logs keep the system honest?

## Reading Route

Start with [[_llm_wiki/sources/llm-wiki-method-digest|LLM Wiki Method Digest]] for the method. Then read [[_llm_wiki/concepts/persistent-wiki-vs-rag|Persistent Wiki vs RAG]] to understand the main distinction. Use [[_llm_wiki/workflows/ingest-query-lint|Ingest, Query, Lint]] as the operating loop.

## Key Concepts

| Concept | Why it matters |
|---|---|
| Persistent wiki | Knowledge compounds instead of being re-derived per query. |
| Evidence boundary | Claims stay tied to source paths and status. |
| Human-AI division of labor | Humans curate and judge; AI maintains and links. |

## Current State

This demo vault is small on purpose. It shows the structure of a public atlas without requiring a private vault or a large source corpus.

## Open Work

The next version can add richer search, source-path expansion, and more examples of converting reading notes into outputs.
