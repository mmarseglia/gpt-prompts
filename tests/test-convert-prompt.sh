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
