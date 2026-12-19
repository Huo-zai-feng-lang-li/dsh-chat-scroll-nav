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

- Built and verified against DeepSeek Harness `0.3.0-rc.4` (Desktop profile).
- `engines.dsh`: `^0.3.0-rc.4`.
- Uses only the DSH Client-provided `slots`, `locale`, and React instance. No third-party runtime dependency and no build step.

## Install

### DSH UI

1. Open **Plugins → Installed → Add plugin**.
2. Choose this repository directory (or the cloned directory).
3. Confirm **Chat prompt navigation** / **聊天提问导航** is enabled.

### DSH CLI

```sh
git clone https://github.com/Huo-zai-feng-lang-li/dsh-chat-scroll-nav.git
dsh plugin --profile desktop add ./dsh-chat-scroll-nav
```

`dsh plugin --profile desktop ...` forwards the remaining arguments to the profile's pnpm. If the bundle is not yet enabled, turn on **Chat prompt navigation** / **聊天提问导航** on the Plugins page.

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
```

### How it works

- Renders a root-level floating control through the additive `shell.overlay` list slot. It intentionally does not use `conversation.chat.aside`, a `single` slot already occupied by the Session panel.
- Locates the active transcript through `[data-chat-flow]` and its `[data-conversation-scroll]` scrollport.
- Uses `[data-chat-flow-kind="user"]` rows and their `data-chat-node-key` identities; updates through MutationObserver, capture-phase scroll/resize listeners, and ResizeObserver.
- Registers through `ctx.slots.inject` / `ctx.slots.register` and `ctx.locale.register`; lifecycle cleanup is owned by the plugin context.

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

[MIT](LICENSE)
