import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const publicDir = path.join(repoRoot, "public");
const outputPath = path.join(publicDir, "atlas.json");

const CONFIG_PATH = path.join(repoRoot, "config", "atlas.config.json");
const LOCAL_CONFIG_PATH = path.join(repoRoot, "config", "atlas.local.json");
const LAYERS_PATH = path.join(repoRoot, "config", "atlas.layers.json");

async function main() {
  const appConfig = {
    ...(await readJson(CONFIG_PATH)),
    ...(await readOptionalJson(LOCAL_CONFIG_PATH)),
  };
  const atlasConfig = await readJson(LAYERS_PATH);
  const vaultRootConfig = process.env.VAULT_ROOT || appConfig.vaultRoot;
  const wikiRootConfig = process.env.WIKI_ROOT || appConfig.wikiRoot;
  const vaultName = process.env.VAULT_NAME || appConfig.vaultName;
  const vaultRoot = path.resolve(repoRoot, vaultRootConfig);
  const wikiRoot = path.join(vaultRoot, wikiRootConfig);

  await assertReadableDirectory(vaultRoot, "vault root");
  await assertReadableDirectory(wikiRoot, "LLM wiki root");

  const markdownFiles = await listMarkdownFiles(wikiRoot);
  const pageNodes = [];

  for (const filePath of markdownFiles) {
    const markdown = await readFile(filePath, "utf8");
    const parsed = parseMarkdownPage(markdown);
    const obsidianPath = toPosixPath(path.relative(vaultRoot, filePath));
    const wikiPath = toPosixPath(path.relative(wikiRoot, filePath));
    const wikiKey = stripMarkdownExtension(wikiPath);
    const id = slugify(wikiKey);
    const type = parsed.frontmatter.type || inferTypeFromPath(wikiPath);
    const tags = asStringArray(parsed.frontmatter.tags);
    const sourcePaths = asStringArray(parsed.frontmatter.source_paths);
    const placement = classifyNode(
      {
        wikiKey,
        type,
        title: parsed.title,
        body: parsed.body,
        tags,
        sourcePaths,
        frontmatter: parsed.frontmatter,
      },
      atlasConfig,
    );

    pageNodes.push({
      id,
      kind: "wiki_page",
      title: parsed.title,
      type,
      status: parsed.frontmatter.status || "unknown",
      layer: placement.layer,
      group: placement.group,
      atlasOrder: toOptionalNumber(parsed.frontmatter.atlas_order),
      tags,
      sourceCount: toNumber(parsed.frontmatter.source_count, sourcePaths.length),
      updated: parsed.frontmatter.updated || "",
      summary: parsed.frontmatter.atlas_summary
        ? String(parsed.frontmatter.atlas_summary)
        : parsed.summary,
      obsidianPath,
      obsidianUri: buildObsidianUri(vaultName, obsidianPath),
      renderPath: `?L=3&node=${encodeURIComponent(id)}`,
      sourcePaths,
      wikiPath,
      wikiKey,
      aliases: asStringArray(parsed.frontmatter.aliases),
      markdownPreview: parsed.preview,
      contentMarkdown: parsed.body,
      headings: extractHeadings(parsed.body),
    });
  }

  const rawSourceNodes = buildRawSourceClusters(pageNodes, vaultName, atlasConfig.rawSourceRules || []);
  const nodes = [...rawSourceNodes, ...sortNodes(pageNodes, atlasConfig)];
  const uncategorized = nodes.filter((node) => node.group === "uncategorized");

  const atlas = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    meta: {
      title: "Vault Research Atlas",
      architecture: ["raw", "wiki", "atlas"],
      vaultName,
      vaultRoot: vaultRootConfig,
      wikiRoot: wikiRootConfig,
      pageNodeCount: pageNodes.length,
      rawSourceClusterCount: rawSourceNodes.length,
      uncategorizedCount: uncategorized.length,
    },
    layers: atlasConfig.layers,
    groups: atlasConfig.groups,
    nodes,
    edges: [],
  };

  await mkdir(publicDir, { recursive: true });
  await writeJson(outputPath, atlas);

  console.log(
    `Generated public/atlas.json with ${pageNodes.length} wiki pages and ${rawSourceNodes.length} raw-source clusters.`,
  );

  if (uncategorized.length > 0) {
    console.warn("Uncategorized atlas nodes:");
    for (const node of uncategorized) {
      console.warn(`- ${node.id}: ${node.title}`);
    }
  }
}

