# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

Monorepo that collects multiple Obsidian community plugins. Each plugin is self-contained in its own top-level folder with its own source, build, README, and install instructions. The repo root holds an index of every available plugin and how to install it.

> Bootstrap state (2026-12-12): only the root `README.md` exists so far. No plugins have been added yet. The conventions below are the intended structure to follow when adding one.

## Layout

```
/                     repo root
  README.md           index of all plugins + install instructions (source of truth for the catalog)
  CLAUDE.md           this file
  <plugin-id>/        one folder per plugin, folder name == plugin manifest id
```

Each `<plugin-id>/` folder is a standard Obsidian plugin project:

```
<plugin-id>/
  manifest.json       id, name, version, minAppVersion, description, author, isDesktopOnly
  main.ts             plugin entry (source)
  package.json        scripts + deps for this plugin only
  tsconfig.json
  esbuild.config.mjs  bundler config
  styles.css          optional
  versions.json       minAppVersion per plugin version
  README.md           what it does + how to install this specific plugin
```

Plugins are independent: no shared root `package.json` or workspace. Each folder builds and versions on its own.

## Commands

Run inside a plugin folder (`cd <plugin-id>`), not the repo root:

- `npm install` — install that plugin's deps
- `npm run dev` — esbuild watch build (outputs `main.js`)
- `npm run build` — type-check (`tsc -noEmit`) + production bundle

No test runner or linter is configured yet; add per-plugin if a plugin needs one.

## Install model (how a built plugin reaches Obsidian)

A plugin runs from `<vault>/.obsidian/plugins/<plugin-id>/` and needs exactly three built files there: `manifest.json`, `main.js`, `styles.css` (if present). `main.js` is the bundler output of `main.ts` — never edited by hand. Each plugin's README documents its own install steps; the root README indexes them.

## Secret scanning (two layers)

1. **Git pre-commit hook** — `.githooks/pre-commit` scans staged content and blocks commits containing likely secrets (private keys, AWS/GitHub/GitLab/Slack/OpenAI/Anthropic/Google tokens, JWTs, `key = "value"` assignments). Enable once per clone:
   ```bash
   git config core.hooksPath .githooks
   ```
   Bypass a false positive with `git commit --no-verify`.
2. **Claude Code hook** — `.claude/settings.json` registers a `PreToolUse` (Bash) hook, `.claude/hooks/secret-scan.sh`, that runs the same scan before Claude executes any `git commit`, blocking it if a secret is staged.

Both skip `.gitignore` and the hook files themselves (they contain pattern words by design). Keep literal secret-shaped strings out of tracked docs or the scanners will flag them.

## Commit / PR rules

- Never add co-author or attribution lines. No `Co-Authored-By: Claude`, no "Generated with Claude Code", no Anthropic attribution anywhere in commit messages or PR descriptions.
- Write commit messages as the human author's own.

## Conventions when adding a plugin

- Folder name must equal the `id` in its `manifest.json`.
- Add the plugin to the root `README.md` index (name, one-line description, link to its folder/README).
- Bump both `manifest.json` `version` and `versions.json` when releasing.
