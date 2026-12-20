# Changelog

All notable changes to this project are documented here.

## [0.2.1] - 2026-12-20

### Fixed

- Connection-test failures are now returned as a successful API response with
  the real probe error in `result.error`; the plugin card therefore shows the
  upstream status/body instead of a misleading generic `HTTP 502`.

### Added

- A `memoryEnabled` master switch on the plugin page. When off, the host hides
  `trilium_remember` / `trilium_recall`, stops injecting the memory index, and
  switches the system-prompt guidance to notes-only wording. Notes and
  weekly-report tools remain available. Existing profiles default the switch
  to on.

## [0.2.0] - 2026-12-20

### Changed

- DSH 0.3.x support only: declare `engines.dsh: "^0.3.0-rc.1"`, update
  Cordis/DSH peer ranges and pin development dependencies to the running
  `0.3.0-rc.1` packages. Compatibility with DSH 0.1.x/0.2.x is intentionally
  dropped.
- Host: stop using the removed `installSettingsSection` / `settingsNamespace`
  API. The connection settings continue to live in
  `~/.dsh/dsh-trilium.json` and are handled by the plugin-page card.
- Client: use the Cordis `Context` type, current slot/locale types, and
  register the configuration card in `plugins.bundle.config` keyed by the
  bundle package name. The card renders the full form for the Plugins page.
- Client: remove the obsolete `dsh-client-runtime`,
  `dsh-client-ui-settings`, and `dsh-settings` dependencies; use current DSH
  theme tokens.

### Fixed

- `trilium_get_note`: the output schema now declares the `attributes` item
  fields, so notes carrying labels/relations pass output validation.
- `trilium_attachment upload`: gate on ETAPI ≥ 0.61.0 via `/app-info` and
  finalize binary content with `PUT /attachments/:id/content`.

### Added

- `trilium_remember` accepts `type` (`text` | `code`, default `text`) and
  `mime`; markdown-type notes use `type="code"` and `mime="text/x-markdown"`.
- Unit tests for the remember type/mime parameters.

## [0.1.0] - 2026-08-16

### Added

- 20 `trilium_*` agent tools: notes CRUD/undelete/clone, search, attributes,
  attachments, calendar notes, revisions, backup/export/import, history,
  memory remember/recall, and the weekly-report workflow.
- Live memory index auto-injected at session start (toggleable).
- Standalone settings card (设置 → 插件 → 可配置) with connection test.
- Config store at `~/.dsh/dsh-trilium.json` (0600, atomic write).
- System-prompt announcement with the memory rules.
- Bilingual README (English + 中文).
