---
type: source_digest
status: active
updated: 2026-06-29
atlas_layer: llm_wiki
atlas_group: source_provenance
atlas_order: 0
atlas_summary: A source digest of the public LLM Wiki method: build a persistent AI-maintained wiki instead of relying only on query-time retrieval.
source_count: 1
source_paths:
  - https://gist.github.com/wsqstar/aa7ca087a386f7709234d938165b98c3
aliases:
  - LLM Wiki Method Digest
tags:
  - llm-wiki
  - source-digest
  - methodology
---

# LLM Wiki Method Digest

## What This Source Says

The LLM Wiki method argues for a maintained Markdown wiki that sits between raw sources and later answers. Instead of asking an AI system to retrieve fragments from raw documents for every question, the AI incrementally writes, updates, links, and audits durable wiki pages.

## Usable Claims

- Raw sources should remain stable and source-like.
- The wiki is the compounding layer where summaries, concepts, comparisons, and synthesis live.
- A schema or maintainer protocol is necessary because it tells the AI how to update the wiki consistently.
- Useful answers from a query can become new wiki pages instead of disappearing into chat history.
- `index.md` and `log.md` solve different problems: navigation and chronology.

## Evidence Level

This is a methodology source, not empirical evidence. Its value is architectural: it defines a reusable operating pattern for AI-maintained knowledge bases.

## Gaps And Caveats

The source is intentionally abstract. It does not prescribe one directory structure, schema, search engine, or output format. A usable implementation still needs local conventions, audits, and examples.

## How It Should Feed The Wiki

Use this digest as the source basis for pages about persistent wiki maintenance, ingest/query/lint operations, and the human-AI division of labor.
