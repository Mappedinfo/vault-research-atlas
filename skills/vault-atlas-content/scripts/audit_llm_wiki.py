#!/usr/bin/env python3
"""Audit an LLM Wiki folder for atlas-ready metadata."""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any


SKIP_SOURCE_TYPES = {"llm_wiki_index", "llm_wiki_log", "index", "log"}
DEFAULT_PAGE_TYPES = {"source_digest", "concept", "synthesis", "overview", "workflow", "output"}
LOG_HEADING_RE = re.compile(
    r"^## \[\d{4}-\d{2}-\d{2}\] "
    r"(ingest|query|lint|maintenance|schema|output|init) \| .+"
)


def main() -> int:
    args = parse_args()
    wiki_root = args.wiki_root.resolve()
    if not wiki_root.is_dir():
        print(f"error: wiki root is not a directory: {wiki_root}", file=sys.stderr)
        return 2

    allowed_layers, allowed_groups = read_layer_config(args.layers_config)
    findings: list[str] = []
    warnings: list[str] = []
    type_counts: Counter[str] = Counter()
    status_counts: Counter[str] = Counter()
    markdown_files = sorted(wiki_root.rglob("*.md"))
    markdown_rel_paths = {file_path.relative_to(wiki_root).as_posix() for file_path in markdown_files}

    for required_file in ("index.md", "log.md"):
        if required_file not in markdown_rel_paths:
            findings.append(f"{required_file}: missing required LLM Wiki operations file")

    for file_path in markdown_files:
        rel_path = file_path.relative_to(wiki_root).as_posix()
        text = file_path.read_text(encoding="utf-8")
        frontmatter, body = split_frontmatter(text)
        if frontmatter is None:
            findings.append(f"{rel_path}: missing YAML frontmatter")
            continue

        page_type = str(frontmatter.get("type") or infer_type(rel_path))
        type_counts[page_type] += 1
        status_counts[str(frontmatter.get("status") or "missing")] += 1

        if page_type not in DEFAULT_PAGE_TYPES and page_type not in SKIP_SOURCE_TYPES:
            findings.append(f"{rel_path}: nonstandard type '{page_type}'")

        source_paths = as_string_list(frontmatter.get("source_paths"))
        if page_type not in SKIP_SOURCE_TYPES and not source_paths:
            findings.append(f"{rel_path}: missing source_paths")

        atlas_layer = frontmatter.get("atlas_layer")
        atlas_group = frontmatter.get("atlas_group")
        if atlas_layer and allowed_layers and str(atlas_layer) not in allowed_layers:
            findings.append(f"{rel_path}: unknown atlas_layer '{atlas_layer}'")
        if atlas_group and allowed_groups and str(atlas_group) not in allowed_groups:
            findings.append(f"{rel_path}: unknown atlas_group '{atlas_group}'")

        if not frontmatter.get("atlas_summary") and page_type not in SKIP_SOURCE_TYPES:
            first_paragraph = first_readable_paragraph(body)
            if len(first_paragraph) > 240:
                findings.append(f"{rel_path}: missing atlas_summary and first paragraph is long")

        if rel_path == "log.md":
            check_log_headings(body, findings, warnings, strict=args.strict_log_headings)

    print(
        json.dumps(
            {
                "ok": len(findings) == 0,
                "wikiRoot": wiki_root.as_posix(),
                "markdownFiles": len(markdown_files),
                "pageTypes": dict(sorted(type_counts.items())),
                "statuses": dict(sorted(status_counts.items())),
                "warnings": warnings,
                "findings": findings,
            },
            indent=2,
            ensure_ascii=False,
        )
    )
    return 0 if not findings else 1


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wiki_root", type=Path, help="Path to the _llm_wiki folder")
    parser.add_argument(
        "--layers-config",
        type=Path,
        help="Optional config/atlas.layers.json file used to validate atlas_layer and atlas_group",
    )
    parser.add_argument(
        "--strict-log-headings",
        action="store_true",
        help="Fail when log entries do not use '## [YYYY-MM-DD] operation | title' headings",
    )
    return parser.parse_args()


def read_layer_config(config_path: Path | None) -> tuple[set[str], set[str]]:
    if not config_path:
        return set(), set()
    data = json.loads(config_path.read_text(encoding="utf-8"))
    layers = {str(layer["id"]) for layer in data.get("layers", []) if "id" in layer}
    groups = {str(group["id"]) for group in data.get("groups", []) if "id" in group}
    return layers, groups


def split_frontmatter(text: str) -> tuple[dict[str, Any] | None, str]:
    if not text.startswith("---\n"):
        return None, text
    end = text.find("\n---", 4)
    if end == -1:
        return None, text
    yaml_text = text[4:end]
    body = text[end + 5 :].lstrip("\n")
    return parse_simple_yaml(yaml_text), body


def parse_simple_yaml(yaml_text: str) -> dict[str, Any]:
    out: dict[str, Any] = {}
    current_list_key: str | None = None

    for raw_line in yaml_text.splitlines():
        if not raw_line.strip():
            continue

        list_match = re.match(r"^\s*-\s+(.*)$", raw_line)
        if list_match and current_list_key:
            out[current_list_key].append(parse_scalar(list_match.group(1)))
            continue

        key_match = re.match(r"^([A-Za-z0-9_-]+):(?:\s*(.*))?$", raw_line)
        if not key_match:
            current_list_key = None
            continue

        key = key_match.group(1)
        raw_value = key_match.group(2) or ""
        if raw_value.strip() == "":
            out[key] = []
            current_list_key = key
        else:
            out[key] = parse_scalar(raw_value)
            current_list_key = None

    return out


def parse_scalar(value: str) -> Any:
    trimmed = value.strip()
    if not trimmed:
        return ""
    if (trimmed.startswith('"') and trimmed.endswith('"')) or (
        trimmed.startswith("'") and trimmed.endswith("'")
    ):
        return trimmed[1:-1]
    if re.match(r"^-?\d+$", trimmed):
        return int(trimmed)
    return trimmed


def as_string_list(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(item) for item in value]
    return []


def infer_type(rel_path: str) -> str:
    if rel_path == "index.md":
        return "llm_wiki_index"
    if rel_path == "log.md":
        return "llm_wiki_log"
    if rel_path.startswith("sources/"):
        return "source_digest"
    if rel_path.startswith("concepts/"):
        return "concept"
    if rel_path.startswith("synthesis/"):
        return "synthesis"
    if rel_path.startswith("overviews/"):
        return "overview"
    if rel_path.startswith("workflows/"):
        return "workflow"
    if rel_path.startswith("outputs/"):
        return "output"
    return "llm_wiki_page"


def check_log_headings(
    body: str,
    findings: list[str],
    warnings: list[str],
    *,
    strict: bool,
) -> None:
    headings = [line.strip() for line in body.splitlines() if line.startswith("## ")]
    if not headings:
        warnings.append("log.md: no dated operation headings found")
        return

    for heading in headings:
        if LOG_HEADING_RE.match(heading):
            continue
        message = f"log.md: nonstandard log heading '{heading}'"
        if strict:
            findings.append(message)
        else:
            warnings.append(message)


def first_readable_paragraph(markdown: str) -> str:
    without_fences = re.sub(r"```[\s\S]*?```", "\n", markdown)
    for block in re.split(r"\n{2,}", without_fences):
        trimmed = " ".join(block.strip().split())
        if trimmed and not re.match(r"^(#|\||-|>|\d+\.|\[)", trimmed):
            return trimmed
    return ""


if __name__ == "__main__":
    raise SystemExit(main())
