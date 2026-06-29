export interface AtlasLayer {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
}

export interface AtlasGroup {
  id: string;
  title: string;
  description: string;
  accent: string;
}

export interface AtlasHeading {
  id: string;
  depth: number;
  text: string;
}

export interface AtlasNode {
  id: string;
  kind: "wiki_page" | "raw_cluster";
  title: string;
  type: string;
  status: string;
  layer: string;
  group: string;
  atlasOrder?: number;
  tags: string[];
  sourceCount: number;
  updated: string;
  summary: string;
  obsidianPath: string;
  obsidianUri: string;
  renderPath: string;
  sourcePaths: string[];
  wikiPath: string;
  wikiKey: string;
  aliases: string[];
  markdownPreview: string;
  contentMarkdown: string;
  headings: AtlasHeading[];
  relatedNodeIds?: string[];
}

export interface AtlasMeta {
  title: string;
  architecture: string[];
  vaultName: string;
  vaultRoot: string;
  wikiRoot: string;
  pageNodeCount: number;
  rawSourceClusterCount: number;
  uncategorizedCount: number;
}

export interface AtlasData {
  schemaVersion: number;
  generatedAt: string;
  meta: AtlasMeta;
  layers: AtlasLayer[];
  groups: AtlasGroup[];
  nodes: AtlasNode[];
  edges: unknown[];
}

export interface RouteState {
  level: "1" | "2" | "3";
  group?: string;
  node?: string;
}
