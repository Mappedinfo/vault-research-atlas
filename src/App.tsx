import {
  ArrowLeft,
  BookOpen,
  Database,
  ExternalLink,
  FileText,
  Layers3,
  Map as MapIcon,
  Network,
  PanelTop,
  Route,
  SlidersHorizontal,
  Target,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { AtlasData, AtlasGroup, AtlasHeading, AtlasLayer, AtlasNode, RouteState } from "./types";

const layerIcons = {
  raw_sources: Database,
  llm_wiki: BookOpen,
  knowledge_spine: Target,
  methods_concepts_workflows: SlidersHorizontal,
  outputs: FileText,
};

function parseRoute(): RouteState {
  const params = new URLSearchParams(window.location.search);
  const level = params.get("L");
  return {
    level: level === "2" || level === "3" ? level : "1",
    group: params.get("group") || undefined,
    node: params.get("node") || undefined,
  };
}

function pushRoute(next: RouteState) {
  const params = new URLSearchParams();
  params.set("L", next.level);
  if (next.group) {
    params.set("group", next.group);
  }
  if (next.node) {
    params.set("node", next.node);
  }
  const url = `${window.location.pathname}?${params.toString()}`;
  window.history.pushState({}, "", url);
}

export default function App() {
  const [atlas, setAtlas] = useState<AtlasData | null>(null);
  const [route, setRoute] = useState<RouteState>(() => parseRoute());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}atlas.json`)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Unable to load atlas.json (${response.status})`);
        }
        return response.json() as Promise<AtlasData>;
      })
      .then(setAtlas)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (next: RouteState) => {
    pushRoute(next);
    setRoute(next);
  };

  if (error) {
    return <ShellError message={error} />;
  }

  if (!atlas) {
    return <ShellLoading />;
  }

  const groupsById = indexById(atlas.groups);
  const layersById = indexById(atlas.layers);
  const defaultGroup = chooseDefaultGroup(atlas);
  const selectedGroup = route.group ? groupsById.get(route.group) : undefined;
  const selectedNode = route.node ? atlas.nodes.find((node) => node.id === route.node) : undefined;

  return (
    <main className="app-shell">
      <TopBar atlas={atlas} route={route} defaultGroup={defaultGroup} navigate={navigate} />
      {route.level === "3" ? (
        <NodeDetail
          atlas={atlas}
          node={selectedNode}
          group={selectedNode ? groupsById.get(selectedNode.group) : undefined}
          layer={selectedNode ? layersById.get(selectedNode.layer) : undefined}
          navigate={navigate}
        />
      ) : route.level === "2" ? (
        <GroupFocus atlas={atlas} group={selectedGroup} navigate={navigate} />
      ) : (
        <AtlasOverview atlas={atlas} navigate={navigate} />
      )}
    </main>
  );
}

function ShellLoading() {
  return (
    <main className="app-shell">
      <div className="state-panel">
        <Layers3 aria-hidden="true" />
        <span>Loading atlas</span>
      </div>
    </main>
  );
}

function ShellError({ message }: { message: string }) {
  return (
    <main className="app-shell">
      <div className="state-panel state-panel-error">
        <Network aria-hidden="true" />
        <span>{message}</span>
      </div>
    </main>
  );
}

