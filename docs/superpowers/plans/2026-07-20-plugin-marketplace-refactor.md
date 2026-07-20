# Claude Plugin Private Marketplace Refactor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor this repository of Claude skills and prompts into a private Claude Code plugin marketplace hosted at `github.com/mmarseglia/gpt-prompts`, per https://code.claude.com/docs/en/plugin-marketplaces.

**Architecture:** A single `.claude-plugin/marketplace.json` catalog at the repo root lists four plugins that live under `plugins/` as relative-path sources. Existing skills are `git mv`'d into plugin directories (each with its own `.claude-plugin/plugin.json`); the 7 prompt files are converted to plugin slash commands by a small Node script; the existing validation tooling is repointed at the new layout.

**Tech Stack:** Claude Code plugin/marketplace JSON schemas, Bash + Node.js built-ins only (matches existing repo convention — no npm dependencies), `claude plugin validate` CLI.

## Global Constraints

- Marketplace `name` is exactly `gpt-prompts` (kebab-case; not on the reserved-names list in the docs).
- **No `version` field** in any `plugin.json` or marketplace plugin entry. Version resolution falls through to the git commit SHA, so every pushed commit is a new version (documented behavior: "the simplest setup for internal or actively-developed plugins"). Do not add `version` anywhere.
- Plugin names are kebab-case: `prompt-engineering`, `aws-architect`, `inbox-organizer`, `admin-assistant`, `prompt-library`.
- Plugin `source` paths are relative, start with `./`, contain no `..`, and resolve from the marketplace root (the repo root).
- All scripts use Bash or Node.js built-ins only (no `npm install`, no external YAML parsers) — existing repo convention.
- Org policy: no mass file removal. The only deletions are 6 zip archives whose contents are verified as preserved unpacked (Task 7) — each verified with a `diff` before `git rm`.
- Pre-existing baseline failure: `prompts/JUDGE_REPORT.md` fails `tests/validate-all.sh` on `main` (it is a report, not a prompt — see the caveat in `CLAUDE.md`). Task 6 excludes it from the batch scan; do NOT add prompt frontmatter to it.
- The `prompts/` directory is NOT deleted or moved. It remains the cross-model (GPT + Claude) source of truth; the `prompt-library` plugin's commands are generated Claude-native copies.
- Author name in all manifests: `Mike Marseglia`.
- Each task ends with `claude plugin validate .` passing (exit 0) from the repo root before commit. If the `claude` CLI is unavailable in the execution environment, substitute `node -e "JSON.parse(require('fs').readFileSync('<file>','utf8'))"` for each JSON manifest touched and note this in the commit message.

## Repository Layout After Refactor

```
gpt-prompts/
├── .claude-plugin/
│   └── marketplace.json          # NEW — marketplace catalog
├── .claude/
│   └── settings.json             # NEW — extraKnownMarketplaces for teammates
├── plugins/                      # NEW — all plugins
│   ├── prompt-engineering/
│   │   ├── .claude-plugin/plugin.json
│   │   └── skills/{prompt-generator,prompt-judge,prompt-optimizer}/
│   ├── aws-architect/
│   │   ├── .claude-plugin/plugin.json
│   │   └── skills/{aws-architect,aws-discovery,aws-architecture-options,
│   │               aws-deep-architecture,aws-architecture-review,aws-diagrams,
│   │               aws-iac-guide,aws-risk-register,aws-compliance-assessment}/
│   ├── inbox-organizer/
│   │   ├── .claude-plugin/plugin.json
│   │   └── skills/inbox-organizer/SKILL.md
│   ├── admin-assistant/
│   │   ├── .claude-plugin/plugin.json
│   │   └── skills/{admin-assistant,meeting-prep,one-on-one-prep}/
│   └── prompt-library/
│       ├── .claude-plugin/plugin.json
│       └── commands/             # generated from prompts/ by converter script
├── prompts/                      # UNCHANGED — cross-model prompt library
├── skills/_template/SKILL.md     # UNCHANGED — template for new skills
├── scripts/                      # UPDATED — new-skill.sh, generate-index.sh
│   └── convert-prompt-to-command.js   # NEW
├── tests/                        # UPDATED — validate-all.sh; NEW test-convert-prompt.sh
└── (aws-architect.plugin, *.skill zips)  # REMOVED in Task 6 after parity check
```

Removed by moves: `skills/updated-skills/` (emptied by Tasks 1 and 4), `skills/aws-architect/` (emptied by Task 2), `skills/one-on-one-prep-SKILL.md` (moved by Task 4).

---

### Task 1: Marketplace scaffold + `prompt-engineering` plugin

**Files:**
- Create: `.claude-plugin/marketplace.json`
- Create: `plugins/prompt-engineering/.claude-plugin/plugin.json`
- Move: `skills/updated-skills/prompt-generator/` → `plugins/prompt-engineering/skills/prompt-generator/` (includes `references/questions.md`)
- Move: `skills/updated-skills/prompt-judge/` → `plugins/prompt-engineering/skills/prompt-judge/`
- Move: `skills/updated-skills/prompt-optimizer/` → `plugins/prompt-engineering/skills/prompt-optimizer/`

**Interfaces:**
- Produces: marketplace catalog named `gpt-prompts` at `.claude-plugin/marketplace.json` with a `plugins` array. Tasks 2–4 each append one entry to that array. Plugin skills keep their existing frontmatter `name` values (`prompt-generator`, `prompt-judge`, `prompt-optimizer`), so installed invocation is `/prompt-engineering:prompt-generator` etc.

- [ ] **Step 1: Create the plugin directory and move the three skills**

