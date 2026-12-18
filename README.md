<div align="center">

If you support my work and want to keep me motivated to continue developing useful open source tools, consider leaving a [GitHub star](https://github.com/dev-vinicius-andrade/obsidian-plugins/stargazers). ⭐ And if you really think it is worth it, support me by [buying me a coffee](https://buymeacoffee.com/andradev.io). ☕

<a href="https://buymeacoffee.com/andradev.io"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="48"></a>

</div>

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
