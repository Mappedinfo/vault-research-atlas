# Content Architecture

Vault Research Atlas expects a three-stage knowledge workflow:

```text
raw sources -> LLM Wiki -> atlas
```

Each layer has a different responsibility.

## Raw Sources

Raw sources are original notes, clippings, references, meeting notes, PDFs, bookmarks, exported annotations, drafts, or any other material that should remain close to its original form. They are evidence, not the reader-facing product.

Good raw-source handling:

- preserve original file paths;
- avoid rewriting the source in place unless the user asks;
- extract source metadata with deterministic scripts where possible;
- list the exact paths used by every AI-authored page.

## LLM Wiki

The LLM Wiki is where AI does synthesis work. Pages in `_llm_wiki` should be written for human reading and should contain judgment, compression, and structure.

The common page families are:

- `source_digest`: source-grounded summary and claims;
- `concept`: reusable explanation of a term or idea;
- `synthesis`: comparison, route, argument, or judgment across sources;
- `overview`: entry page for a theme or project area.

The LLM Wiki is not a dumped table of contents. It should reduce duplicated concepts, label uncertainty, and make the content easier to reason about.

## Atlas

The atlas is deterministic rendering and navigation. It should:

- scan Markdown files and frontmatter;
- generate `atlas.json`;
- render layers, groups, cards, links, evidence panels, and reading pages;
- validate source paths, placement, and link metadata.

The atlas should not:

- invent claims;
- decide which note is more important;
- merge concepts without an authored wiki page;
- generate prose in the browser.

## Correct Division Of Labor

Use this split when editing or designing features:

| Responsibility | Best Owner |
| --- | --- |
| File discovery, counts, timestamps | Program |
| Source path accounting | Program plus AI review |
| Digest writing | AI |
| Concept definition | AI |
| Synthesis and judgment | AI |
| Atlas layer/group placement | Frontmatter or config |
| Rendering and navigation | Program |
| Broken-link checks | Program |

When in doubt, keep human-readable explanation in the LLM Wiki and keep deterministic wiring in the app.