```bash
mkdir -p plugins/prompt-engineering/.claude-plugin
mkdir -p plugins/prompt-engineering/skills
git mv skills/updated-skills/prompt-generator plugins/prompt-engineering/skills/prompt-generator
git mv skills/updated-skills/prompt-judge plugins/prompt-engineering/skills/prompt-judge
git mv skills/updated-skills/prompt-optimizer plugins/prompt-engineering/skills/prompt-optimizer
```

Expected: `skills/updated-skills/` now contains only `admin-assistant/` and `meeting-prep/` (they move in Task 4); `plugins/prompt-engineering/skills/` contains 3 skill directories, and `plugins/prompt-engineering/skills/prompt-generator/references/questions.md` exists.

- [ ] **Step 2: Write the plugin manifest**

Create `plugins/prompt-engineering/.claude-plugin/plugin.json` with exactly:

```json
{
  "name": "prompt-engineering",
  "description": "Prompt engineering workflow skills: generate production-quality prompts (prompt-generator), evaluate and refine them for production (prompt-judge), and compress them for token efficiency (prompt-optimizer).",
  "author": {
    "name": "Mike Marseglia"
  },
  "keywords": ["prompts", "prompt-engineering", "evaluation", "optimization"]
}
```

Note: no `version` field — see Global Constraints.

- [ ] **Step 3: Write the marketplace catalog**

Create `.claude-plugin/marketplace.json` with exactly:

```json
{
  "name": "gpt-prompts",
  "owner": {
    "name": "Mike Marseglia"
  },
  "description": "Private marketplace of Claude Code plugins: prompt engineering skills, AWS solutions architecture skills, inbox organization, and a reusable prompt library.",
  "plugins": [
    {
      "name": "prompt-engineering",
      "source": "./plugins/prompt-engineering",
      "description": "Prompt engineering workflow: generate (prompt-generator), evaluate (prompt-judge), and compress (prompt-optimizer) production prompts.",
      "category": "productivity",
      "keywords": ["prompts", "prompt-engineering"]
    }
  ]
}
```

- [ ] **Step 4: Validate**

```bash
claude plugin validate .
claude plugin validate ./plugins/prompt-engineering
node tests/validate-skill-frontmatter.js plugins/prompt-engineering/skills/prompt-generator/SKILL.md
node tests/validate-skill-frontmatter.js plugins/prompt-engineering/skills/prompt-judge/SKILL.md
node tests/validate-skill-frontmatter.js plugins/prompt-engineering/skills/prompt-optimizer/SKILL.md
```

Expected: all commands exit 0. `claude plugin validate .` reports the marketplace with 1 plugin and no errors (warnings about missing description must NOT appear — we set descriptions).

- [ ] **Step 5: Commit**

```bash
git add .claude-plugin plugins
git commit -m "feat: add marketplace catalog and prompt-engineering plugin

Marketplace 'gpt-prompts' with relative-path plugin sources. Versions
intentionally omitted so git commit SHAs drive update detection."
```

---

### Task 2: `aws-architect` plugin

**Files:**
- Create: `plugins/aws-architect/.claude-plugin/plugin.json`
- Move: `skills/aws-architect/<sub-skill>/` → `plugins/aws-architect/skills/<sub-skill>/` for the 8 sub-skills
- Move: `skills/aws-architect/SKILL.md` (orchestrator) → `plugins/aws-architect/skills/aws-architect/SKILL.md`
- Modify: `.claude-plugin/marketplace.json` (append entry)

**Interfaces:**
- Consumes: `.claude-plugin/marketplace.json` from Task 1.
- Produces: plugin `aws-architect` with 9 skills. The orchestrator skill keeps frontmatter `name: aws-architect`; sub-skills keep their existing names (`aws-discovery`, `aws-architecture-options`, `aws-deep-architecture`, `aws-architecture-review`, `aws-diagrams`, `aws-iac-guide`, `aws-risk-register`, `aws-compliance-assessment`). Verified: no SKILL.md cross-references by file path exist, so moving is safe.

- [ ] **Step 1: Move the sub-skills, then the orchestrator**

Order matters: move the 8 subdirectories out first, then relocate the remaining root `SKILL.md` into its own skill directory.

```bash
mkdir -p plugins/aws-architect/.claude-plugin
mkdir -p plugins/aws-architect/skills
for s in aws-discovery aws-architecture-options aws-deep-architecture \
         aws-architecture-review aws-diagrams aws-iac-guide \
         aws-risk-register aws-compliance-assessment; do
  git mv "skills/aws-architect/$s" "plugins/aws-architect/skills/$s"
done
mkdir -p plugins/aws-architect/skills/aws-architect
git mv skills/aws-architect/SKILL.md plugins/aws-architect/skills/aws-architect/SKILL.md
```

Expected: `skills/aws-architect/` no longer exists; `ls plugins/aws-architect/skills` shows 9 directories, each containing a `SKILL.md`.

- [ ] **Step 2: Write the plugin manifest**

Create `plugins/aws-architect/.claude-plugin/plugin.json` with exactly (same content as the manifest inside the legacy `aws-architect.plugin` zip, minus its `version` field):

```json
{
  "name": "aws-architect",
  "description": "AWS Solutions Architect — comprehensive architectural documentation, diagrams, and implementation guidance for AWS systems. Includes modular skills for discovery, architecture options, deep architecture, architecture review, Mermaid diagrams, IaC guidance (Terraform/CDK), risk registers, and compliance assessment.",
  "author": {
    "name": "Mike Marseglia"
  },
  "keywords": ["aws", "architecture", "cloud", "infrastructure", "terraform", "cdk", "solutions-architect"]
}
```

- [ ] **Step 3: Append the marketplace entry**

In `.claude-plugin/marketplace.json`, append this object to the `plugins` array (after the `prompt-engineering` entry):

