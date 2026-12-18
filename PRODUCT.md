# JDS Figure

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Researchers and AI agents creating and refining scientific figures. Researchers use the local browser workspace to review plans, compare drafts, edit figures, give feedback, and inspect deliverables. AI agents use the host session and CLI to work on the same project files.

## Product Purpose

Turn research materials and questions into editable, evidence-based scientific figures and publication deliverables. Support the full workflow from research brief and figure planning through drafts, drawing, quality review, and delivery, while allowing users to revisit any stage.

## Positioning

A standalone agent skill, drawing engine, CLI, and local browser workspace share one on-disk research project. Editable SVG layers, Three.js scenes, and data plots can be combined while retaining sources, revision history, and recoverable project files. The tool can operate independently of DSH.

## Operating Context

- Runs locally in a research project, with the workspace served to a desktop browser on the loopback interface.
- Uses the host agent for AI work; the workspace does not start an independent chat model or require a separate account.
- Researchers and agents share plans, draft selections, comments, source materials, and figure state through saved project files. Feedback is read on the agent's next context check rather than waking an agent automatically.
- Provides Chinese and English interface text and figure examples.

## Capabilities and Constraints

- Organize materials and figure plans, compare drafts, edit layers and artboards, combine data and 3D content, check outputs, and export SVG, PDF, PNG, TIFF, and recoverable project packages.
- Store research project state in `.jds-figure/` and deliverables in `figures/`.
- Preserve editable text and vector lines, stable object identifiers, source provenance, and revision history.
- Distinguish measured data, simulations, inferences, schematics, and composition references. Teaching examples are not research evidence.
- Match the autonomy and review checkpoints requested by the user; default to continuing toward the requested outcome when no checkpoint is reserved.
- Keep rendering isolated from the everyday browser session. Use explicitly configured, installed, or separately supplied offline browsers rather than automatically downloading one.
- Apply journal and conference rules according to figure type and submission stage. Preserve the conference edition selected for the project. Automated checks supplement evidence review and inspection at actual publication size.
- Development uses Node.js 22.12 or newer, React, esbuild, and Three.js. Build with `npm run build`; the local workspace is served through `node scripts/jds-figure.mjs serve --project <research-project-directory>`.

## Brand Commitments

Preserve the existing JDS Figure / jds-figure product name and scientific terminology. Maintain Chinese and English support in the workspace.

## Evidence on Hand

- `README.md`: product overview, installation, operating model, development, and distribution.
- `SKILL.md` and `references/`: agent workflow, evidence handling, planning, figure editing, and delivery guidance.
- `studio/`: existing React workspace and figure editor.
- `templates/`: bilingual scientific figure examples, previews, source files, and guides; examples include simulated or computed data, with generative AI usage disclosed where applicable.
- `journals/` and `conferences/` contain indexed profiles and their schemas. Missing values and policy uncertainties remain explicit.
- `tests/`: existing engine, workflow, and planning checks.

## Product Principles

1. Keep scientific claims grounded in their actual sources and disclose example, simulated, inferred, or AI-generated content.
2. Preserve editability, reproducibility, and the ability to resume work from a saved project.
3. Keep researchers and agents working on the same durable project state.
4. Respect the user's requested autonomy and review checkpoints.
5. Judge deliverables with both automated checks and actual figure inspection.

## GitHub Pages

Run `npm run build:site` from the repository root to build the static project homepage in `site/`. The homepage includes an interactive optics example, a searchable collection of credited journal figure screenshots and a separate gallery of bilingual editable templates.
