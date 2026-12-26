# dsh-chat-scroll-nav

English | [简体中文](README.zh.md)

DeepSeek Harness (DSH) Client plugin that adds **Previous prompt** and **Next prompt** buttons beside the chat's built-in **Back to bottom** control.

![Previous prompt and Next prompt buttons above the Back to bottom control](docs/preview.svg)

## Features

- **Previous prompt** scrolls to the nearest loaded user message above the current viewport.
- **Next prompt** scrolls to the nearest loaded user message below the current viewport.
- The target is smoothly scrolled to the top with a 20px safety margin; repeated clicks always advance in the chosen direction.
- When no loaded user message exists in a direction, that button is disabled with `aria-disabled="true"`.
- The host's **Back to bottom** control keeps its original behavior and appearance.
- Uses host theme tokens, floating-button size/radius/shadow, and the DSH Client locale service. Supports Chinese, English, light/dark themes, and `prefers-reduced-motion`.
- Buttons sit above the full composer stack (including the task panel); they clean up on page change, blank sessions, disablement, and removal.

## Compatibility

- Built and verified against DeepSeek Harness `0.4.0-alpha.2` (Desktop profile).
- `engines.dsh`: `^0.4.0-alpha.2`.
- Uses only the DSH Client-provided `slots`, `locale`, and React instance. No third-party runtime dependency and no build step.

## Install

### From GitHub (one-click updates)

Only a copy installed from a Git commit can be updated with the **Update** button.

- **Through Discover (recommended)**: open **Plugins → Discover**, click **Add index source**, enter this repository address `https://github.com/Huo-zai-feng-lang-li/dsh-chat-scroll-nav`, then click **Install** on the plugin card. Discover comes from the optional **Custom plugin indexes** bundle; turn it on on the Plugins page when there is no Discover tab.
- **Pin a commit by hand**: open **Plugins → Installed → Add plugin** and paste `git+https://github.com/Huo-zai-feng-lang-li/dsh-chat-scroll-nav.git#<40-digit commit SHA>` (copy the SHA from the commit page on GitHub).

After installing from GitHub the plugin code lives in the profile's `node_modules`, so local edits in a workspace do not take effect automatically. Publish a new version after changing the code (see "Release a new version").

### DSH UI (local directory, for development)

1. Open **Plugins → Installed → Add plugin**.
2. Choose this repository directory (or the cloned directory).
3. Confirm **Chat prompt navigation** / **聊天提问导航** is enabled.

> A copy installed as a local directory (`link:`) has no update channel; use the GitHub installation above for one-click updates.

### DSH CLI

```sh
git clone https://github.com/Huo-zai-feng-lang-li/dsh-chat-scroll-nav.git
dsh plugin --profile desktop add ./dsh-chat-scroll-nav
```

`dsh plugin --profile desktop ...` forwards the remaining arguments to the profile's pnpm. If the bundle is not yet enabled, turn on **Chat prompt navigation** / **聊天提问导航** on the Plugins page.

## Update

After a new version is published, open **Plugins → Discover** and click **Refresh** (a fetched index is cached for about 10 minutes; Refresh reads it again):

1. The plugin card shows an **Update** button; click it and confirm in the dialog.
2. DSH removes the old version, installs the new one, and enables it again; a failed install restores the old version.

Every version in `index.json` pins a full Git commit, and DSH accepts only commits of the same repository directory.

## Usage

In a regular chat session, the bottom-right control group appears in this order:

1. **Previous prompt** (↑ with stem) — jump to the earlier user prompt.
2. **Next prompt** (↓ with stem) — jump to the later user prompt.
3. Built-in **Back to bottom** (chevron down) — unchanged host behavior.

The two prompt-navigation buttons share the column's right edge and stay above the composer and task panel.

## Disable and uninstall

- **Disable**: **Plugins** → **Chat prompt navigation** → turn it off.
- **Uninstall**: use the remove action on the same row, or run:

```sh
dsh plugin --profile desktop remove dsh-chat-scroll-nav
```

The buttons disappear as soon as the plugin is disabled or removed. A page refresh is not required when Client HMR is active.

## Limitations

- Only user messages already loaded into the DOM participate. Older history behind **Load older** is not auto-loaded; the corresponding direction button is disabled when the loaded window reaches its edge.
- Specialized virtualized transcripts participate only through the user rows currently rendered.
- Only `[data-chat-flow-kind="user"]` rows count as prompts; steering echoes, assistant rows, and tool rows are excluded.
- Button geometry depends on the current DSH Chat DOM and theme tokens. Re-verify layout anchors after a major DSH upgrade.

## Development

```text
package.json        Package and DSH bundle / client manifest
cordis.patch.yml    Profile patch that inserts the chat-scroll-nav row
index.js            Host entry (no runtime work)
client.js           Client control, placement, scrolling, and cleanup
locale/             Plugin Manager metadata (en, zh)
docs/               Detail document(s) and feature preview
icon.svg            Plugin icon
index.json          Plugin market index (install and update data for Discover)
scripts/release.mjs Release script: bump version, write index, push
```

### Release a new version

```sh
node scripts/release.mjs patch   # or minor / major / 1.2.0
```

The script bumps the `package.json` version and commits it, adds the new version to `index.json` pinned to that release commit and commits the index, then pushes `origin main`. After the push, **Plugins → Discover** offers **Update**.

`index.json` is the DSH plugin market index (format 1): `versions` is ordered newest first and each version records `version`, `publishTimestamp`, and `source` (`type: "git"`, repository URL, full commit SHA, `engines.dsh`).

### How it works

- Renders a root-level floating control through the additive `shell.overlay` list slot. It intentionally does not use `conversation.chat.aside`, a `single` slot already occupied by the Session panel.
- Locates the active transcript through `[data-chat-flow]` and its `[data-conversation-scroll]` scrollport.
- Uses `[data-chat-flow-kind="user"]` rows and their `data-chat-node-key` identities; updates through MutationObserver, capture-phase scroll/resize listeners, and ResizeObserver.
- Registers through `ctx.slots.inject` / `ctx.slots.register` and `ctx.locale.register`; lifecycle cleanup is owned by the plugin context.

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

[MIT](LICENSE)
