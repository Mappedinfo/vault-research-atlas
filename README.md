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

This app reads `_llm_wiki/**/*.md`, parses frontmatter and headings, generates `public/atlas.json`, and renders a React/Vite atlas.

The source vault is read-only from this app. Generated files stay in this repository.

## Quick Start

The repository ships with a small demo vault:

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
- `?L=3&node=concepts-example-concept`: node detail view with metadata, preview text, source paths, and an Obsidian URI.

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
