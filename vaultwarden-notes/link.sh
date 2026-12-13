#!/usr/bin/env bash
# link.sh — symlink vaultwarden-notes plugin into an Obsidian vault for live dev.
# Usage: ./link.sh /path/to/vault
# Requires: npm run build (dist/main.js must exist)

set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 <vault-path>" >&2
  exit 1
fi

VAULT="$1"
PLUGIN_DIR="$VAULT/.obsidian/plugins/vaultwarden-notes"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [[ ! -d "$VAULT/.obsidian" ]]; then
  echo "Error: $VAULT is not an Obsidian vault (no .obsidian folder)" >&2
  exit 1
fi

if [[ ! -f "$SCRIPT_DIR/dist/main.js" ]]; then
  echo "Error: dist/main.js not found. Run 'npm run build' first." >&2
  exit 1
fi

mkdir -p "$PLUGIN_DIR"

# Remove old files/links to avoid conflicts
rm -f "$PLUGIN_DIR/manifest.json" "$PLUGIN_DIR/main.js" "$PLUGIN_DIR/styles.css"

ln -s "$SCRIPT_DIR/manifest.json" "$PLUGIN_DIR/manifest.json"
ln -s "$SCRIPT_DIR/dist/main.js" "$PLUGIN_DIR/main.js"
ln -s "$SCRIPT_DIR/src/styles.css" "$PLUGIN_DIR/styles.css"

echo "Linked vaultwarden-notes to $PLUGIN_DIR"
echo "Rebuild with 'npm run dev' for live updates."