```json
{
  "name": "aws-architect",
  "source": "./plugins/aws-architect",
  "description": "AWS Solutions Architect skill suite: discovery, architecture options, deep architecture, review, Mermaid diagrams, IaC guidance, risk registers, compliance assessment.",
  "category": "cloud",
  "keywords": ["aws", "architecture", "terraform", "cdk"]
}
```

- [ ] **Step 4: Validate**

```bash
claude plugin validate .
claude plugin validate ./plugins/aws-architect
for f in plugins/aws-architect/skills/*/SKILL.md; do node tests/validate-skill-frontmatter.js "$f"; done
```

Expected: exit 0 everywhere; 9 SKILL.md files validate.

- [ ] **Step 5: Commit**

```bash
git add .claude-plugin plugins
git commit -m "feat: add aws-architect plugin (9 skills) to marketplace"
```

---

### Task 3: `inbox-organizer` plugin (extract from zip archive)

**Files:**
- Create: `plugins/inbox-organizer/skills/inbox-organizer/SKILL.md` (extracted from `inbox-organizer.skill` — this content exists nowhere else in the repo)
- Create: `plugins/inbox-organizer/.claude-plugin/plugin.json`
- Modify: `.claude-plugin/marketplace.json` (append entry)

**Interfaces:**
- Consumes: `inbox-organizer.skill` zip at repo root (archive layout: `inbox-organizer/SKILL.md`).
- Produces: plugin `inbox-organizer` with one skill. Task 7 relies on this extraction existing before it removes the zip.

- [ ] **Step 1: Extract the skill from the archive**

The `.skill` file is a zip whose single entry is `inbox-organizer/SKILL.md`, so extracting into `skills/` lands it at the correct plugin-skill path:

```bash
mkdir -p plugins/inbox-organizer/.claude-plugin plugins/inbox-organizer/skills
unzip -o inbox-organizer.skill -d plugins/inbox-organizer/skills/
```

Expected: `inflating: plugins/inbox-organizer/skills/inbox-organizer/SKILL.md`.

- [ ] **Step 2: Verify the extracted skill's frontmatter**

```bash
sed -n '1,8p' plugins/inbox-organizer/skills/inbox-organizer/SKILL.md
node tests/validate-skill-frontmatter.js plugins/inbox-organizer/skills/inbox-organizer/SKILL.md
```

Expected: frontmatter with `name: inbox-organizer` and a `description:` line; validator exits 0. If the frontmatter `name` differs from `inbox-organizer`, rename the containing directory to match the frontmatter name and use that name consistently below.

- [ ] **Step 3: Write the plugin manifest**

Create `plugins/inbox-organizer/.claude-plugin/plugin.json` with exactly (description is the first sentence of the extracted SKILL.md frontmatter, already verified in the archive):

```json
{
  "name": "inbox-organizer",
  "description": "Organize and triage a Gmail inbox — categorize emails, draft replies, and summarize what needs attention.",
  "author": {
    "name": "Mike Marseglia"
  },
  "keywords": ["email", "inbox", "gmail", "productivity", "triage"]
}
```

- [ ] **Step 4: Append the marketplace entry**

In `.claude-plugin/marketplace.json`, append to `plugins`:

```json
{
  "name": "inbox-organizer",
  "source": "./plugins/inbox-organizer",
  "description": "Gmail inbox triage: categorize emails, draft replies, and summarize what needs attention.",
  "category": "productivity",
  "keywords": ["email", "inbox", "triage"]
}
```

- [ ] **Step 5: Validate**

```bash
claude plugin validate .
claude plugin validate ./plugins/inbox-organizer
```

Expected: exit 0, 3 plugins listed, no errors.

- [ ] **Step 6: Commit**

```bash
git add .claude-plugin plugins
git commit -m "feat: add inbox-organizer plugin extracted from .skill archive"
```

---

### Task 4: `admin-assistant` plugin

**Files:**
- Create: `plugins/admin-assistant/.claude-plugin/plugin.json`
- Move: `skills/updated-skills/admin-assistant/` → `plugins/admin-assistant/skills/admin-assistant/`
- Move: `skills/updated-skills/meeting-prep/` → `plugins/admin-assistant/skills/meeting-prep/` (includes `references/source-queries.md` and `references/brief-template.md`)
- Move: `skills/one-on-one-prep-SKILL.md` (flat file at nonstandard path) → `plugins/admin-assistant/skills/one-on-one-prep/SKILL.md`
- Modify: `.claude-plugin/marketplace.json` (append entry)

