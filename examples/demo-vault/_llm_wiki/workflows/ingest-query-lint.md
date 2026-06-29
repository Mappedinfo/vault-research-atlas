---
type: workflow
status: active
updated: 2026-06-29
atlas_layer: methods_concepts_workflows
atlas_group: workflows
atlas_order: 0
atlas_summary: The repeatable operating loop for maintaining an LLM Wiki: ingest sources, query the wiki, and lint the accumulated pages.
source_count: 2
source_paths:
  - _llm_wiki/sources/llm-wiki-method-digest.md
  - _llm_wiki/concepts/persistent-wiki-vs-rag.md
aliases:
  - Ingest Query Lint
tags:
  - llm-wiki
  - workflow
  - maintenance
---

# Ingest, Query, Lint

## Purpose

This workflow keeps an LLM Wiki compounding. Each operation either brings new evidence in, answers a question from the maintained wiki, or repairs the structure.

## Inputs

- Raw notes, clippings, references, transcripts, or output drafts.
- Existing wiki pages and `index.md`.
- The current maintainer protocol or skill.

## Steps

| Operation | What AI Does | Durable Output |
|---|---|---|
| Ingest | Reads a new source, extracts claims, updates affected pages. | Source digest, updated concepts, log entry. |
| Query | Reads the index and relevant pages, answers with source boundaries. | Answer, comparison, synthesis, or output page. |
| Lint | Finds stale claims, contradictions, missing links, missing source paths. | Fixes, review notes, maintenance log entry. |

## Checks

- Every non-operational page should have `source_paths`.
- Every durable answer should have a page type and atlas placement.
- `index.md` should remain useful as the first file to read.
- `log.md` should record what changed and why.

## Failure Modes

- Batch ingestion becomes shallow and misses contradictions.
- The wiki grows as a directory instead of becoming a synthesis layer.
- Output pages lose evidence boundaries.
- The atlas becomes a graph of everything instead of a readable map.

## When To Update This Workflow

Update this page when the maintainer protocol changes, when a new page type is added, or when a repeated failure mode appears during wiki maintenance.
