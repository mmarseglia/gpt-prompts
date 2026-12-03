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