async function readJson(filePath) {
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw);
}

async function readOptionalJson(filePath) {
  try {
    return await readJson(filePath);
  } catch (error) {
    if (error?.code === "ENOENT") {
      return {};
    }
    throw error;
  }
}

async function writeJson(filePath, value) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

async function assertReadableDirectory(dirPath, label) {
  const stats = await stat(dirPath);
  if (!stats.isDirectory()) {
    throw new Error(`${label} is not a directory: ${dirPath}`);
  }
}

async function listMarkdownFiles(root) {
  const files = [];

  async function walk(current) {
    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        files.push(fullPath);
      }
    }
  }

  await walk(root);
  return files.sort((a, b) => toPosixPath(a).localeCompare(toPosixPath(b)));
}

function parseMarkdownPage(markdown) {
  const { frontmatter, body } = splitFrontmatter(markdown);
  const title = extractTitle(body, frontmatter);
  const summary = extractSummary(body);
  const preview = extractPreview(body);

  return { frontmatter, body, title, summary, preview };
}

function splitFrontmatter(markdown) {
  if (!markdown.startsWith("---\n")) {
    return { frontmatter: {}, body: markdown };
  }

  const end = markdown.indexOf("\n---", 4);
  if (end === -1) {
    return { frontmatter: {}, body: markdown };
  }

  const yaml = markdown.slice(4, end);
  const body = markdown.slice(end + 5).replace(/^\n/, "");
  return { frontmatter: parseSimpleYaml(yaml), body };
}

function parseSimpleYaml(yaml) {
  const out = {};
  let currentListKey = null;

  for (const line of yaml.split(/\r?\n/)) {
    if (!line.trim()) {
      continue;
    }

    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentListKey) {
      out[currentListKey].push(parseScalar(listMatch[1]));
      continue;
    }

    const keyMatch = line.match(/^([A-Za-z0-9_-]+):(?:\s*(.*))?$/);
    if (!keyMatch) {
      currentListKey = null;
      continue;
    }

    const [, key, rawValue = ""] = keyMatch;
    if (rawValue.trim() === "") {
      out[key] = [];
      currentListKey = key;
    } else {
      out[key] = parseScalar(rawValue);
      currentListKey = null;
    }
  }

  return out;
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }

  if (/^-?\d+$/.test(trimmed)) {
    return Number.parseInt(trimmed, 10);
  }

  return trimmed;
}