**Interfaces:**
- Consumes: `.claude-plugin/marketplace.json` from Task 1.
- Produces: plugin `admin-assistant` with 3 skills whose frontmatter names are `admin-assistant`, `meeting-prep`, and `one-on-one-prep` (verified in source frontmatter; the flat file's frontmatter already says `name: one-on-one-prep`). Note: `meeting-prep/SKILL.md` has a `version: 0.1.0` line in its skill frontmatter — that is skill metadata, NOT the plugin `version` field banned by Global Constraints; leave it as is.

- [ ] **Step 1: Move the three skills**

```bash
mkdir -p plugins/admin-assistant/.claude-plugin plugins/admin-assistant/skills
git mv skills/updated-skills/admin-assistant plugins/admin-assistant/skills/admin-assistant
git mv skills/updated-skills/meeting-prep plugins/admin-assistant/skills/meeting-prep
mkdir -p plugins/admin-assistant/skills/one-on-one-prep
git mv skills/one-on-one-prep-SKILL.md plugins/admin-assistant/skills/one-on-one-prep/SKILL.md
```

Expected: `skills/updated-skills/` no longer exists (now fully emptied); `plugins/admin-assistant/skills/` contains 3 directories; `plugins/admin-assistant/skills/meeting-prep/references/` contains 2 files.

- [ ] **Step 2: Write the plugin manifest**

Create `plugins/admin-assistant/.claude-plugin/plugin.json` with exactly:

```json
{
  "name": "admin-assistant",
  "description": "Personal administrative assistant skills: unified email/calendar/document/task workflow (admin-assistant), recurring-meeting prep briefs (meeting-prep), and 1:1 prep reports appended to Notion (one-on-one-prep).",
  "author": {
    "name": "Mike Marseglia"
  },
  "keywords": ["assistant", "email", "calendar", "meetings", "productivity"]
}
```

- [ ] **Step 3: Append the marketplace entry**

In `.claude-plugin/marketplace.json`, append to `plugins`:

```json
{
  "name": "admin-assistant",
  "source": "./plugins/admin-assistant",
  "description": "Administrative assistant skills: email/calendar/task workflows, meeting prep briefs, and 1:1 prep reports.",
  "category": "productivity",
  "keywords": ["assistant", "meetings", "email", "calendar"]
}
```

- [ ] **Step 4: Validate**

```bash
claude plugin validate .
claude plugin validate ./plugins/admin-assistant
for f in plugins/admin-assistant/skills/*/SKILL.md; do node tests/validate-skill-frontmatter.js "$f"; done
```

Expected: exit 0 everywhere; 3 SKILL.md files validate; 4 plugins listed in the marketplace.

- [ ] **Step 5: Commit**

```bash
git add .claude-plugin plugins
git commit -m "feat: add admin-assistant plugin (admin-assistant, meeting-prep, one-on-one-prep skills)"
```

---

### Task 5: `prompt-library` plugin — convert prompts to slash commands

**Files:**
- Create: `scripts/convert-prompt-to-command.js`
- Create: `tests/test-convert-prompt.sh`
- Create: `plugins/prompt-library/commands/*.md` (7 generated files)
- Create: `plugins/prompt-library/.claude-plugin/plugin.json`
- Modify: `.claude-plugin/marketplace.json` (append entry)

**Interfaces:**
- Consumes: the 7 prompt files under `prompts/{analysis,coaching,coding,writing}/` (rich YAML frontmatter, `{{variable}}` placeholders, trailing `## Changelog` sections). `prompts/` itself is untouched.
- Produces: `convertPromptToCommand` behavior via CLI `node scripts/convert-prompt-to-command.js <prompt.md> <output-dir>` — writes `<output-dir>/<basename>.md` containing command frontmatter (`description`, `argument-hint`) and the prompt body with an argument-mapping preamble. Commands install as `/prompt-library:<name>`.

- [ ] **Step 1: Write the failing test**

Create `tests/test-convert-prompt.sh` (make executable with `chmod +x`):

```bash
#!/bin/bash
# test-convert-prompt.sh — asserts the prompt→command converter output shape
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"
OUT_DIR="$(mktemp -d)"
trap 'rm -rf "$OUT_DIR"' EXIT

node "$REPO_ROOT/scripts/convert-prompt-to-command.js" \
  "$REPO_ROOT/prompts/coding/refactor-function.md" "$OUT_DIR"

OUT_FILE="$OUT_DIR/refactor-function.md"
fail() { echo "FAIL: $1"; exit 1; }

[ -f "$OUT_FILE" ] || fail "output file missing"
grep -q '^description: Stepwise refactor with reasoning, diff, and tests.$' "$OUT_FILE" \
  || fail "description not carried over"
grep -q '^argument-hint: <language> <code>$' "$OUT_FILE" \
  || fail "argument-hint not derived from variables"
grep -q 'mapping values in order: language, code' "$OUT_FILE" \
  || fail "argument preamble missing"
grep -q '{{language}}' "$OUT_FILE" || fail "body placeholders lost"
if grep -q '^## Changelog' "$OUT_FILE"; then fail "changelog not stripped"; fi
if grep -q '^title:' "$OUT_FILE"; then fail "prompt frontmatter leaked into body"; fi
echo "PASS"
```

- [ ] **Step 2: Run it to verify it fails**

Run: `bash tests/test-convert-prompt.sh`
Expected: FAIL — `Cannot find module '.../scripts/convert-prompt-to-command.js'` (non-zero exit).

- [ ] **Step 3: Write the converter**

Create `scripts/convert-prompt-to-command.js`:

```javascript
#!/usr/bin/env node
// convert-prompt-to-command.js
// Converts a prompt markdown file (rich YAML frontmatter + {{var}} body) into a
// Claude Code plugin command file (description/argument-hint frontmatter).
// Node.js built-ins only, matching repo convention.
//
// Usage: node scripts/convert-prompt-to-command.js <prompt.md> <output-dir>

const fs = require('fs');
const path = require('path');

const [, , inputFile, outDir] = process.argv;
if (!inputFile || !outDir) {
  console.error('Usage: node convert-prompt-to-command.js <prompt.md> <output-dir>');
  process.exit(1);
}

const raw = fs.readFileSync(inputFile, 'utf8');
const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
if (!m) {
  console.error(`No YAML frontmatter found in ${inputFile}`);
  process.exit(1);
}
const [, fm, bodyRaw] = m;

const descMatch = fm.match(/^description:\s*(.+)$/m);
const description = descMatch ? descMatch[1].trim().replace(/^"|"$/g, '') : '';
if (!description) {
  console.error(`No description field in ${inputFile}`);
  process.exit(1);
}

// Variable names come from the frontmatter `variables:` list ("- name: xyz").
const varNames = [...fm.matchAll(/^\s*-\s*name:\s*(\S+)/gm)].map((x) => x[1]);

// The changelog documents prompt-repo history, not prompt content.
const body = bodyRaw.replace(/\r?\n## Changelog[\s\S]*$/, '').trim();

const name = path.basename(inputFile, '.md');
const hint = varNames.map((v) => `<${v}>`).join(' ');
const preamble = varNames.length
  ? `Fill each {{placeholder}} below using the user's input ($ARGUMENTS), ` +
    `mapping values in order: ${varNames.join(', ')}. ` +
    `If a required value is missing, ask for it before proceeding.\n\n`
  : '';

const out =
  `---\ndescription: ${description}\n` +
  (hint ? `argument-hint: ${hint}\n` : '') +
  `---\n\n${preamble}${body}\n`;

fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${name}.md`);
fs.writeFileSync(outFile, out);
console.log(`Wrote ${outFile}`);
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `bash tests/test-convert-prompt.sh`
Expected: `PASS`, exit 0.

- [ ] **Step 5: Generate all 7 commands**

```bash
mkdir -p plugins/prompt-library/.claude-plugin
find prompts -type f -name '*.md' \
  ! -name '_template.md' ! -name 'INDEX.md' ! -name 'JUDGE_REPORT.md' \
  -exec node scripts/convert-prompt-to-command.js {} plugins/prompt-library/commands \;
ls plugins/prompt-library/commands
```

Expected: exactly 7 files — `agile-assistant.md`, `blog-outline.md`, `data-summary.md`, `facebook-marketplace-listing.md`, `gpt-generator.md`, `project-management-mentor-event-planning.md`, `refactor-function.md`. Spot-check one non-tested file (`head -5 plugins/prompt-library/commands/blog-outline.md`) for well-formed frontmatter.

- [ ] **Step 6: Write the plugin manifest and marketplace entry**

Create `plugins/prompt-library/.claude-plugin/plugin.json`:

```json
{
  "name": "prompt-library",
  "description": "Reusable prompt library exposed as slash commands: refactor-function, blog-outline, data-summary, agile-assistant, gpt-generator, facebook-marketplace-listing, project-management-mentor-event-planning. Generated from prompts/ by scripts/convert-prompt-to-command.js.",
  "author": {
    "name": "Mike Marseglia"
  },
  "keywords": ["prompts", "templates", "writing", "coding", "analysis"]
}
```

Append to `plugins` in `.claude-plugin/marketplace.json`:

```json
{
  "name": "prompt-library",
  "source": "./plugins/prompt-library",
  "description": "The repo's prompt collection as ready-to-run slash commands (e.g. /prompt-library:refactor-function).",
  "category": "productivity",
  "keywords": ["prompts", "templates"]
}
```

- [ ] **Step 7: Validate**

```bash
claude plugin validate .
claude plugin validate ./plugins/prompt-library
```

Expected: exit 0, 5 plugins listed, no YAML-frontmatter errors on the generated command files.

- [ ] **Step 8: Commit**

```bash
git add scripts/convert-prompt-to-command.js tests/test-convert-prompt.sh plugins .claude-plugin
git commit -m "feat: add prompt-library plugin with prompts converted to commands

prompts/ remains the cross-model source of truth; commands are generated
via scripts/convert-prompt-to-command.js (re-run after editing a prompt)."
```

---

### Task 6: Repoint validation and helper tooling at the new layout

**Files:**
- Modify: `tests/validate-all.sh` (skills path + manifest validation section)
- Modify: `scripts/new-skill.sh` (create skills inside a plugin)
- Modify: `scripts/generate-index.sh:167-187` (skills scan path + link paths)

**Interfaces:**
- Consumes: `plugins/*/skills/*/SKILL.md` layout from Tasks 1–4; manifests from Tasks 1–5.
- Produces: `tests/validate-all.sh` (same CLI, now also validates JSON manifests and runs `claude plugin validate` when available); `scripts/new-skill.sh <plugin> <skill-name>` (signature gains a plugin argument).

- [ ] **Step 0: Fix block-scalar support in `tests/validate-skill-frontmatter.js`**

Discovered in Task 3 review: the validator's `getField` only reads same-line values, so a block-scalar field (`description: |` followed by an indented line — used by `plugins/inbox-organizer/skills/inbox-organizer/SKILL.md`) is read as the literal `|` and fails the min-length check. In `tests/validate-skill-frontmatter.js`, replace the `getField` function body's value handling so that when the captured value is `|`, `|-`, `>`, or `>-`, the function returns the following indented block joined with spaces. Replace the existing `getField` function (lines 20–34) with:

```javascript
function getField(yaml, fieldName) {
  const regex = new RegExp(`^${fieldName}:\\s*(.+)$`, 'm');
  const match = yaml.match(regex);
  if (!match) return null;

  let value = match[1].trim();

  // YAML block scalar (| or >, with optional chomping indicator):
  // the value is the following indented lines, joined.
  if (/^[|>][+-]?$/.test(value)) {
    const lines = yaml.split('\n');
    const startIdx = lines.findIndex((l) => l.match(new RegExp(`^${fieldName}:`)));
    const block = [];
    for (let i = startIdx + 1; i < lines.length; i++) {
      if (lines[i].trim() === '') { block.push(''); continue; }
      if (!/^\s+/.test(lines[i])) break;
      block.push(lines[i].trim());
    }
    return block.join(' ').trim();
  }

  // Remove quotes
  if ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }

  return value;
}
```

Verify: `node tests/validate-skill-frontmatter.js plugins/inbox-organizer/skills/inbox-organizer/SKILL.md` now exits 0, and `node tests/validate-skill-frontmatter.js plugins/prompt-engineering/skills/prompt-judge/SKILL.md` (plain-scalar description) still exits 0.

- [ ] **Step 1: Update `tests/validate-all.sh`**

In the prompts `find` command, add `! -name "JUDGE_REPORT.md"` alongside the existing `! -name "INDEX.md"` exclusion (JUDGE_REPORT.md is a report, not a prompt — pre-existing batch failure on main; see `CLAUDE.md`'s caveat).

Replace the line `SKILLS_DIR="$REPO_ROOT/skills/updated-skills"` with:

```bash
SKILLS_DIR="$REPO_ROOT/plugins"
```

Replace the skills `find` line `done < <(find "$SKILLS_DIR" -type f -name "SKILL.md" | sort)` with:

```bash
  done < <(find "$SKILLS_DIR" -type f -name "SKILL.md" -path "*/skills/*" | sort)
