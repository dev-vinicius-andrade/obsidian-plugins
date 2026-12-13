# obsidian-plugins

Collection of [Obsidian](https://obsidian.md) community plugins by Vinicius Andrade. Each plugin lives in its own folder with its own source, build, and README.

## Available plugins

<!-- Add a row per plugin. Keep this table as the catalog source of truth. -->

| Plugin | Description | Folder |
| ------ | ----------- | ------ |
| Vaultwarden Notes | Save/load Obsidian notes as encrypted Secure Notes in Vaultwarden | [vaultwarden-notes](vaultwarden-notes/) |

## Installing a plugin

Obsidian loads a plugin from `<your-vault>/.obsidian/plugins/<plugin-id>/`. Each plugin's own README has specific steps; the general flow:

### Manual install (from a release)

1. Create `<your-vault>/.obsidian/plugins/<plugin-id>/`.
2. Copy `manifest.json`, `main.js`, and `styles.css` (if present) from the plugin's release into that folder.
3. In Obsidian: **Settings → Community plugins**, enable the plugin.

### Build from source

```bash
cd <plugin-id>
npm install
npm run build
```

Then copy the resulting `manifest.json`, `main.js`, and `styles.css` into the vault folder above.

## Developing

See [CLAUDE.md](CLAUDE.md) for repo structure and conventions. Each plugin builds independently from inside its own folder (`npm run dev` for a watch build).