function extractTitle(body, frontmatter) {
  const heading = body.match(/^#\s+(.+)$/m);
  if (heading) {
    return cleanInlineMarkdown(heading[1]);
  }

  const aliases = asStringArray(frontmatter.aliases);
  if (aliases.length > 0) {
    return aliases[0];
  }

  return "Untitled";
}

function extractSummary(body) {
  const preferredHeadings = [
    "Summary",
    "Overview",
    "One-sentence Synthesis",
    "Working Definition",
    "Evidence Level",
    "Source Scope",
    "Current Architecture",
  ];

  for (const heading of preferredHeadings) {
    const section = extractSection(body, heading);
    const paragraph = firstReadableParagraph(section);
    if (paragraph) {
      return trimText(cleanInlineMarkdown(paragraph), 320);
    }
  }

  const fallback = firstReadableParagraph(body);
  return fallback ? trimText(cleanInlineMarkdown(fallback), 320) : "";
}

function extractSection(body, heading) {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`);
  if (start === -1) {
    return "";
  }

  const collected = [];
  for (const line of lines.slice(start + 1)) {
    if (/^##\s+/.test(line)) {
      break;
    }
    collected.push(line);
  }

  return collected.join("\n");
}

function firstReadableParagraph(markdown) {
  const withoutFences = markdown.replace(/```[\s\S]*?```/g, "\n");
  const blocks = withoutFences.split(/\n{2,}/);

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) {
      continue;
    }
    if (/^(#|\||-|>|\d+\.|\[)/.test(trimmed)) {
      continue;
    }
    return trimmed.replace(/\s+/g, " ");
  }

  return "";
}

function extractPreview(body) {
  const lines = body
    .replace(/```[\s\S]*?```/g, "")
    .split(/\r?\n/)
    .filter((line) => !line.startsWith("# "))
    .join("\n")
    .trim();

  return trimMarkdown(lines, 2200);
}

function classifyNode(page, atlasConfig) {
  const frontmatterPlacement = placementFromFrontmatter(page.frontmatter, page.wikiKey, atlasConfig);
  if (frontmatterPlacement) {
    return frontmatterPlacement;
  }

  const override = atlasConfig.overrides?.[page.wikiKey];
  if (override) {
    return assertPlacement(override, atlasConfig, page.wikiKey);
  }

  const tags = page.tags.map((tag) => tag.toLowerCase());
  const haystack = [
    page.title,
    page.type,
    page.body.slice(0, 5000),
    page.tags.join(" "),
    page.sourcePaths.join(" "),
  ]
    .join(" ")
    .toLowerCase();

  const rulePlacement = findRulePlacement(tags, haystack, atlasConfig.rules || []);

  if (page.type === "source_digest") {
    return {
      layer: "llm_wiki",
      group: rulePlacement?.group || inferGroup(haystack) || "source_provenance",
    };
  }

  if (page.type === "llm_wiki_index" || page.type === "llm_wiki_log") {
    return { layer: "llm_wiki", group: "wiki_operations" };
  }

  if (rulePlacement) {
    return assertPlacement(rulePlacement, atlasConfig, page.wikiKey);
  }

  if (page.type === "workflow") {
    return {
      layer: "methods_concepts_workflows",
      group: "workflows",
    };
  }

  if (page.type === "output") {
    return {
      layer: "outputs",
      group: "outputs",
    };
  }

  if (page.type === "concept" || page.type === "synthesis" || page.type === "overview") {
    return {
      layer: "llm_wiki",
      group: inferGroup(haystack) || "uncategorized",
    };
  }

  return { layer: "llm_wiki", group: "uncategorized" };
}

function placementFromFrontmatter(frontmatter, label, atlasConfig) {
  const layer = frontmatter?.atlas_layer ? String(frontmatter.atlas_layer) : "";
  const group = frontmatter?.atlas_group ? String(frontmatter.atlas_group) : "";

  if (!layer && !group) {
    return null;
  }

  return assertPlacement(
    {
      layer: layer || "llm_wiki",
      group: group || "uncategorized",
    },
    atlasConfig,
    label,
  );
}

function findRulePlacement(tags, haystack, rules) {
  for (const rule of rules) {
    const tagMatch =
      Array.isArray(rule.matchTags) &&
      rule.matchTags.some((tag) => tags.includes(String(tag).toLowerCase()));
    const textMatch =
      Array.isArray(rule.matchText) &&
      rule.matchText.some((term) => haystack.includes(String(term).toLowerCase()));

    if (tagMatch || textMatch) {
      return { layer: rule.layer, group: rule.group };
    }
  }

  return null;
}

function inferGroup(haystack) {
  if (
    haystack.includes("index") ||
    haystack.includes("log") ||
    haystack.includes("maintenance") ||
    haystack.includes("source accounting")
  ) {
    return "wiki_operations";
  }
  if (
    haystack.includes("overview") ||
    haystack.includes("map") ||
    haystack.includes("core question") ||
    haystack.includes("organizing theme")
  ) {
    return "core_topics";
  }
  if (
    haystack.includes("definition") ||
    haystack.includes("concept") ||
    haystack.includes("mental model") ||
    haystack.includes("vocabulary")
  ) {
    return "concepts";
  }
  if (
    haystack.includes("workflow") ||
    haystack.includes("process") ||
    haystack.includes("pipeline") ||
    haystack.includes("routine") ||
    haystack.includes("template")
  ) {
    return "workflows";
  }
  if (
    haystack.includes("output") ||
    haystack.includes("report") ||
    haystack.includes("slides") ||
    haystack.includes("article") ||
    haystack.includes("published")
  ) {
    return "outputs";
  }
  return null;
}

function assertPlacement(placement, atlasConfig, label) {
  const layerIds = new Set(atlasConfig.layers.map((layer) => layer.id));
  const groupIds = new Set(atlasConfig.groups.map((group) => group.id));
  if (!layerIds.has(placement.layer)) {
    throw new Error(`Unknown atlas layer for ${label}: ${placement.layer}`);
  }
  if (!groupIds.has(placement.group)) {
    throw new Error(`Unknown atlas group for ${label}: ${placement.group}`);
  }
  return placement;
}

function buildRawSourceClusters(pageNodes, vaultName, rawSourceRules) {
  const clusters = new Map();

  for (const node of pageNodes) {
    for (const sourcePath of node.sourcePaths) {
      const cluster = classifyRawSource(sourcePath, rawSourceRules);
      if (!clusters.has(cluster.id)) {
        clusters.set(cluster.id, { ...cluster, paths: new Set(), pages: new Set() });
      }
      clusters.get(cluster.id).paths.add(sourcePath);
      clusters.get(cluster.id).pages.add(node.id);
    }
  }

  return [...clusters.values()]
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((cluster) => {
      const sourcePaths = [...cluster.paths].sort((a, b) => a.localeCompare(b));
      const firstVaultPath = sourcePaths.find((sourcePath) => !isUrl(sourcePath)) || "";
      const id = `raw-${cluster.id}`;

      return {
        id,
        kind: "raw_cluster",
        title: cluster.title,
        type: "raw_source_cluster",
        status: "derived",
        layer: "raw_sources",
        group: "source_provenance",
        tags: ["raw-source", cluster.id],
        sourceCount: sourcePaths.length,
        updated: "",
        summary: `${sourcePaths.length} source path${sourcePaths.length === 1 ? "" : "s"} feeding ${cluster.pages.size} wiki page${cluster.pages.size === 1 ? "" : "s"}.`,
        obsidianPath: firstVaultPath,
        obsidianUri: firstVaultPath ? buildObsidianUri(vaultName, firstVaultPath) : "",
        renderPath: `?L=2&group=source_provenance`,
        sourcePaths,
        wikiPath: "",
        wikiKey: id,
        aliases: [],
        markdownPreview: sourcePaths.slice(0, 12).map((sourcePath) => `- ${sourcePath}`).join("\n"),
        contentMarkdown: [
          `# ${cluster.title}`,
          "",
          `${sourcePaths.length} source path${sourcePaths.length === 1 ? "" : "s"} feeding ${cluster.pages.size} wiki page${cluster.pages.size === 1 ? "" : "s"}.`,
          "",
          "## Source Paths",
          "",
          ...sourcePaths.map((sourcePath) => `- ${sourcePath}`),
        ].join("\n"),
        headings: [
          {
            id: "source-paths",
            depth: 2,
            text: "Source Paths",
          },
        ],
        relatedNodeIds: [...cluster.pages].sort(),
      };
    });
}