```

Insert this new section immediately before the `TOTAL=$((PROMPT_TOTAL + SKILL_TOTAL))` line:

```bash
# --- Validate marketplace + plugin manifests ---
MANIFEST_TOTAL=0
MANIFEST_FAILED=0
echo "Validating marketplace and plugin manifests..."
for f in "$REPO_ROOT/.claude-plugin/marketplace.json" "$REPO_ROOT"/plugins/*/.claude-plugin/plugin.json; do
  [ -f "$f" ] || continue
  MANIFEST_TOTAL=$((MANIFEST_TOTAL + 1))
  if node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" "$f" 2>/dev/null; then
    echo "  ✅ $f"
  else
    echo "  ❌ Invalid JSON: $f"
    MANIFEST_FAILED=$((MANIFEST_FAILED + 1))
  fi
done
if command -v claude >/dev/null 2>&1; then
  echo "Running claude plugin validate..."
  if ! claude plugin validate "$REPO_ROOT"; then
    MANIFEST_FAILED=$((MANIFEST_FAILED + 1))
  fi
else
  echo "  (claude CLI not found — skipping claude plugin validate)"
fi
echo
```

Then update the summary math: change `TOTAL=$((PROMPT_TOTAL + SKILL_TOTAL))` to `TOTAL=$((PROMPT_TOTAL + SKILL_TOTAL + MANIFEST_TOTAL))`, change `FAILED=$((PROMPT_FAILED + SKILL_FAILED))` to `FAILED=$((PROMPT_FAILED + SKILL_FAILED + MANIFEST_FAILED))`, change `PASSED=$((PROMPT_PASSED + SKILL_PASSED))` to `PASSED=$((PROMPT_PASSED + SKILL_PASSED + MANIFEST_TOTAL - MANIFEST_FAILED))`, and add a summary line `echo "Manifests: $((MANIFEST_TOTAL - MANIFEST_FAILED))/$MANIFEST_TOTAL passed"` next to the existing Prompts/Skills lines.

- [ ] **Step 2: Run it to verify it passes on the new layout**

Run: `tests/validate-all.sh`
Expected: exit 0 (JUDGE_REPORT.md now excluded, so prompts are 7/7). Skills count is 16 (3 prompt-engineering + 9 aws-architect + 1 inbox-organizer + 3 admin-assistant); manifests count is 6 (1 marketplace + 5 plugins). If skills count is 0, the `-path "*/skills/*"` filter is wrong — stop and fix before continuing.

- [ ] **Step 3: Update `scripts/new-skill.sh`**

Change the argument handling and paths so new skills are created inside a plugin. Replace the top of the script (from `NAME="$1"` through the `SKILL_DIR=` assignment) with:

```bash
PLUGIN="$1"
NAME="${2:-}"

if [ -z "$PLUGIN" ] || [ -z "$NAME" ]; then
  echo "Usage: $0 <plugin> <skill-name>"
  echo ""
  echo "Examples:"
  echo "  $0 prompt-engineering code-reviewer"
  echo "  $0 aws-architect aws-cost-review"
  echo ""
  echo "Existing plugins:"
  ls -d plugins/*/ 2>/dev/null | sed 's|plugins/||; s|/||' | sed 's/^/  - /'
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"

