# Vaultwarden Notes

Save Obsidian notes as encrypted Secure Notes in [Vaultwarden](https://github.com/dani-garcia/vaultwarden). Notes are stored encrypted on the server and displayed encrypted when loaded — decrypt manually with your master password via Vaultwarden's web vault or CLI.

## Features

- **Save**: Push active note to Vaultwarden as a Secure Note cipher.
- **Load**: Browse Secure Notes and open in Obsidian (content stays encrypted until external decrypt).
- **Auth**: Personal API key + client credentials flow against Bitwarden-compatible API.

## Install

Pick one method. Each installs the plugin into your Obsidian vault.

### Community Plugins

```
Obsidian → Settings → Community plugins → Browse → search "Vaultwarden Notes" → Install → Enable
```

### BRAT

```
BRAT → Add Beta plugin → dev-vinicius-andrade/obsidian-plugins/vaultwarden-notes
```

### Manual

```bash
mkdir -p <vault>/.obsidian/plugins/vaultwarden-notes
cp manifest.json dist/main.js src/styles.css <vault>/.obsidian/plugins/vaultwarden-notes/
```

Download `manifest.json`, `main.js`, and `styles.css` from the [latest release](../../releases).

### From source

```bash
npm install && npm run build
./link.sh /path/to/your/vault
```

Built `main.js` lands in `dist/`. `link.sh` symlinks it into your vault for live dev.

Already installed? Update via Community plugins, `BRAT → Update plugins`, or re-run `./link.sh`.

## Setup

1. In Vaultwarden web vault: **Account Settings → Security → Keys → Personal API Key**. Copy it.
2. In Obsidian: **Settings → Vaultwarden Notes** → enter server URL, email, and API key.

## Usage

- `Ctrl/Cmd+P` → "Save note to Vaultwarden" — saves active note.
- `Ctrl/Cmd+P` → "Load note from Vaultwarden" — pick a Secure Note to open (encrypted).

## Security

- Credentials stored in Obsidian's local data store (`data.json`).
- Note content sent over HTTPS to your Vaultwarden instance. Server encrypts at rest per its config.
- Loaded notes arrive encrypted. Decrypt via Vaultwarden web vault, `bw` CLI, or own tooling.

## Build from source

```bash
npm install
npm run build
```

Built `main.js` lands in `dist/`. Copy `dist/main.js`, `manifest.json`, and `src/styles.css` to vault plugin folder.