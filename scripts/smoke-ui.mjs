import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.SMOKE_URL || "http://127.0.0.1:5173/";
const screenshotDir = process.env.SMOKE_SCREENSHOT_DIR || "/tmp/vault-atlas-smoke";
const atlas = JSON.parse(await readFile("public/atlas.json", "utf8"));
const focusGroup = chooseFocusGroup(atlas);
const focusNode = chooseFocusNode(atlas, focusGroup);
const nodeSourceExpectation = focusNode.sourcePaths.length > 0 ? 1 : 0;

const checks = [
  {
    name: "L1 desktop",
    path: "",
    viewport: { width: 1440, height: 950 },
    expect: { layerBands: atlas.layers.length, minCards: atlas.nodes.length, minBodyText: 500 },
  },
  {
    name: `L2 ${focusGroup.title} desktop`,
    path: `?L=2&group=${encodeURIComponent(focusGroup.id)}`,
    viewport: { width: 1440, height: 950 },
    expect: { layerColumns: atlas.layers.length, minCards: 1, minBodyText: 180 },
  },
  {
    name: `L3 ${focusNode.title} desktop`,
    path: `?L=3&node=${encodeURIComponent(focusNode.id)}`,
    viewport: { width: 1440, height: 950 },
    expect: {
      headingIncludes: focusNode.title,
      readingArticles: 1,
      minOutlineLinks: focusNode.headings?.length > 0 ? 1 : 0,
      minSourceCodes: nodeSourceExpectation,
      minBodyText: 500,
    },
  },
  {
    name: "L1 mobile",
    path: "?L=1",
    viewport: { width: 390, height: 840 },
    expect: { layerBands: atlas.layers.length, minCards: atlas.nodes.length, minBodyText: 500 },
  },
  {
    name: `L3 ${focusNode.title} mobile`,
    path: `?L=3&node=${encodeURIComponent(focusNode.id)}`,
    viewport: { width: 390, height: 840 },
    expect: {
      headingIncludes: focusNode.title,
      readingArticles: 1,
      minOutlineLinks: focusNode.headings?.length > 0 ? 1 : 0,
      minSourceCodes: nodeSourceExpectation,
      minBodyText: 500,
    },
  },
];

