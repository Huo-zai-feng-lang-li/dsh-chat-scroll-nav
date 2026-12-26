# Changelog

All notable changes to this project are documented here. The project follows [Semantic Versioning](https://semver.org/).

## [1.2.0] - 2026-12-26

### Added

- Plugin market index `index.json` (format 1) listing each released version with its full Git commit and `engines.dsh`, so a copy installed from Git can update from the Plugins **Discover** tab.
- `scripts/release.mjs`: one command bumps the version, records the release commit in the index, and pushes both commits to GitHub.

### Changed

- README install and upgrade instructions: GitHub (Git commit) installation supports one-click updates; local directory installation remains for development.
- Compatibility notes now match `engines.dsh` `^0.4.0-alpha.2`.

## [1.1.0] - 2026-12-19

### Added

- **Previous prompt** and **Next prompt** buttons above the host's **Back to bottom** control.
- Chinese and English labels through the DSH Client locale service.
- Light/dark theme token styling, hover state, visible keyboard focus ring, and reduced-motion support.
- A localized single-image detail document for the DSH Plugin Manager.

### Changed

- Prompt-navigation buttons use arrow icons with stems so they remain visually distinct from the host's chevron controls.
- The composer anchor includes the full composer seat, keeping the buttons clear of the task panel and other docked composer content.

### Fixed

- Clear direction anchors on manual scrolling, session changes, and page changes, so returning to a chat never skips the nearest prompt.
- Clean up observers, listeners, timers, and animation frames when the plugin is disabled or removed.

## [1.0.0] - 2026-12-19

### Added

- Initial Client bundle with a **Previous prompt** button beside the host's **Back to bottom** control.
