#!/usr/bin/env bash
set -euo pipefail

required_files=(
  AGENTS.md
  SECURITY.md
  CONTRIBUTING.md
  .github/CODEOWNERS
  .github/PULL_REQUEST_TEMPLATE.md
  .github/workflows/sonarqube.yml.disabled
  .github/workflows/snyk.yml.disabled
  docs/architecture/README.md
  docs/development/agent-workflow.md
  docs/development/linear-jules-bridge.md
  docs/development/testing.md
  docs/development/dependency-policy.md
  docs/development/task-contract.md
  docs/integrations/security-quality-tools.md
  docs/security/review-checklist.md
  scripts/template-contract.mjs
  scripts/template-contract.node-test.mjs
  security/sonar-scanner-version.txt
  security/snyk-version.txt
)

for file in "${required_files[@]}"; do
  if [[ ! -s "$file" ]]; then
    echo "Required repository policy file is missing or empty: $file" >&2
    exit 1
  fi
done

node scripts/template-contract.mjs

while IFS= read -r file; do
  if [[ -n "$file" && ! -x "$file" ]]; then
    echo "Shell script must be executable: $file" >&2
    exit 1
  fi
  bash -n "$file"
done < <(find scripts -type f -name '*.sh' -print | LC_ALL=C sort)

node --test scripts/*.node-test.mjs

if ! grep -q '^```text$' MANIFEST.md; then
  echo "MANIFEST.md must contain one \`\`\`text file list block" >&2
  exit 1
fi

declared_files="$(
  awk '
    /^```text$/ { flag=1; next }
    /^```$/ { if (flag) exit }
    flag {
      gsub(/^[ \t]+|[ \t]+$/, "")
      if ($0 != "") print
    }
  ' MANIFEST.md | LC_ALL=C sort
)"
actual_files="$(git ls-files | grep -vxF 'MANIFEST.md' | LC_ALL=C sort)"

if [[ "$declared_files" != "$actual_files" ]]; then
  echo "MANIFEST.md drift:" >&2
  diff -u <(printf '%s\n' "$declared_files") <(printf '%s\n' "$actual_files") >&2 || true
  exit 1
fi

declared_count_line="$(grep -m1 '^Total files excluding this manifest: ' MANIFEST.md || true)"
if [[ -z "$declared_count_line" ]]; then
  echo "MANIFEST.md file count line is missing" >&2
  exit 1
fi
declared_count="${declared_count_line##*: }"
actual_count="$(printf '%s\n' "$actual_files" | grep -c . || true)"
if [[ "$declared_count" != "$actual_count" ]]; then
  echo "MANIFEST.md count mismatch: declared=${declared_count}, actual=${actual_count}" >&2
  exit 1
fi

read_last_stripped_line() {
  local content
  content="$(tr -d '\r' < "$1")"
  content="${content#"${content%%[![:space:]]*}"}"
  content="${content%"${content##*[![:space:]]}"}"
  printf '%s' "${content##*$'\n'}"
}

expected_pins=(
  'security/sonar-scanner-version.txt:5.0.0'
  'security/snyk-version.txt:1.1306.1'
)
for pin in "${expected_pins[@]}"; do
  path="${pin%%:*}"
  expected="${pin#*:}"
  actual="$(read_last_stripped_line "$path")"
  if [[ "$actual" != "$expected" ]]; then
    echo "${path}: expected '${expected}', got '${actual}'" >&2
    exit 1
  fi
done

echo "Repository governance validation passed."