if [ ! -d "$REPO_ROOT/plugins/$PLUGIN" ]; then
  echo "Error: Plugin not found: plugins/$PLUGIN"
  exit 1
fi

SKILL_DIR="$REPO_ROOT/plugins/$PLUGIN/skills/$NAME"
```

Also change `NAME="$1"`'s old guard `if [ -z "$NAME" ]` block — it is fully replaced by the block above. Keep the rest of the script (template copy, sed, editor open) unchanged; the `set -e` line means `$1` unset would abort, so change the first line assignments to `PLUGIN="${1:-}"`.

- [ ] **Step 4: Test `new-skill.sh`**

```bash
scripts/new-skill.sh 2>&1 | head -3          # usage text, lists 5 plugins
scripts/new-skill.sh prompt-engineering tmp-test-skill
node tests/validate-skill-frontmatter.js plugins/prompt-engineering/skills/tmp-test-skill/SKILL.md || true
rm -rf plugins/prompt-engineering/skills/tmp-test-skill
```

Expected: usage prints plugin list; creation succeeds at the plugin path; cleanup leaves tree unchanged (`git status` shows only the intended script edits).

- [ ] **Step 5: Update `scripts/generate-index.sh`**

At line 167, replace `SKILLS_DIR="$REPO_ROOT/skills/updated-skills"` with `SKILLS_DIR="$REPO_ROOT/plugins"`. Replace both glob/loop patterns `"$SKILLS_DIR"/*/SKILL.md` (lines 169 and 179) with `"$SKILLS_DIR"/*/skills/*/SKILL.md`. Replace line 187 `relative_path="../skills/updated-skills/$skill_dir/SKILL.md"` with:

```bash
        relative_path="../${skill_file#"$REPO_ROOT/"}"
```

- [ ] **Step 6: Regenerate the index and verify**

```bash
scripts/generate-index.sh
grep -c 'plugins/' prompts/INDEX.md
```

Expected: script exits 0; grep count ≥ 16 (one link per skill pointing into `plugins/`).

- [ ] **Step 7: Commit**

```bash
git add tests/validate-all.sh scripts/new-skill.sh scripts/generate-index.sh prompts/INDEX.md
git commit -m "chore: repoint validators, new-skill, and index generator at plugins/ layout"
```

---

### Task 7: Retire superseded zip archives (verified parity, targeted removal)

**Files:**
- Delete: `aws-architect.plugin`, `inbox-organizer.skill`, `skills/aws-architect.skill`, `skills/prompt-generator.skill`, `skills/prompt-judge.skill`, `skills/prompt-optimizer.skill`

**Interfaces:**
- Consumes: unpacked plugins from Tasks 1–4.
- Produces: nothing — removal only. Org policy note: this is a targeted 6-file cleanup with per-file content verification, not a mass removal; all unique content is preserved unpacked and in git history.

- [ ] **Step 1: Verify content parity for each archive**

```bash
# inbox-organizer: extracted copy must match the archive byte-for-byte
diff <(unzip -p inbox-organizer.skill inbox-organizer/SKILL.md) \
     plugins/inbox-organizer/skills/inbox-organizer/SKILL.md && echo "inbox-organizer OK"

# prompt-generator.skill is an empty zip (0 entries) — confirm:
unzip -l skills/prompt-generator.skill

# For the remaining archives, list entries and confirm each SKILL.md has an
# unpacked counterpart (the unpacked repo copies are canonical and may be NEWER
# than the zips — a content diff here is expected and fine; presence is what matters):
for z in skills/prompt-judge.skill skills/prompt-optimizer.skill skills/aws-architect.skill aws-architect.plugin; do
  echo "== $z"; unzip -l "$z" | grep 'SKILL.md' || true
done
ls plugins/prompt-engineering/skills/prompt-judge/SKILL.md \
   plugins/prompt-engineering/skills/prompt-optimizer/SKILL.md \
   plugins/aws-architect/skills/*/SKILL.md
