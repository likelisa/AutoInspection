---
name: ft-design-v2
description: Use this skill when designing or implementing a personal finance terminal UI, especially when the work needs FT light-mode color rules, typography, radius, shadow, or scrolling conventions derived from Figma and documented in Markdown.
---

# FTDesignV2

## Overview

This skill packages FT personal finance terminal frontend design rules into a loadable skill for design-to-code work when Figma Dev Mode or MCP access is unavailable.

Use this skill for:
- finance terminal frontend UI implementation
- design token mapping
- component styling decisions
- color, radius, typography, shadow, and sticky-scroll behavior alignment

## Workflow

1. Read [references/ft-design-spec.md](references/ft-design-spec.md) for the canonical token and rule set.
2. Prefer existing project patterns and map them to the FT tokens instead of inventing a new system.
3. When implementing UI, preserve these defaults unless the user explicitly overrides them:
- light mode as the baseline
- cards at `8px` or below unless the local design system requires otherwise
- sticky top navigation, key info, global tabs, and table headers when the page structure matches the spec
4. When converting the spec into code, keep token names stable where practical. If the codebase already has another naming scheme, add a direct mapping comment or table in the changed file only when needed.

## Token Mapping Guidance

- Brand / sell actions: use the Primary scale.
- Buy / profit / rise / error prompts: use the Red scale as defined in the spec.
- Success / loss / fall states follow the source spec exactly, even where the financial semantics may differ from conventional UI systems.
- Container and component backgrounds should come from the light-mode token section before using raw colors directly.
- Text and icon hierarchy should use the `Font Gy` levels before introducing ad hoc opacity values.

## Reference Use

The detailed values live in [references/ft-design-spec.md](references/ft-design-spec.md). Load that file whenever the task needs exact hex values, radius sizes, type sizes, shadow CSS, or scroll behavior.

## Bundled Assets

- SVG library root: [assets/ft-finance-components](assets/ft-finance-components)
- Prefer the narrowest matching category before redrawing or approximating an asset.
- Foundation specs: [assets/ft-finance-components/foundations](assets/ft-finance-components/foundations)
- UI components: [assets/ft-finance-components/components](assets/ft-finance-components/components)
- Icon families: [assets/ft-finance-components/icons](assets/ft-finance-components/icons)
- Scroll / behavior diagrams: [assets/ft-finance-components/behavior/scroll](assets/ft-finance-components/behavior/scroll)
- Structural diagrams: [assets/ft-finance-components/diagrams/rectangles](assets/ft-finance-components/diagrams/rectangles)
