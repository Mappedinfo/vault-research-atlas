# Vault Research Atlas

[English README](./README.md)

Vault Research Atlas 是一个本地静态网站，用来把 Obsidian vault 渲染成经过整理的分层 atlas。

它适合采用下面这套整理方法的人：

```text
raw sources -> LLM Wiki -> atlas
```

atlas 不是完整图数据库可视化。它用少量层级、主题分组、紧凑卡片和 source path 溯源来保持可读性，而不是把所有 note link 都画出来。

## 工作方式

你可以接入自己的 Obsidian vault。raw notes 和 references 可以按自己的习惯存放；同时维护一个 LLM Wiki 文件夹，用 Markdown 页面对选中的材料做 source digest、concept 或 synthesis。

推荐结构：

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

本项目读取 `_llm_wiki/**/*.md`，解析 frontmatter 和标题，生成 `public/atlas.json`，再用 React/Vite 渲染 atlas。

源 vault 对本项目保持只读。生成文件只写在本仓库内。

## 快速开始

仓库自带一个小型 demo vault：

```bash
npm install
npm run generate
npm run dev
```

打开：

```text
http://127.0.0.1:5173/?L=1
```

如果本地代理拦截 localhost 检查：

```bash
curl --noproxy '*' -I http://127.0.0.1:5173/
```

## 接入自己的 Vault

复制本地配置示例：

```bash
cp config/atlas.local.example.json config/atlas.local.json
```

编辑 `config/atlas.local.json`：

```json
{
  "vaultRoot": "/absolute/path/to/your/obsidian-vault",
  "vaultName": "Your Vault Name",
  "wikiRoot": "_llm_wiki"
}
```

然后重新生成：

```bash
npm run generate
```

环境变量会覆盖配置文件：

```bash
VAULT_ROOT=/absolute/path/to/vault WIKI_ROOT=_llm_wiki VAULT_NAME="My Vault" npm run generate
```

`config/atlas.local.json` 已被 git ignore，避免把本机私有路径提交进仓库。

## 最小 Frontmatter

推荐页面 frontmatter：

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

支持的 atlas 字段：

- `atlas_layer`：显式层级 id。
- `atlas_group`：显式分组 id。
- `atlas_order`：可选，用数字控制同层/同组顺序。
- `atlas_summary`：可选，用作卡片和详情页摘要。

如果页面没有这些字段，生成器会使用本仓库里的 overrides 和通用规则。

## 层级与分组

默认五层：

1. Raw Sources
2. LLM Wiki
3. Knowledge Spine
4. Methods / Concepts / Workflows
5. Outputs

默认分组：

- `source_provenance`
- `wiki_operations`
- `core_topics`
- `concepts`
- `workflows`
- `outputs`
- `uncategorized`

可以在这里修改层级、分组、覆盖规则、关键词规则和 raw-source 聚类：

```text
config/atlas.layers.json
```

当你不想修改源 vault 页面时，可以用这个文件控制 atlas 里的位置。

## 路由

- `?L=1`：完整分层 atlas。
- `?L=2&group=core_topics`：某个分组的聚焦视图。
- `?L=3&node=concepts-example-concept`：节点详情页，包含元数据、正文预览、source paths 和 Obsidian URI。

## 验证

生成数据：

```bash
npm run generate
```

校验生成数据：

```bash
npm run validate
```

构建静态网站：

```bash
npm run build
```

开发服务器运行时执行 UI smoke test：

```bash
npm run dev
npm run smoke:ui
```

新机器需要先安装一次 Playwright 浏览器：

```bash
npx playwright install chromium
```

在受限环境里，基于浏览器的 smoke test 可能需要 Chromium 启动权限。

## 只读边界

本仓库负责：

- React/Vite app；
- atlas 生成器；
- 映射规则；
- 生成的 `public/atlas.json`；
- validate 和 smoke-test 脚本；
- `examples/demo-vault` 下的 demo vault 文件。

你的 Obsidian vault 负责：

- raw notes；
- references；
- LLM Wiki 页面；
- output drafts；
- 任何私有源材料。

不要从本项目把生成文件写回源 vault。