function TopBar({
  atlas,
  route,
  defaultGroup,
  navigate,
}: {
  atlas: AtlasData;
  route: RouteState;
  defaultGroup?: AtlasGroup;
  navigate: (next: RouteState) => void;
}) {
  return (
    <header className="top-bar">
      <div className="brand-lockup">
        <MapIcon size={22} aria-hidden="true" />
        <div>
          <h1>Vault Research Atlas</h1>
          <div className="pipeline" aria-label="atlas architecture">
            {atlas.meta.architecture.map((step, index) => (
              <span key={step}>
                {index > 0 ? " -> " : ""}
                {step}
              </span>
            ))}
          </div>
        </div>
      </div>
      <nav className="level-tabs" aria-label="atlas levels">
        <button
          className={route.level === "1" ? "active" : ""}
          onClick={() => navigate({ level: "1" })}
          type="button"
        >
          <Layers3 size={16} aria-hidden="true" />
          L=1
        </button>
        <button
          className={route.level === "2" ? "active" : ""}
          onClick={() => navigate({ level: "2", group: route.group || defaultGroup?.id })}
          type="button"
        >
          <PanelTop size={16} aria-hidden="true" />
          L=2
        </button>
        <button
          className={route.level === "3" ? "active" : ""}
          onClick={() => {
            const firstWikiNode = atlas.nodes.find((node) => node.kind === "wiki_page");
            if (firstWikiNode) {
              navigate({ level: "3", node: firstWikiNode.id });
            }
          }}
          type="button"
        >
          <FileText size={16} aria-hidden="true" />
          L=3
        </button>
      </nav>
      <div className="meta-strip">
        <span>{atlas.meta.pageNodeCount} wiki pages</span>
        <span>{atlas.meta.rawSourceClusterCount} raw clusters</span>
        <span>{formatDate(atlas.generatedAt)}</span>
      </div>
    </header>
  );
}

function AtlasOverview({
  atlas,
  navigate,
}: {
  atlas: AtlasData;
  navigate: (next: RouteState) => void;
}) {
  const groups = atlas.groups.filter((group) =>
    atlas.nodes.some((node) => node.group === group.id && group.id !== "source_provenance"),
  );

  return (
    <div className="atlas-layout">
      <aside className="group-rail" aria-label="theme groups">
        {groups.map((group) => (
          <GroupButton
            key={group.id}
            group={group}
            count={atlas.nodes.filter((node) => node.group === group.id).length}
            onClick={() => navigate({ level: "2", group: group.id })}
          />
        ))}
      </aside>
      <section className="layer-stack" aria-label="atlas layers">
        {atlas.layers.map((layer) => (
          <LayerBand
            key={layer.id}
            layer={layer}
            nodes={atlas.nodes.filter((node) => node.layer === layer.id)}
            atlas={atlas}
            navigate={navigate}
          />
        ))}
      </section>
    </div>
  );
}

function GroupFocus({
  atlas,
  group,
  navigate,
}: {
  atlas: AtlasData;
  group?: AtlasGroup;
  navigate: (next: RouteState) => void;
}) {
  const activeGroup = group || chooseDefaultGroup(atlas) || atlas.groups[0];
  const groupNodes = atlas.nodes.filter((node) => node.group === activeGroup.id);

  return (
    <section className="focus-view">
      <div className="view-toolbar">
        <button className="text-button" onClick={() => navigate({ level: "1" })} type="button">
          <ArrowLeft size={16} aria-hidden="true" />
          L=1
        </button>
        <div className="focus-title" style={{ "--accent": activeGroup.accent } as CSSProperties}>
          <span>{activeGroup.title}</span>
          <small>{groupNodes.length} nodes</small>
        </div>
      </div>

      <div className="focus-grid">
        {atlas.layers.map((layer) => (
          <LayerColumn
            key={layer.id}
            layer={layer}
            nodes={groupNodes.filter((node) => node.layer === layer.id)}
            atlas={atlas}
            navigate={navigate}
          />
        ))}
      </div>
    </section>
  );
}