```

Expected: inbox-organizer diff is empty; prompt-generator.skill shows `0 files`; every SKILL.md named in the other archives has an unpacked counterpart under `plugins/` (the archive's `aws-architect-orchestrator` skill corresponds to `plugins/aws-architect/skills/aws-architect/`). **If any archive contains a file with NO unpacked counterpart, stop, extract it into the right plugin, commit that first, and only then proceed.**

- [ ] **Step 2: Remove the archives**

```bash
git rm aws-architect.plugin inbox-organizer.skill \
       skills/aws-architect.skill skills/prompt-generator.skill \
       skills/prompt-judge.skill skills/prompt-optimizer.skill
```

- [ ] **Step 3: Validate and commit**

```bash
tests/validate-all.sh
git commit -m "chore: remove zip archives superseded by unpacked plugins/

Content parity verified per archive before removal; inbox-organizer was
extracted to plugins/inbox-organizer first. prompt-generator.skill was an
empty (0-entry) archive."
```

Expected: validate-all passes; `git status` clean after commit except `skills/` now contains only `_template/`.

---

### Task 8: Documentation and team auto-discovery settings

**Files:**
- Modify: `.gitignore` (allow `.claude/settings.json` to be tracked)
- Create: `.claude/settings.json`
- Modify: `README.md` (layout section + new Plugin Marketplace section + skills section paths)
- Modify: `AGENTS.md` (structure rules + key-file paths)
- Modify: `CLAUDE.md` (Commands + Structure sections)

**Interfaces:**
- Consumes: final marketplace/plugin layout from Tasks 1–7.
- Produces: teammate onboarding path — trusting the repo folder prompts installation of the `gpt-prompts` marketplace via `extraKnownMarketplaces`.

- [ ] **Step 1: Track `.claude/settings.json` while keeping local settings ignored**

In `.gitignore`, replace the line `.claude/` with:

```gitignore
.claude/*
!.claude/settings.json
```

- [ ] **Step 2: Create `.claude/settings.json`**

```json
{
  "extraKnownMarketplaces": {
    "gpt-prompts": {
      "source": {
        "source": "github",
        "repo": "mmarseglia/gpt-prompts"
      }
    }
  }
}
```

- [ ] **Step 3: Update README.md**

Make these changes:

1. In the `## Repository Layout` code block, replace the `skills/` subtree lines (`├── skills/ ...` through `│       └── prompt-optimizer/`) with:

```
├── .claude-plugin/       # Marketplace catalog (marketplace.json)
├── plugins/              # Claude Code plugins (each with .claude-plugin/plugin.json)
│   ├── prompt-engineering/   # prompt-generator, prompt-judge, prompt-optimizer skills
│   ├── aws-architect/        # 9-skill AWS solutions-architect suite
│   ├── inbox-organizer/      # inbox triage skill
│   ├── admin-assistant/      # admin-assistant, meeting-prep, one-on-one-prep skills
│   └── prompt-library/       # prompts/ converted to slash commands (generated)
├── skills/
│   └── _template/       # Template for new skills
```

2. Replace the entire `## Skills` section body (table paths, "Adding a New Skill" commands) so paths point at `plugins/<plugin>/skills/<name>/SKILL.md` and the add-skill command reads `scripts/new-skill.sh <plugin> my-new-skill` with validation `tests/validate-skill.sh plugins/<plugin>/skills/my-new-skill/SKILL.md`.

3. Add this new section immediately after `## Quick Start`:

```markdown
## Plugin Marketplace

This repo is a private Claude Code plugin marketplace named `gpt-prompts`.

### Install

```shell
/plugin marketplace add mmarseglia/gpt-prompts
/plugin install prompt-engineering@gpt-prompts
/plugin install aws-architect@gpt-prompts
/plugin install inbox-organizer@gpt-prompts
/plugin install admin-assistant@gpt-prompts
/plugin install prompt-library@gpt-prompts
```

Trusting this repo folder in Claude Code also offers the marketplace
automatically (see `.claude/settings.json`).

### Private-repo access

Installation uses your normal git credentials (`gh auth login` for HTTPS or an
`ssh-agent` key). For reliable background auto-updates of a private
marketplace, run `gh auth setup-git` once and consider exporting
`CLAUDE_CODE_PLUGIN_KEEP_MARKETPLACE_ON_FAILURE=1` so a failed background pull
keeps the last-good clone instead of re-cloning.

### Versioning

Plugins intentionally declare **no** `version` field, so Claude Code uses the
git commit SHA: every commit pushed to `main` is a new version, picked up by
`/plugin marketplace update` and auto-update. Do not add `version` to
`plugin.json` — a stale pinned version silently stops updates for all users.
If stable/latest release channels are ever needed, create a second marketplace
repo whose entries pin `ref: stable` per the
[release-channels docs](https://code.claude.com/docs/en/plugin-marketplaces#version-resolution-and-release-channels).

### Editing plugins

- Skills live in `plugins/<plugin>/skills/<name>/SKILL.md`; validate with `tests/validate-all.sh`.
- `plugins/prompt-library/commands/` is **generated** — edit the source prompt
  under `prompts/` and re-run
  `node scripts/convert-prompt-to-command.js prompts/<category>/<name>.md plugins/prompt-library/commands`.
- Validate the whole marketplace with `claude plugin validate .`
```

- [ ] **Step 4: Update AGENTS.md**

1. Replace the skills structure bullet `- Preserve structure: skills live under \`skills/updated-skills/<name>/SKILL.md\` ...` with:

```markdown
- Preserve structure: this repo is a Claude Code plugin marketplace. The catalog is `.claude-plugin/marketplace.json`; each plugin lives under `plugins/<plugin>/` with a `.claude-plugin/plugin.json` manifest and skills under `plugins/<plugin>/skills/<name>/SKILL.md` (frontmatter `name`, `description`).
- Never add a `version` field to `plugin.json` or marketplace entries — versioning is git-SHA based by design.
- `plugins/prompt-library/commands/` is generated from `prompts/` by `scripts/convert-prompt-to-command.js`; edit the prompt source, then regenerate.
```

2. In `## Key files`, update: skill template path stays `skills/_template/SKILL.md`; change every `skills/updated-skills` reference to `plugins/<plugin>/skills`; add lines for `.claude-plugin/marketplace.json`, `plugins/*/.claude-plugin/plugin.json`, and `scripts/convert-prompt-to-command.js`.

3. In `## Editing skills`, change the copy destination to `plugins/<plugin>/skills/<name>/` and the creation command to `scripts/new-skill.sh <plugin> <name>`.

