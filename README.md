# Vault Research Atlas

[中文说明](./README.zh-CN.md)

Vault Research Atlas is a local static site for turning an Obsidian vault into a curated layered atlas.

It is designed for people who organize knowledge with this pipeline:

```text
raw sources -> LLM Wiki -> atlas
```

The atlas is not a full graph visualization. It keeps navigation readable by using a small set of layers, topic groups, compact cards, and source-path provenance instead of drawing every note link.

## How It Works

Bring your own Obsidian vault. Inside that vault, keep raw notes and references wherever you like, then maintain an LLM Wiki folder with Markdown pages that summarize, define, or synthesize selected material.

Expected shape:

```text
your-vault/
  _llm_wiki/
    index.md
    sources/
      example-source-digest.md
    concepts/
      example-concept.md
    synthesis/
      example-synthesis.md
  Raw Notes/
  References/
  Outputs/
```

This app reads `_llm_wiki/**/*.md`, parses frontmatter and headings, generates `public/atlas.json`, and renders a React/Vite atlas plus reading pages.

The source vault is read-only from this app. Generated files stay in this repository.

## Atlas And Reading Pages

The UI has two layers:

- Atlas pages (`L=1` and `L=2`) are program-generated. They show layers, groups, cards, counts, links, and source provenance.
- Reading pages (`L=3`) render the full AI-authored Markdown body from `_llm_wiki`. They include an outline, GFM tables/lists/code blocks, and an evidence panel with status, tags, updated date, source paths, and Obsidian links.

There is no browser-side AI generation. The human-readable content should already exist in the LLM Wiki as authored `source_digest`, `concept`, `synthesis`, or `overview` pages.

## Demo Knowledge Base

The repository ships with a self-explaining demo vault. Its theme is AI collaboration and self-enriching knowledge across reading, writing, and coding.

The demo shows how a public source and raw seed notes become:

- `overview`: entry pages for the topic;
- `source_digest`: source-grounded method notes;
- `concept`: reusable explanations;
- `workflow`: repeatable operating loops such as ingest, query, and lint;
- `synthesis`: cross-page judgment;
- `output`: shareable public-facing pages.

The demo includes a digest of the public [LLM Wiki methodology gist](https://gist.github.com/wsqstar/aa7ca087a386f7709234d938165b98c3). It links to the source and summarizes the method; it does not copy the source document into the repository.

## Quick Start

Run the demo locally:

```bash
npm install
npm run generate
npm run dev
```

Open:

```text
http://127.0.0.1:5173/?L=1
```

If a local proxy intercepts localhost checks:

```bash
curl --noproxy '*' -I http://127.0.0.1:5173/
```

## Use Your Own Vault

Copy the local config example:

```bash
cp config/atlas.local.example.json config/atlas.local.json
```

Edit `config/atlas.local.json`:

```json
{
  "vaultRoot": "/absolute/path/to/your/obsidian-vault",
  "vaultName": "Your Vault Name",
  "wikiRoot": "_llm_wiki"
}
```

Then regenerate:

```bash
npm run generate
```

Environment variables override config:

```bash
VAULT_ROOT=/absolute/path/to/vault WIKI_ROOT=_llm_wiki VAULT_NAME="My Vault" npm run generate
```

`config/atlas.local.json` is ignored by git so private machine paths are not committed.

## Minimal Frontmatter

Recommended page frontmatter:

```yaml
---
type: concept
status: active
atlas_layer: knowledge_spine
atlas_group: core_topics
source_paths:
  - Raw Notes/example-source.md
tags:
  - llm-wiki
  - concept
---
```

Supported atlas fields:

- `atlas_layer`: explicit layer id.
- `atlas_group`: explicit group id.
- `atlas_order`: optional numeric order within a layer/group.
- `atlas_summary`: optional summary override for the card and detail page.

If these fields are absent, the generator uses repo-local overrides and generic rules.

Recommended page types:

- `source_digest`: what the source says, evidence level, usable claims, and gaps.
- `concept`: definition, boundaries, traps, related ideas, and source basis.
- `synthesis`: comparison, route, argument, judgment, and uncertainty.
- `overview`: a human-readable entry page for a theme or project area.

## Layers And Groups

Default layers:

1. Raw Sources
2. LLM Wiki
3. Knowledge Spine
4. Methods / Concepts / Workflows
5. Outputs

Default groups:

- `source_provenance`
- `wiki_operations`
- `core_topics`
- `concepts`
- `workflows`
- `outputs`
- `uncategorized`

Customize layers, groups, placement overrides, keyword rules, and raw-source clustering in:

```text
config/atlas.layers.json
```

Use this file when you want atlas placement without editing source vault pages.

## Routes

- `?L=1`: full layered atlas.
- `?L=2&group=core_topics`: group-focused view.
- `?L=3&node=overviews-ai-collaboration-knowledge-base`: reading page with full curated Markdown, outline, evidence metadata, source paths, and an Obsidian URI.

## Public Deployment

Recommended public repo:

```text
mappedinfo/vault-research-atlas
```

Expected GitHub Pages URL:

```text
https://mappedinfo.github.io/vault-research-atlas/?L=1
```

This repo includes `.github/workflows/deploy.yml` for GitHub Pages. On GitHub Actions builds, `vite.config.ts` automatically sets the project-page base path from `GITHUB_REPOSITORY`, so assets resolve under `/vault-research-atlas/`. Local development keeps `/` as the base path.

After pushing to GitHub, configure Pages to use GitHub Actions if it is not already selected in repository settings.

## AI Content Skill

This repo includes a local Codex skill at:

```text
skills/vault-atlas-content
```

Use it to produce LLM Wiki pages for the `raw sources -> LLM Wiki -> atlas` method. The skill documents content architecture, frontmatter schema, reading-page patterns, evidence boundaries, and includes an audit script:

```bash
python3 skills/vault-atlas-content/scripts/audit_llm_wiki.py /path/to/vault/_llm_wiki --layers-config config/atlas.layers.json
```

## Validation

Generate data:

```bash
npm run generate
```

Validate generated data:

```bash
npm run validate
```

Build the static site:

```bash
npm run build
```

Run UI smoke tests while the dev server is running:

```bash
npm run dev
npm run smoke:ui
```

On a fresh machine, install the Playwright browser once:

```bash
npx playwright install chromium
```

In sandboxed environments, the browser-based smoke test may need permission to launch Chromium.

## Read-Only Boundary

This repository owns:

- the React/Vite app;
- the atlas generator;
- mapping rules;
- generated `public/atlas.json`;
- validation and smoke-test scripts;
- demo vault files under `examples/demo-vault`.

Your Obsidian vault owns:

- raw notes;
- references;
- LLM Wiki pages;
- output drafts;
- any private source material.

Do not write generated files back into the source vault from this app.
