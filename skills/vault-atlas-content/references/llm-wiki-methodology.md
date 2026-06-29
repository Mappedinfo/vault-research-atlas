# LLM Wiki Methodology

This reference adapts the public LLM Wiki pattern into an operational protocol for a repo or Obsidian vault. It is based on the method described at <https://gist.github.com/wsqstar/aa7ca087a386f7709234d938165b98c3>.

## Persistent Wiki, Not Query-time RAG

In ordinary RAG, raw files are retrieved at question time and the model reconstructs an answer from fragments. In an LLM Wiki, the model incrementally maintains a durable Markdown wiki between the user and the raw sources.

The important behavior is accumulation:

- new sources update existing pages instead of only adding new notes;
- contradictions are marked where they belong;
- cross-references and summaries persist after the chat ends;
- useful answers can be filed back into the wiki as new pages.

## Three Layers

Raw sources are curated inputs. They are the source of truth and should remain stable. The AI reads them but does not rewrite them during normal wiki maintenance.

The LLM Wiki is the maintained knowledge layer. The AI owns source digests, concept pages, entity pages, synthesis pages, overviews, comparisons, and outputs.

The schema or maintainer protocol tells the AI how to behave. It can live in `AGENTS.md`, `CLAUDE.md`, a repo-local skill, or another explicit instruction file. Update it when a workflow becomes stable enough to repeat.

## Core Operations

Use `ingest` when a new source enters the vault.

1. Read the source and identify usable claims, gaps, and contradictions.
2. Create or update a `source_digest`.
3. Update affected concept, synthesis, overview, or workflow pages.
4. Update `index.md`.
5. Append a `log.md` entry.
6. Run deterministic audits.

Use `query` when the user asks a question against the wiki.

1. Read `index.md` first.
2. Open the smallest relevant set of wiki pages.
3. Answer with source boundaries.
4. If the answer has durable value, write it back as a wiki page.
5. Append a `log.md` entry when pages changed.

Use `lint` to keep the wiki healthy.

1. Find stale claims, contradictions, orphan pages, missing source paths, missing summaries, and pages without explicit atlas placement.
2. Suggest new source searches or missing concept pages.
3. Apply low-risk metadata fixes directly when allowed.
4. Keep judgment changes explicit in `log.md`.

## Index And Log

`index.md` is content-oriented. It should list pages by category with links, one-line summaries, and useful metadata such as type, status, date, or source count. The AI should read it before broad queries.

`log.md` is chronological. It should be append-only enough to reconstruct how the wiki evolved. Prefer stable headings:

```markdown
## [2026-06-29] ingest | Source title
## [2026-06-29] query | Question or output title
## [2026-06-29] lint | Maintenance pass
```

## Optional Tools

At small scale, `index.md` plus normal file search is enough. As the wiki grows, add local search over Markdown files. A simple CLI, `rg`, BM25, vector search, or an MCP-backed tool can all fit the method as long as the wiki remains the persistent artifact.

Useful Obsidian-side tools include:

- Web Clipper for turning web pages into raw Markdown sources;
- local attachment download for durable images;
- graph view for spotting hubs and orphans;
- Dataview for frontmatter tables;
- Marp or similar tools for turning wiki outputs into slides;
- git history for reviewing AI maintenance.

## Operating Boundary

The human curates sources, asks questions, sets taste, and decides what matters. The AI handles summarizing, cross-referencing, filing, updating, and bookkeeping. The app renders and validates the result.