function NodeDetail({
  atlas,
  node,
  group,
  layer,
  navigate,
}: {
  atlas: AtlasData;
  node?: AtlasNode;
  group?: AtlasGroup;
  layer?: AtlasLayer;
  navigate: (next: RouteState) => void;
}) {
  const articleMarkdown = useMemo(
    () => (node ? stripLeadingTitle(node.contentMarkdown || node.markdownPreview || node.summary, node.title) : ""),
    [node],
  );
  const headings = useMemo(() => {
    if (!node) {
      return [];
    }
    return node.headings.length > 0
      ? stripLeadingTitleHeading(node.headings, node.title)
      : extractMarkdownHeadings(articleMarkdown);
  }, [articleMarkdown, node]);
  const relatedNodes = useMemo(
    () =>
      node?.relatedNodeIds
        ?.map((id) => atlas.nodes.find((candidate) => candidate.id === id))
        .filter(isNode) || [],
    [atlas.nodes, node],
  );

  if (!node) {
    return (
      <section className="focus-view">
        <div className="view-toolbar">
          <button className="text-button" onClick={() => navigate({ level: "1" })} type="button">
            <ArrowLeft size={16} aria-hidden="true" />
            L=1
          </button>
        </div>
        <div className="state-panel">
          <FileText aria-hidden="true" />
          <span>Node not found</span>
        </div>
      </section>
    );
  }

  return (
    <article className="detail-view">
      <div className="view-toolbar">
        <button
          className="text-button"
          onClick={() => navigate({ level: "2", group: node.group })}
          type="button"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {group?.title || "Group"}
        </button>
        <div className="detail-actions">
          {node.obsidianUri ? (
            <a className="text-button" href={node.obsidianUri} title="Open in Obsidian">
              <ExternalLink size={16} aria-hidden="true" />
              Obsidian
            </a>
          ) : null}
        </div>
      </div>

      <header className="detail-head" style={{ "--accent": layer?.accent || group?.accent } as CSSProperties}>
        <div className="type-line">
          <span>{layer?.title || node.layer}</span>
          <span>{group?.title || node.group}</span>
          <span>{node.type}</span>
          <span>{node.status}</span>
        </div>
        <h2>{node.title}</h2>
        <p>{node.summary}</p>
      </header>

      <div className="detail-body">
        <aside className="reading-outline" aria-label="Reading outline">
          <h3>Outline</h3>
          {headings.length > 0 ? (
            <nav>
              {headings.map((heading) => (
                <a
                  key={`${heading.id}-${heading.text}`}
                  className={`depth-${Math.min(heading.depth, 4)}`}
                  href={`#${heading.id}`}
                >
                  {heading.text}
                </a>
              ))}
            </nav>
          ) : (
            <span className="muted">No headings</span>
          )}
        </aside>

        <section className="reading-article" aria-label="Reading page">
          <MarkdownReading markdown={articleMarkdown} atlas={atlas} />
        </section>

        <aside className="source-panel evidence-panel" aria-label="Evidence boundary">
          <h3>Evidence</h3>
          <dl className="evidence-grid">
            <div>
              <dt>Status</dt>
              <dd>{node.status || "unknown"}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{node.updated || "n/a"}</dd>
            </div>
            <div>
              <dt>Source Count</dt>
              <dd>{node.sourceCount}</dd>
            </div>
            <div>
              <dt>Obsidian Path</dt>
              <dd title={node.obsidianPath}>{node.obsidianPath || "n/a"}</dd>
            </div>
          </dl>

          {node.obsidianUri ? (
            <a className="evidence-link" href={node.obsidianUri} title="Open in Obsidian">
              <ExternalLink size={15} aria-hidden="true" />
              Open in Obsidian
            </a>
          ) : null}

          <h3>Tags</h3>
          <div className="tag-list">
            {node.tags.length > 0 ? node.tags.map((tag) => <span key={tag}>{tag}</span>) : <span className="muted">No tags</span>}
          </div>

          <h3>Source Paths</h3>
          <div className="source-list">
            {node.sourcePaths.length > 0 ? (
              node.sourcePaths.slice(0, 18).map((sourcePath) => (
                <code key={sourcePath} title={sourcePath}>
                  {sourcePath}
                </code>
              ))
            ) : (
              <span className="muted">No source paths</span>
            )}
          </div>
          {relatedNodes.length > 0 ? (
            <>
              <h3>Wiki Pages</h3>
              <div className="related-list">
                {relatedNodes.map((related) => (
                  <button
                    key={related.id}
                    type="button"
                    onClick={() => navigate({ level: "3", node: related.id })}
                  >
                    {related.title}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </article>
  );
}

function LayerBand({
  layer,
  nodes,
  atlas,
  navigate,
}: {
  layer: AtlasLayer;
  nodes: AtlasNode[];
  atlas: AtlasData;
  navigate: (next: RouteState) => void;
}) {
  const Icon = layerIcons[layer.id as keyof typeof layerIcons] || Layers3;

  return (
    <section className="layer-band" style={{ "--accent": layer.accent } as CSSProperties}>
      <div className="layer-label">
        <Icon size={18} aria-hidden="true" />
        <div>
          <h2>{layer.title}</h2>
          <p>{layer.description}</p>
        </div>
        <span>{nodes.length}</span>
      </div>
      <div className="node-grid">
        {nodes.length > 0 ? (
          nodes.map((node) => (
            <NodeCard
              key={node.id}
              node={node}
              group={atlas.groups.find((candidate) => candidate.id === node.group)}
              onOpen={() =>
                node.kind === "wiki_page"
                  ? navigate({ level: "3", node: node.id })
                  : navigate({ level: "3", node: node.id })
              }
            />
          ))
        ) : (
          <div className="empty-slot">No mapped nodes yet</div>
        )}
      </div>
    </section>
  );
}

function LayerColumn({
  layer,
  nodes,
  atlas,
  navigate,
}: {
  layer: AtlasLayer;
  nodes: AtlasNode[];
  atlas: AtlasData;
  navigate: (next: RouteState) => void;
}) {
  return (
    <section className="layer-column" style={{ "--accent": layer.accent } as CSSProperties}>
      <div className="column-head">
        <span>{layer.shortTitle}</span>
        <small>{nodes.length}</small>
      </div>
      <div className="column-nodes">
        {nodes.length > 0 ? (
          nodes.map((node) => (
            <NodeCard
              key={node.id}
              node={node}
              group={atlas.groups.find((candidate) => candidate.id === node.group)}
              compact
              onOpen={() => navigate({ level: "3", node: node.id })}
            />
          ))
        ) : (
          <div className="empty-slot">Empty</div>
        )}
      </div>
    </section>
  );
}

function NodeCard({
  node,
  group,
  compact = false,
  onOpen,
}: {
  node: AtlasNode;
  group?: AtlasGroup;
  compact?: boolean;
  onOpen: () => void;
}) {
  return (
    <article
      className={`node-card ${compact ? "compact" : ""}`}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      role="button"
      tabIndex={0}
      style={{ "--group": group?.accent || "#76706A" } as CSSProperties}
    >
      <div className="node-meta">
        <span>{node.type.replace(/_/g, " ")}</span>
        <span>{node.sourceCount} src</span>
      </div>
      <h3>{node.title}</h3>
      {!compact ? <p>{node.summary}</p> : null}
      <footer>
        <span>{group?.title || node.group}</span>
        {node.obsidianUri ? (
          <a
            href={node.obsidianUri}
            title="Open in Obsidian"
            aria-label={`Open ${node.title} in Obsidian`}
            onClick={(event) => event.stopPropagation()}
          >
            <ExternalLink size={15} aria-hidden="true" />
          </a>
        ) : null}
      </footer>
    </article>
  );
}

function GroupButton({
  group,
  count,
  onClick,
}: {
  group: AtlasGroup;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      className="group-button"
      onClick={onClick}
      style={{ "--accent": group.accent } as CSSProperties}
      type="button"
    >
      <Route size={16} aria-hidden="true" />
      <span>{group.title}</span>
      <small>{count}</small>
    </button>
  );
}

function MarkdownReading({ markdown, atlas }: { markdown: string; atlas: AtlasData }) {
  const renderedMarkdown = useMemo(() => expandObsidianLinks(markdown, atlas), [atlas, markdown]);
  const components = useMemo<Components>(() => {
    const counts = new Map<string, number>();

    return {
      h1: ({ children, node: _node, ...props }) => (
        <h1 id={uniqueHeadingId(childrenToText(children), counts)} {...props}>
          {children}
        </h1>
      ),
      h2: ({ children, node: _node, ...props }) => (
        <h2 id={uniqueHeadingId(childrenToText(children), counts)} {...props}>
          {children}
        </h2>
      ),
      h3: ({ children, node: _node, ...props }) => (
        <h3 id={uniqueHeadingId(childrenToText(children), counts)} {...props}>
          {children}
        </h3>
      ),
      h4: ({ children, node: _node, ...props }) => (
        <h4 id={uniqueHeadingId(childrenToText(children), counts)} {...props}>
          {children}
        </h4>
      ),
      a: ({ href, children, node: _node, ...props }) => {
        const external = Boolean(href && /^https?:\/\//i.test(href));
        return (
          <a
            href={href}
            rel={external ? "noreferrer" : undefined}
            target={external ? "_blank" : undefined}
            {...props}
          >
            {children}
          </a>
        );
      },
    };
  }, [renderedMarkdown]);

  return (
    <div className="markdown-reading">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {renderedMarkdown || "_No AI-authored reading content yet._"}
      </ReactMarkdown>
    </div>
  );
}

function indexById<T extends { id: string }>(items: T[]) {
  return new Map(items.map((item) => [item.id, item]));
}

function stripLeadingTitle(markdown: string, title: string) {
  const lines = markdown.split(/\r?\n/);
  const firstContentLine = lines.findIndex((line) => line.trim().length > 0);
  if (firstContentLine === -1) {
    return markdown;
  }

  const match = lines[firstContentLine].match(/^#\s+(.+?)\s*#*$/);
  if (!match || cleanInlineText(match[1]) !== cleanInlineText(title)) {
    return markdown;
  }

  const nextLines = lines.slice(firstContentLine + 1);
  while (nextLines[0]?.trim() === "") {
    nextLines.shift();
  }
  return nextLines.join("\n");
}

function expandObsidianLinks(markdown: string, atlas: AtlasData) {
  const nodeByWikiKey = new Map(atlas.nodes.map((node) => [node.wikiKey, node]));
  return markdown.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_match, rawTarget: string, rawLabel?: string) => {
    const target = normalizeWikiTarget(rawTarget);
    const label = rawLabel || rawTarget.split("/").pop()?.replace(/\.md$/, "") || rawTarget;
    const node = nodeByWikiKey.get(target);
    if (!node || node.kind !== "wiki_page") {
      return label;
    }
    return `[${label}](${node.renderPath})`;
  });
}

function normalizeWikiTarget(value: string) {
  return value
    .replace(/^_llm_wiki\//, "")
    .replace(/\.md$/, "")
    .replace(/^\/+/, "");
}

function stripLeadingTitleHeading(headings: AtlasHeading[], title: string) {
  const [first, ...rest] = headings;
  if (first?.depth === 1 && cleanInlineText(first.text) === cleanInlineText(title)) {
    return rest.map((heading) => ({ ...heading, depth: Math.max(1, heading.depth - 1) }));
  }
  return headings;
}

function extractMarkdownHeadings(markdown: string): AtlasHeading[] {
  const counts = new Map<string, number>();
  const withoutFences = markdown.replace(/```[\s\S]*?```/g, "");
  return withoutFences
    .split(/\r?\n/)
    .map((line) => {
      const match = line.match(/^(#{1,4})\s+(.+?)\s*#*$/);
      if (!match) {
        return null;
      }
      const text = cleanInlineText(match[2]);
      return {
        id: uniqueHeadingId(text, counts),
        depth: match[1].length,
        text,
      };
    })
    .filter((heading): heading is AtlasHeading => Boolean(heading));
}

function uniqueHeadingId(text: string, counts: Map<string, number>) {
  const base = slugifyHeading(text);
  const count = counts.get(base) || 0;
  counts.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

function slugifyHeading(text: string) {
  const normalized = cleanInlineText(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "section";
}

function childrenToText(children: ReactNode): string {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(childrenToText).join("");
  }
  return "";
}

function cleanInlineText(value: string) {
  return value
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[`*_#]/g, "")
    .trim();
}

function chooseDefaultGroup(atlas: AtlasData) {
  const contentGroup = atlas.groups.find((group) =>
    atlas.nodes.some(
      (node) =>
        node.group === group.id &&
        group.id !== "source_provenance" &&
        group.id !== "wiki_operations",
    ),
  );
  if (contentGroup) {
    return contentGroup;
  }
  return atlas.groups.find((group) =>
    atlas.nodes.some((node) => node.group === group.id && group.id !== "source_provenance"),
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function isNode(value: AtlasNode | undefined): value is AtlasNode {
  return Boolean(value);
}
