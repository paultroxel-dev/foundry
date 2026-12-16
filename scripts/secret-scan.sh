#!/usr/bin/env bash
# Pass 1 chunk 3: fail-closed secret scan of the staged diff, run by the
# pre-commit hook. Blocks the commit if anything key-shaped is staged.
# Patterns are deliberately noisy-in-fixtures-only: real keys, not words.
# Whitelisted false-positive substrings live in ALLOWLIST below.
set -uo pipefail

# Allowlist: substrings that look key-ish but are legit (NIST URL is the
# poster child — "risk-management" contains "sk-management").
ALLOWLIST="risk-management"

DIFF=$(git diff --cached --unified=0)
[ -z "$DIFF" ] && exit 0  # nothing staged, nothing to scan

HITS=$(printf '%s' "$DIFF" \
  | grep -Ein "sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|secret|password|token)\s*[:=]\s*[\"']?[A-Za-z0-9_-]{16,}" \
  | grep -Ev "$ALLOWLIST" || true)

if [ -n "$HITS" ]; then
  echo "================ secret-scan: BLOCKED ================"
  echo "Staged diff contains key-shaped strings:"
  echo "$HITS" | sed 's/^/  /' | head -20
  echo "If these are real secrets: STOP. Rotate the key, purge, redo."
  echo "If false positives: extend ALLOWLIST in scripts/secret-scan.sh"
  echo "======================================================"
  exit 1
fi
exit 0
