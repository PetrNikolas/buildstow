#!/usr/bin/env bash
set -euo pipefail

# This lightweight check catches several high-confidence formats in tracked files.
# It is defense-in-depth and does not replace GitHub Secret Protection, Gitleaks,
# TruffleHog, or another dedicated secret scanner.

patterns=(
  '-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----'
  'AKIA[0-9A-Z]{16}'
  'ASIA[0-9A-Z]{16}'
  'gh[pousr]_[A-Za-z0-9]{30,}'
  'github_pat_[A-Za-z0-9_]{20,}'
  'xox[baprs]-[A-Za-z0-9-]{20,}'
  'sk_live_[A-Za-z0-9]{20,}'
)

status=0

# Build the combined -e arguments for git grep
grep_args=()
for pattern in "${patterns[@]}"; do
  grep_args+=("-e" "$pattern")
done

# Fast path: check all patterns in a single pass
if git grep -qEI "${grep_args[@]}" -- ':!scripts/check-secrets.sh' ':!*.md' ':!*.example' ':!.env.example' >/dev/null 2>&1; then
  # Slow path: secrets found, run the loop to output exactly which pattern matched
  for pattern in "${patterns[@]}"; do
    matches="$(git grep -nEI -e "$pattern" -- ':!scripts/check-secrets.sh' ':!*.md' ':!*.example' ':!.env.example' || true)"
    if [[ -n "$matches" ]]; then
      echo "Potential secret detected for pattern: $pattern" >&2
      echo "$matches" >&2
      status=1
    fi
  done
fi

if [[ "$status" -ne 0 ]]; then
  echo "Remove the secret, rotate/revoke it, and clean Git history when exposure occurred." >&2
  exit "$status"
fi

echo "No high-confidence secret pattern detected in tracked non-documentation files."
