#!/usr/bin/env bash
#
# Claude Code PreToolUse hook (matcher: Bash).
# When Claude is about to run a `git commit`, scan the STAGED content for likely
# secrets. If any are found, block the tool call (exit 2) and tell Claude why.
#
# Wired up in .claude/settings.json.
#
set -uo pipefail

payload=$(cat)

# Only act when the Bash command is (or contains) a git commit.
if ! printf '%s' "$payload" | grep -qiE 'git[^"'\'']*commit'; then
  exit 0
fi

# Run inside the repo.
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || true

patterns=(
  '-----BEGIN (RSA|OPENSSH|EC|DSA|PGP|ENCRYPTED) PRIVATE KEY-----'
  'AKIA[0-9A-Z]{16}'
  'aws_secret_access_key[[:space:]]*[=:]'
  'ghp_[A-Za-z0-9]{36}'
  'gho_[A-Za-z0-9]{36}'
  'github_pat_[A-Za-z0-9_]{22,}'
  'glpat-[A-Za-z0-9_-]{20,}'
  'xox[baprs]-[A-Za-z0-9-]{10,}'
  'sk-[A-Za-z0-9]{20,}'
  'sk-ant-[A-Za-z0-9_-]{20,}'
  'AIza[0-9A-Za-z_-]{35}'
  'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}'
  '(api[_-]?key|secret|passwd|password|private[_-]?key|access[_-]?token|auth[_-]?token)[[:space:]]*[=:][[:space:]]*["'\''][^"'\'' ]{8,}'
)

files=$(git diff --cached --name-only --diff-filter=ACM 2>/dev/null || true)
[ -z "$files" ] && exit 0

report=""
while IFS= read -r f; do
  [ -z "$f" ] && continue
  case "$f" in
    .githooks/pre-commit|.gitignore|.claude/hooks/secret-scan.sh) continue ;;
  esac
  staged=$(git show ":$f" 2>/dev/null || true)
  [ -z "$staged" ] && continue
  for p in "${patterns[@]}"; do
    hits=$(printf '%s\n' "$staged" | grep -nEi -e "$p" || true)
    if [ -n "$hits" ]; then
      report+="  $f:"$'\n'
      report+="$(printf '%s\n' "$hits" | sed 's/^/    /')"$'\n'
    fi
  done
done <<< "$files"

if [ -n "$report" ]; then
  {
    echo "BLOCKED: possible secret(s) in staged content:"
    printf '%s' "$report"
    echo "Unstage/remove the secret, or if it is a false positive the user can commit with --no-verify."
  } >&2
  exit 2
fi

exit 0
