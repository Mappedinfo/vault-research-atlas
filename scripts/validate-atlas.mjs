import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, "..");
const atlasPath = path.join(repoRoot, "public", "atlas.json");
const appConfigPath = path.join(repoRoot, "config", "atlas.config.json");
const localConfigPath = path.join(repoRoot, "config", "atlas.local.json");
const layerConfigPath = path.join(repoRoot, "config", "atlas.layers.json");

async function main() {
  const atlas = JSON.parse(await readFile(atlasPath, "utf8"));
  const appConfig = {
    ...(await readJson(appConfigPath)),
    ...(await readOptionalJson(localConfigPath)),
  };
  const layerConfig = JSON.parse(await readFile(layerConfigPath, "utf8"));
  const vaultRoot = path.resolve(repoRoot, process.env.VAULT_ROOT || appConfig.vaultRoot);
  const wikiRoot = path.join(vaultRoot, process.env.WIKI_ROOT || appConfig.wikiRoot);

  await assertReadableDirectory(wikiRoot, "LLM wiki root");

  const expectedMarkdownCount = (await listMarkdownFiles(wikiRoot)).length;
  const layerIds = new Set(layerConfig.layers.map((layer) => layer.id));
  const groupIds = new Set(layerConfig.groups.map((group) => group.id));
  const pageNodes = atlas.nodes.filter((node) => node.kind === "wiki_page");
  const uncategorized = atlas.nodes.filter((node) => node.group === "uncategorized");

  assert(Array.isArray(atlas.layers) && atlas.layers.length === 5, "atlas must contain five layers");
  assert(Array.isArray(atlas.groups) && atlas.groups.length > 0, "atlas must contain groups");
  assert(Array.isArray(atlas.nodes) && atlas.nodes.length >= pageNodes.length, "atlas must contain nodes");
  assert(Array.isArray(atlas.edges), "atlas must contain edges");
  assert(
    pageNodes.length === expectedMarkdownCount,
    `expected ${expectedMarkdownCount} wiki page nodes, found ${pageNodes.length}`,
  );

  const ids = new Set();
  for (const node of atlas.nodes) {
    assert(typeof node.id === "string" && node.id.length > 0, "node id is required");
    assert(!ids.has(node.id), `duplicate node id: ${node.id}`);
    ids.add(node.id);
    assert(typeof node.title === "string" && node.title.length > 0, `${node.id} title is required`);
    assert(typeof node.type === "string" && node.type.length > 0, `${node.id} type is required`);
    assert(layerIds.has(node.layer), `${node.id} has unknown layer: ${node.layer}`);
    assert(groupIds.has(node.group), `${node.id} has unknown group: ${node.group}`);
    assert(Array.isArray(node.tags), `${node.id} tags must be an array`);
    assert(Array.isArray(node.sourcePaths), `${node.id} sourcePaths must be an array`);
    assert(typeof node.sourceCount === "number", `${node.id} sourceCount must be a number`);
    assert(typeof node.renderPath === "string" && node.renderPath.length > 0, `${node.id} renderPath missing`);
    assert(typeof node.markdownPreview === "string", `${node.id} markdownPreview must be a string`);
    assert(typeof node.contentMarkdown === "string", `${node.id} contentMarkdown must be a string`);
    assert(Array.isArray(node.headings), `${node.id} headings must be an array`);

    if (node.kind === "wiki_page") {
      assert(
        node.renderPath.startsWith("?L=3&node="),
        `${node.id} wiki renderPath must route to L=3`,
      );
      assert(
        typeof node.obsidianUri === "string" && node.obsidianUri.startsWith("obsidian://open?"),
        `${node.id} obsidianUri missing`,
      );
      assert(
        decodeURIComponent(node.obsidianUri).includes(node.obsidianPath),
        `${node.id} obsidianUri does not encode the page path`,
      );
    }
  }

  if (uncategorized.length > 0) {
    console.warn("Uncategorized atlas nodes:");
    for (const node of uncategorized) {
      console.warn(`- ${node.id}: ${node.title}`);
    }
  }

  console.log(
    `Atlas valid: ${pageNodes.length} wiki pages, ${atlas.nodes.length - pageNodes.length} derived nodes, ${uncategorized.length} uncategorized.`,
  );
}

async function assertReadableDirectory(dirPath, label) {
  const stats = await stat(dirPath);
  assert(stats.isDirectory(), `${label} is not a directory: ${dirPath}`);
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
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
  return files.sort();
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