function classifyRawSource(sourcePath, rawSourceRules) {
  if (isUrl(sourcePath)) {
    return {
      id: "external_web_sources",
      title: "External Web Sources",
    };
  }

  for (const rule of rawSourceRules) {
    const prefixes = asStringArray(rule.matchPrefix);
    const texts = asStringArray(rule.matchText);
    const prefixMatch = prefixes.some((prefix) => sourcePath.startsWith(prefix));
    const textMatch = texts.some((text) => sourcePath.toLowerCase().includes(text.toLowerCase()));
    if (prefixMatch || textMatch) {
      return {
        id: rule.id || slugify(rule.title || sourcePath),
        title: rule.title || titleize(rule.id || "Matched Sources"),
      };
    }
  }

  const firstSegment = sourcePath.split("/").find(Boolean);
  if (firstSegment) {
    return {
      id: slugify(firstSegment),
      title: titleize(firstSegment),
    };
  }

  return {
    id: "vault_root_sources",
    title: "Vault Root Sources",
  };
}

function buildObsidianUri(vaultName, filePath) {
  const params = new URLSearchParams({ vault: vaultName, file: filePath });
  return `obsidian://open?${params.toString()}`;
}

function cleanInlineMarkdown(value) {
  return value
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_]/g, "")
    .trim();
}

