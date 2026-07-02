# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Repository Is

A library of generative AI prompts and Claude/Copilot skills — Markdown files with YAML frontmatter, validated by dependency-free scripts. There is no build step and no application code. Automation uses only Bash and Node.js built-ins; do not introduce external dependencies.

See also `AGENTS.md` (agent-specific instructions) and `CONTRIBUTING.md` (detailed quality checklists and versioning rules).

## Commands

```bash
# Validate everything (prompts + skills) — run before committing
tests/validate-all.sh

# Validate a single prompt or skill
tests/validate-prompt.sh prompts/<category>/<name>.md
tests/validate-skill.sh skills/updated-skills/<name>/SKILL.md

# Scaffold new content
scripts/new-prompt.sh <category> <name>     # e.g. scripts/new-prompt.sh coding debug-error
scripts/new-skill.sh <skill-name>

# Regenerate the catalog after adding/renaming prompts or skills
scripts/generate-index.sh

# Search prompts and skills
scripts/search-prompts.sh
```

Known caveat: `tests/validate-all.sh` validates every `.md` under `prompts/` except `_template.md` and `INDEX.md`, so `prompts/JUDGE_REPORT.md` (a report, not a prompt) currently fails the batch run. Don't "fix" it by adding prompt frontmatter to it.

## Structure

- `prompts/<category>/*.md` — prompts grouped by use case (`coding/`, `writing/`, `analysis/`, `coaching/`). The `use_case` frontmatter field must match the directory name. Template: `prompts/_template.md`. Catalog: `prompts/INDEX.md` (generated — regenerate, don't hand-edit wholesale).
- `skills/updated-skills/<name>/SKILL.md` — active skills covered by validation. `name` in frontmatter must match the directory name. Template: `skills/_template/SKILL.md`. Optional `references/` subdirectory for supporting files.
- `skills/aws-architect/` — a multi-skill suite (orchestrator `SKILL.md` plus sub-skills like `aws-discovery/`, `aws-diagrams/`). It lives outside `updated-skills/`, so `validate-all.sh` does **not** cover it.
- `*.skill` / `*.plugin` files (root and `skills/`) — binary ZIP archives, packaged skill/plugin bundles for distribution. Don't edit them as text; they are built from the corresponding source directories.
- `schema/` — frontmatter schemas (`prompt-schema.yaml`, `skill-schema.yaml`) that the Node validators in `tests/` enforce.
- `tests/example-runs/<prompt>/YYYY-MM-DD-<model>-<status>.md` — documented real test runs.
- `docs/MODEL_COMPATIBILITY.md` — model compatibility matrix; keep aligned with `tested_with` frontmatter.

## Conventions

### Prompts
- Required frontmatter: `title`, `description`, `use_case`, `models`, `tags`, `version`, `variables`, `examples`. Recommended: `created`/`updated`, `author`, `tested_with`, `quality_score`, `related_prompts`.
- Placeholders use `{{variable_name}}` and every placeholder used in the body must be declared in `variables` (with `name`, `required`, `type`, `note`).
- Versioning is SemVer: new prompts start at `0.1.0`; major = breaking variable/behavior changes, minor = guidance improvements, patch = typos/metadata. Every meaningful change bumps `version`, updates `updated`, and adds a `## Changelog` entry at the bottom of the file.
- New prompts start with `tested_with.status: experimental`; promote to `verified` after documented testing in `tests/example-runs/`.

### Skills
- Required frontmatter: `name` (lowercase, hyphens, must equal directory name) and `description` (must include trigger phrases so the skill is invoked correctly).
- Body sections: `## Process`, `## Output`, `## Standards`, plus a `## Changelog`.

### Repository rules
- Never delete prompts or skills. Deprecate instead: set `tested_with.status: deprecated` (prompts) or add a deprecation notice at the top, linking a replacement if one exists.
- After adding or renaming prompts/skills, regenerate `prompts/INDEX.md` with `scripts/generate-index.sh`.
- Line endings are LF; files are plain text (enforced via `.gitattributes`).

## Typical Change Workflow

1. Scaffold with `scripts/new-prompt.sh` or `scripts/new-skill.sh` (or copy the template manually).
2. Fill in frontmatter completely and write the body.
3. Validate the file, then run `tests/validate-all.sh`.
4. Regenerate the index with `scripts/generate-index.sh`.
5. For prompt updates: bump version, update `updated`, add changelog entry, and refresh `tested_with` if re-tested.
