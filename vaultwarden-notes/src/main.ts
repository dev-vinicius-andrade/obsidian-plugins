import {
	App,
	Menu,
	Plugin,
	PluginSettingTab,
	Setting,
	Notice,
	Modal,
	TFile,
	requestUrl,
} from "obsidian";

interface VaultwardenSettings {
	serverUrl: string;
	userEmail: string;
	clientId: string;
	clientSecret: string;
}

const DEFAULT_SETTINGS: VaultwardenSettings = {
	serverUrl: "",
	userEmail: "",
	clientId: "",
	clientSecret: "",
};

export default class VaultwardenNotesPlugin extends Plugin {
	settings: VaultwardenSettings;

	async onload() {
		await this.loadSettings();

		this.addCommand({
			id: "save-note-to-vaultwarden",
			name: "Save note to Vaultwarden",
			checkCallback: (checking) => {
				const file = this.app.workspace.getActiveFile();
				if (!file) return false;
				if (checking) return true;
				this.saveNoteToVaultwarden(file);
			},
		});

		this.addCommand({
			id: "load-note-from-vaultwarden",
			name: "Load note from Vaultwarden",
			callback: () => this.loadNoteFromVaultwarden(),
		});

		this.registerEvent(
			this.app.workspace.on("file-menu", (menu: Menu, file) => {
				if (file instanceof TFile && file.extension === "md") {
					menu.addItem((item) => {
						item
							.setTitle("Save to Vaultwarden")
							.setIcon("lock")
							.onClick(() => this.saveNoteToVaultwarden(file));
					});
				}
			}),
		);

		this.addSettingTab(new VaultwardenSettingTab(this.app, this));
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	private async getAccessToken(): Promise<string | null> {
		if (!this.settings.serverUrl || !this.settings.clientId || !this.settings.clientSecret) {
			new Notice("Vaultwarden: configure server URL, client ID, and client secret in settings.");
			return null;
		}

		try {
			let tokenResp;
			try {
				tokenResp = await requestUrl({
					url: `${this.settings.serverUrl}/identity/connect/token`,
					method: "POST",
					contentType: "application/x-www-form-urlencoded",
					body: new URLSearchParams({
						grant_type: "client_credentials",
						client_id: this.settings.clientId,
						client_secret: this.settings.clientSecret,
						scope: "api",
					}).toString(),
				});
			} catch (e) {
				// requestUrl throws on 4xx; surface the server's error body if present
				const err = e as { status?: number; json?: { error?: string; error_description?: string } };
				const detail = err?.json?.error_description ?? err?.json?.error;
				throw new Error(`token ${err?.status ?? "?"}${detail ? `: ${detail}` : ""}`);
			}
			if (tokenResp.status < 200 || tokenResp.status >= 300) {
				throw new Error(`token ${tokenResp.status}`);
			}
			const tokenData = tokenResp.json as { access_token?: string };
			if (!tokenData.access_token) throw new Error("token response missing access_token");
			return tokenData.access_token;
		} catch (e) {
			new Notice(`Vaultwarden auth failed: ${(e as Error).message}`);
			return null;
		}
	}

	private async saveNoteToVaultwarden(file: import("obsidian").TFile) {
		const token = await this.getAccessToken();
		if (!token) return;

		const content = await this.app.vault.read(file);
		const name = file.basename;

		try {
			const resp = await requestUrl({
				url: `${this.settings.serverUrl}/api/ciphers`,
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					type: 2, // Secure Note
					name: name,
					notes: content,
					favorite: false,
				}),
			});
			if (resp.status < 200 || resp.status >= 300) {
				throw new Error(`create cipher ${resp.status}`);
			}
			new Notice(`Saved "${name}" to Vaultwarden.`);
		} catch (e) {
			new Notice(`Vaultwarden save failed: ${(e as Error).message}`);
		}
	}

	private async loadNoteFromVaultwarden() {
		const token = await this.getAccessToken();
		if (!token) return;

		new VaultwardenPickerModal(this.app, this.settings.serverUrl, token, async (cipher) => {
			const encryptedContent = cipher.notes ?? "";
			const fileName = `${cipher.name}.md`;

			const existing = this.app.vault.getAbstractFileByPath(fileName);
			if (existing && existing instanceof (await import("obsidian")).TFile) {
				await this.app.vault.modify(existing, encryptedContent);
				await this.app.workspace.getLeaf().openFile(existing);
			} else {
				const file = await this.app.vault.create(fileName, encryptedContent);
				await this.app.workspace.getLeaf().openFile(file);
			}
			new Notice(`Loaded "${cipher.name}" from Vaultwarden (encrypted).`);
		}).open();
	}
}