function trimText(value, maxLength) {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, maxLength - 1).trim()}…`;
}

function trimMarkdown(value, maxLength) {
  const normalized = value
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 1).trim()}…`;
}

function extractHeadings(markdown) {
  const counts = new Map();
  const withoutFences = markdown.replace(/```[\s\S]*?```/g, "");
  return withoutFences
    .split(/\r?\n/)
    .map((line) => {
      const match = line.match(/^(#{1,4})\s+(.+?)\s*#*$/);
      if (!match) {
        return null;
      }
      const text = cleanInlineMarkdown(match[2]);
      return {
        id: uniqueHeadingId(text, counts),
        depth: match[1].length,
        text,
      };
    })
    .filter(Boolean);
}

function uniqueHeadingId(text, counts) {
  const base = slugify(text);
  const count = counts.get(base) || 0;
  counts.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

function toNumber(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function toOptionalNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function asStringArray(value) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.map((item) => String(item));
}

function inferTypeFromPath(filePath) {
  if (filePath.startsWith("sources/")) {
    return "source_digest";
  }
  if (filePath.startsWith("concepts/")) {
    return "concept";
  }
  if (filePath.startsWith("synthesis/")) {
    return "synthesis";
  }
  if (filePath.startsWith("overviews/")) {
    return "overview";
  }
  if (filePath.startsWith("workflows/")) {
    return "workflow";
  }
  if (filePath.startsWith("outputs/")) {
    return "output";
  }
  return "llm_wiki_page";
}

function stripMarkdownExtension(filePath) {
  return filePath.replace(/\.md$/, "");
}

function slugify(value) {
  const normalized = value
    .toLowerCase()
    .replace(/\.md$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || `item-${hashString(value)}`;
}

function isUrl(value) {
  return /^https?:\/\//i.test(value);
}

function toPosixPath(value) {
  return value.split(path.sep).join("/");
}

function sortNodes(nodes, atlasConfig) {
  const layerOrder = new Map(atlasConfig.layers.map((layer, index) => [layer.id, index]));
  const groupOrder = new Map(atlasConfig.groups.map((group, index) => [group.id, index]));
  return [...nodes].sort((a, b) => {
    const layerDiff = (layerOrder.get(a.layer) ?? 999) - (layerOrder.get(b.layer) ?? 999);
    if (layerDiff !== 0) {
      return layerDiff;
    }
    const groupDiff = (groupOrder.get(a.group) ?? 999) - (groupOrder.get(b.group) ?? 999);
    if (groupDiff !== 0) {
      return groupDiff;
    }
    const orderDiff = (a.atlasOrder ?? 0) - (b.atlasOrder ?? 0);
    if (orderDiff !== 0) {
      return orderDiff;
    }
    return a.title.localeCompare(b.title);
  });
}

function titleize(value) {
  const title = value
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b[a-z]/g, (char) => char.toUpperCase());

  return (
    title.replace(/\b(Llm|Ai|Api|Pdf|Url)\b/g, (term) => term.toUpperCase()) || "Sources"
  );
}

function hashString(value) {
  let hash = 0;
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return hash.toString(36);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