await mkdir(screenshotDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const consoleIssues = [];
const results = [];

try {
  for (const check of checks) {
    const page = await browser.newPage({ viewport: check.viewport });
    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleIssues.push({ check: check.name, type: message.type(), text: message.text() });
      }
    });
    page.on("pageerror", (error) => {
      consoleIssues.push({ check: check.name, type: "pageerror", text: error.message });
    });

    const url = new URL(check.path, baseUrl).toString();
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForSelector(".top-bar", { timeout: 10_000 });

    const metrics = await page.evaluate(() => ({
      title: document.querySelector("h1")?.textContent || "",
      heading: document.querySelector("h2")?.textContent || "",
      layerBands: document.querySelectorAll(".layer-band").length,
      layerColumns: document.querySelectorAll(".layer-column").length,
      nodeCards: document.querySelectorAll(".node-card").length,
      readingArticles: document.querySelectorAll(".reading-article").length,
      outlineLinks: document.querySelectorAll(".reading-outline a").length,
      rawWikiLinks: document.querySelector(".reading-article")?.textContent?.includes("[[") ? 1 : 0,
      sourceCodes: document.querySelectorAll(".source-list code").length,
      bodyTextLength: document.body.innerText.length,
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      hasErrorPanel: Boolean(document.querySelector(".state-panel-error")),
    }));

    const screenshotPath = path.join(screenshotDir, `${slug(check.name)}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    await page.close();

    results.push({
      ...check,
      screenshotPath,
      metrics,
      noHorizontalOverflow: metrics.scrollWidth <= metrics.clientWidth + 2,
    });
  }
} finally {
  await browser.close();
}

const failures = [];

for (const result of results) {
  const { metrics, expect } = result;
  if (metrics.hasErrorPanel) {
    failures.push(`${result.name}: rendered error panel`);
  }
  if (expect.minBodyText !== undefined && metrics.bodyTextLength < expect.minBodyText) {
    failures.push(`${result.name}: body text looks too small (${metrics.bodyTextLength})`);
  }
  if (!result.noHorizontalOverflow) {
    failures.push(
      `${result.name}: horizontal overflow (${metrics.scrollWidth}px > ${metrics.clientWidth}px)`,
    );
  }
  if (expect.layerBands !== undefined && metrics.layerBands !== expect.layerBands) {
    failures.push(`${result.name}: expected ${expect.layerBands} layer bands, found ${metrics.layerBands}`);
  }
  if (expect.layerColumns !== undefined && metrics.layerColumns !== expect.layerColumns) {
    failures.push(
      `${result.name}: expected ${expect.layerColumns} layer columns, found ${metrics.layerColumns}`,
    );
  }
  if (expect.minCards !== undefined && metrics.nodeCards < expect.minCards) {
    failures.push(`${result.name}: expected at least ${expect.minCards} node cards, found ${metrics.nodeCards}`);
  }
  if (expect.readingArticles !== undefined && metrics.readingArticles !== expect.readingArticles) {
    failures.push(
      `${result.name}: expected ${expect.readingArticles} reading article, found ${metrics.readingArticles}`,
    );
  }
  if (expect.minOutlineLinks !== undefined && metrics.outlineLinks < expect.minOutlineLinks) {
    failures.push(
      `${result.name}: expected at least ${expect.minOutlineLinks} outline links, found ${metrics.outlineLinks}`,
    );
  }
  if (metrics.rawWikiLinks > 0) {
    failures.push(`${result.name}: raw Obsidian wiki links are visible in the reading article`);
  }
  if (expect.minSourceCodes !== undefined && metrics.sourceCodes < expect.minSourceCodes) {
    failures.push(
      `${result.name}: expected at least ${expect.minSourceCodes} source path chips, found ${metrics.sourceCodes}`,
    );
  }
  if (expect.headingIncludes && !metrics.heading.includes(expect.headingIncludes)) {
    failures.push(`${result.name}: heading does not include ${expect.headingIncludes}`);
  }
}

for (const issue of consoleIssues) {
  failures.push(`${issue.check}: console ${issue.type}: ${issue.text}`);
}

console.log(
  JSON.stringify(
    {
      ok: failures.length === 0,
      baseUrl,
      screenshotDir,
      results: results.map((result) => ({
        name: result.name,
        screenshotPath: result.screenshotPath,
        metrics: result.metrics,
        noHorizontalOverflow: result.noHorizontalOverflow,
      })),
      failures,
    },
    null,
    2,
  ),
);

if (failures.length > 0) {
  process.exitCode = 1;
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function chooseFocusGroup(atlasData) {
  const contentGroup = atlasData.groups.find((candidate) =>
    atlasData.nodes.some(
      (node) =>
        node.group === candidate.id &&
        candidate.id !== "source_provenance" &&
        candidate.id !== "wiki_operations",
    ),
  );
  const fallbackGroup = atlasData.groups.find((candidate) =>
    atlasData.nodes.some(
      (node) => node.group === candidate.id && candidate.id !== "source_provenance",
    ),
  );
  const group = contentGroup || fallbackGroup;
  if (!group) {
    throw new Error("No focus group available in atlas.json");
  }
  return group;
}

function chooseFocusNode(atlasData, group) {
  const node =
    atlasData.nodes.find((candidate) => candidate.kind === "wiki_page" && candidate.group === group.id) ||
    atlasData.nodes.find((candidate) => candidate.kind === "wiki_page");
  if (!node) {
    throw new Error("No wiki page node available in atlas.json");
  }
  return node;
}
