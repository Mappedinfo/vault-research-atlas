# Reading Page Patterns

Reading pages are AI-authored Markdown pages intended for a person to read. They should have a clear title, a short orientation, and sections that expose judgment and uncertainty.

Do not produce a Reading page by auto-concatenating source Markdown. Read the sources, decide what matters, and write a new page with source boundaries preserved in frontmatter.

## Source Digest Pattern

Use for `type: source_digest`.

Recommended sections:

```markdown
# Source title or digest title

## What This Source Says

## Usable Claims

## Evidence Level

## Gaps And Caveats

## How It Should Feed The Wiki
```

Good source digests separate source claims from the AI's interpretation. If a source is speculative, outdated, promotional, or incomplete, say so directly.

## Concept Pattern

Use for `type: concept`.

Recommended sections:

```markdown
# Concept name

## Working Definition

## Boundaries

## Common Traps

## Related Ideas

## Source Basis

## When To Use This Concept
```

Good concept pages reduce ambiguity. They should explain what the concept is not, because boundaries often matter more than a broad definition.

## Synthesis Pattern

Use for `type: synthesis`.

Recommended sections:

```markdown
# Synthesis title

## One-sentence Synthesis

## Comparison

## Route Or Argument

## Judgment

## Uncertainty

## Next Reading Or Action
```

Good synthesis pages make a judgment without pretending that all sources are equally strong. Use tables when comparing sources, methods, concepts, or decisions.

## Overview Pattern

Use for `type: overview`.

Recommended sections:

```markdown
# Theme or project area

## Why This Area Exists

## Core Questions

## Reading Route

## Key Concepts

## Current State

## Open Work
```

Good overview pages are entry points. They should help a reader decide which concepts, digests, and synthesis pages to open next.

## Workflow Pattern

Use for `type: workflow`.

Recommended sections:

```markdown
# Workflow name

## Purpose

## Inputs

## Steps

## Checks

## Failure Modes

## When To Update This Workflow
```

Good workflow pages make future AI sessions repeatable. They should say what to read, what to write, what to validate, and when to stop.

## Output Pattern

Use for `type: output`.

Recommended sections:

```markdown
# Output title

## Audience

## Main Claim

## Source Basis

## Reusable Shape

## Next Version
```

Good output pages are ready to share or adapt. They should still preserve source paths so the evidence can be audited.

## Writing Quality Rules

- Start with the point, then explain.
- Use headings that can become a useful page outline.
- Use tables for comparisons, not for everything.
- Keep lists parallel and short enough to scan.
- Mark weak claims as weak.
- Move background detail into source digests when a synthesis page becomes too long.
- Keep `atlas_summary` shorter than the first prose paragraph.