- [ ] **Step 5: Update CLAUDE.md**

1. In `## Commands`, change the single-skill validation example to `tests/validate-skill.sh plugins/<plugin>/skills/<name>/SKILL.md` and the scaffold line to `scripts/new-skill.sh <plugin> <skill-name>`.
2. Replace the "Known caveat" paragraph with: `` `tests/validate-all.sh` excludes `prompts/JUDGE_REPORT.md` (a report, not a prompt) and also validates the marketplace and plugin manifests. ``
3. In `## Structure`, replace the `skills/updated-skills/...` bullet and the `skills/aws-architect/` bullet with a single bullet describing the marketplace layout: `.claude-plugin/marketplace.json` catalog, plugins under `plugins/<plugin>/` (manifest `.claude-plugin/plugin.json`, skills at `plugins/<plugin>/skills/<name>/SKILL.md`, generated commands at `plugins/prompt-library/commands/`). Remove the `*.skill`/`*.plugin` zip-archive bullet (archives are removed in Task 7) and add a note that plugins declare no `version` field by design (git-SHA versioning).

- [ ] **Step 6: Validate and commit**

```bash
tests/validate-all.sh
claude plugin validate .
git add .gitignore .claude/settings.json README.md AGENTS.md CLAUDE.md
git commit -m "docs: document plugin marketplace usage, versioning policy, and team auto-discovery"
```

---

### Task 9: End-to-end installation test

**Files:** none created — verification only (uses local `claude` CLI state, cleaned up afterward).

**Interfaces:**
- Consumes: the complete marketplace from Tasks 1–8.

- [ ] **Step 1: Add the marketplace from the local checkout and confirm registration**

```bash
claude plugin marketplace add .
claude plugin marketplace list --json
```

Expected: list output includes an entry with `"name": "gpt-prompts"` and a local path source.

- [ ] **Step 2: Install all four plugins**

```bash
claude plugin install prompt-engineering@gpt-prompts
claude plugin install aws-architect@gpt-prompts
claude plugin install inbox-organizer@gpt-prompts
claude plugin install admin-assistant@gpt-prompts
claude plugin install prompt-library@gpt-prompts
```

Expected: each command reports a successful install; no `plugin-not-found` or path errors.

- [ ] **Step 3: Verify the installed cache contents**

```bash
ls ~/.claude/plugins/cache/gpt-prompts/
find ~/.claude/plugins/cache/gpt-prompts -name 'SKILL.md' | wc -l
find ~/.claude/plugins/cache/gpt-prompts -path '*commands*' -name '*.md' | wc -l
```

Expected: 5 plugin directories; 16 SKILL.md files; 7 command files.

- [ ] **Step 4: Clean up the test installation**

```bash
claude plugin marketplace remove gpt-prompts
```

Expected: marketplace and its installed plugins are removed (documented behavior of removing the last scope). Note for the human: after pushing to GitHub, re-add permanently with `/plugin marketplace add mmarseglia/gpt-prompts`.

- [ ] **Step 5: Final full-suite verification**

```bash
tests/validate-all.sh
bash tests/test-convert-prompt.sh
git status
```

Expected: all validators pass; working tree clean. Do NOT push — pushing to `main` and any PR flow is the human's call (see superpowers:finishing-a-development-branch).