class VaultwardenPickerModal extends Modal {
	private serverUrl: string;
	private token: string;
	private onSelect: (cipher: { id: string; name: string; notes: string }) => void;

	constructor(
		app: App,
		serverUrl: string,
		token: string,
		onSelect: (cipher: { id: string; name: string; notes: string }) => void,
	) {
		super(app);
		this.serverUrl = serverUrl;
		this.token = token;
		this.onSelect = onSelect;
	}

	async onOpen() {
		const { contentEl } = this;
		contentEl.createEl("h3", { text: "Select a secure note" });

		try {
			const resp = await requestUrl({
				url: `${this.serverUrl}/api/ciphers?type=2`,
				headers: { Authorization: `Bearer ${this.token}` },
			});
			if (resp.status < 200 || resp.status >= 300) {
				throw new Error(`list ciphers ${resp.status}`);
			}
			const data = resp.json as { data?: Array<{ id: string; name: string; notes: string }> };
			const ciphers = data.data ?? [];

			if (ciphers.length === 0) {
				contentEl.createEl("p", { text: "No secure notes found." });
				return;
			}

			for (const cipher of ciphers) {
				const btn = contentEl.createEl("button", {
					text: cipher.name,
					cls: "vaultwarden-note-btn",
				});
				btn.addEventListener("click", () => {
					this.onSelect(cipher);
					this.close();
				});
			}
		} catch (e) {
			contentEl.createEl("p", { text: `Failed to load notes: ${(e as Error).message}` });
		}
	}

	onClose() {
		this.contentEl.empty();
	}
}

class VaultwardenSettingTab extends PluginSettingTab {
	plugin: VaultwardenNotesPlugin;

	constructor(app: App, plugin: VaultwardenNotesPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Server URL")
			.setDesc("Your Vaultwarden instance URL (no trailing slash)")
			.addText((text) =>
				text
					.setPlaceholder("https://vault.example.com")
					.setValue(this.plugin.settings.serverUrl)
					.onChange(async (value) => {
						this.plugin.settings.serverUrl = value.replace(/\/+$/, "");
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Client ID")
			.setDesc(
				"OAuth2 client ID from Vaultwarden account settings (the \"user.<your-user-id>\" string, NOT your email)",
			)
			.addText((text) =>
				text
					.setPlaceholder("user.809...")
					.setValue(this.plugin.settings.clientId)
					.onChange(async (value) => {
						this.plugin.settings.clientId = value.trim();
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Client secret")
			.setDesc("Secret shown next to the client ID (ends in \"LL\")")
			.addText((text) =>
				text
					.setPlaceholder("client secret")
					.setValue(this.plugin.settings.clientSecret)
					.onChange(async (value) => {
						this.plugin.settings.clientSecret = value.trim();
						await this.plugin.saveSettings();
					}),
			);

		new Setting(containerEl)
			.setName("Email")
			.setDesc("Account email (informational only; not used for auth)")
			.addText((text) =>
				text
					.setPlaceholder("you@example.com")
					.setValue(this.plugin.settings.userEmail)
					.onChange(async (value) => {
						this.plugin.settings.userEmail = value;
						await this.plugin.saveSettings();
					}),
			);
	}
}