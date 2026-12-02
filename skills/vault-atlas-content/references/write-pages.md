# 写页与登记

保留获准使用的原始来源路径。根据下方类型写一份可独立阅读的 Markdown 页面，按项目要求设置 `source_paths`、`atlas_layer`、`atlas_group` 和摘要，更新索引并追加日志。只做与本次改动有关的页头或链接检查。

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

- `content-architecture.md`: division of labor between raw sources, AI wiki writing, and atlas rendering.
- `llm-wiki-methodology.md`: persistent wiki method, operations, index/log, schema, and optional tooling.
- `frontmatter-schema.md`: required and recommended frontmatter fields.
- `reading-page-patterns.md`: templates for readable source digests, concepts, synthesis pages, and overviews.
- `evidence-boundary.md`: rules for source paths, uncertainty labels, logs, and auditability.
