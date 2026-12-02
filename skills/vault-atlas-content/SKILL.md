---
name: vault-atlas-content
description: Use when maintaining Obsidian vaults that follow a raw sources to persistent LLM Wiki to atlas workflow, especially for ingest/query/lint operations, source digests, concept pages, synthesis pages, reading overviews, source_paths, index.md, log.md, atlas frontmatter, and layered knowledge-map sites.
---

# Vault Atlas Content

## Overview

Use this skill to maintain a persistent, AI-authored LLM Wiki from raw Obsidian vault material. The atlas app should scan metadata, build links, and render pages; it should not be responsible for deciding what matters or auto-concatenating raw Markdown into prose.

The durable architecture is:

```text
raw sources -> program scan -> metadata / source_paths -> AI-authored LLM Wiki -> atlas render
```

## 按请求选择操作

先确认目标 Vault 的项目约定及获准使用的来源。一次操作只需要其中一个入口。项目明确要求将可复用的查询结果归档时，在答复后再按写页入口保存。

| 请求 | 读取与操作 | 交付 |
|---|---|---|
| 查询已知内容、解释一个概念 | 从 wiki 索引找到对应来源摘要、概念页或综合页，只跟进问题所需的来源 | 带依据的回答 |
| 只检查索引、链接、页头或来源缺项 | 按现有项目规则运行只读审计；核对问题条目时读取[页头字段](references/frontmatter-schema.md) | 位置、问题与影响 |
| 明确要入库、更新综合页或归档答复 | 阅读选定来源及[写页与登记](references/write-pages.md) | 有出处的页面，并按项目约定登记到索引和日志 |
| 调整知识库结构或层级字段 | 阅读[内容结构](references/content-architecture.md)及[页头字段](references/frontmatter-schema.md) | 受影响的 schema 或层级映射 |
| 要更新 Atlas 站点或导出 | 复用已接受的 wiki 页面，调用项目的生成与验证入口 | 站点或指定格式的产物 |

## Tools

Use `scripts/audit_llm_wiki.py` after writing or revising wiki pages:

```bash
python3 skills/vault-atlas-content/scripts/audit_llm_wiki.py /path/to/vault/_llm_wiki --layers-config config/atlas.layers.json
```

The audit is deterministic. It checks frontmatter presence, required `index.md` and `log.md`, page type distribution, source path coverage, and atlas layer/group values when a layer config is supplied. Add `--strict-log-headings` when the wiki should fail on log entries that do not use `## [YYYY-MM-DD] operation | title`.
