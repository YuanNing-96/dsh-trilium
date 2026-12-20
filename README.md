# dsh-trilium

[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.3.0--rc.1%20%3C0.4.0-5b8def)](https://github.com/deepseek-ai/deepseek-harness)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
![awesome · DSH plugin](https://awesome-dsh-plugin.com/badge.svg)
![CI](https://github.com/YuanNing-96/dsh-trilium/actions/workflows/ci.yml/badge.svg)

English | [中文](./README.zh.md)

A DeepSeek Harness (DSH) Web GUI plugin that connects your **Trilium** notes to the
agent through the ETAPI: durable memory, note management, full-text search, a weekly
report workflow, attachments, calendar notes, backups, and a plugin page
configuration card.

## Highlights

- **Memory**: `trilium_remember` / `trilium_recall` scoped to a memory directory,
  plus auto-injected memory index at session start (toggleable). A memory
  master switch disables the memory tools, index injection, and memory
  guidance, leaving Trilium as a notes-only store.
- **Notes**: create / read / update / delete / undelete, tree browsing, cloning
  (multi-folder reuse), attributes (label/relation), revisions.
- **Search**: Trilium full-text syntax (`"exact phrase"`, `#label`, subtree scoping).
- **Weekly report**: `trilium_weekly_report` collects the week's material and stores
  the finished report with `startDate`/`endDate` labels.
- **Attachments & calendar**: `trilium_attachment`, `trilium_calendar`.
- **Backup & migration**: `trilium_backup`, `trilium_export`, `trilium_import`.
- **Plugin page card**: 插件 → dsh-trilium (server URL, token, memory directory,
  switches, connection test).
- **Safe by default**: config in `~/.dsh/dsh-trilium.json` (0600); token never
  enters cordis.yml or the model context; deletes require `confirm`.

## Install

```sh
dsh plugin --profile web add github:YuanNing-96/dsh-trilium
```

Restart `dsh web`. The repository ships `lib/`, so git installs normally need no
build approval.

## Tools

`trilium_app_info` `trilium_search` `trilium_get_note` `trilium_list_children`
`trilium_create_note` `trilium_update_note` `trilium_delete_note` `trilium_undelete_note`
`trilium_clone` `trilium_attribute` `trilium_attachment` `trilium_calendar`
`trilium_remember` `trilium_recall` `trilium_weekly_report` `trilium_revisions`
`trilium_backup` `trilium_export` `trilium_import` `trilium_history`

## Verify after install

```sh
# the agent tools should be listed in the session (or just ask the agent)
# connection test: 插件 → dsh-trilium → 测试连接
# the config route requires an authenticated DSH Peer; an anonymous curl is
# expected to return 401/503, not JSON.
```

## Requirements

- DSH `^0.3.0-rc.1` (0.3.x), Node `^22.19.0 || >=24.0.0`
- Trilium with ETAPI enabled (TriliumNext 0.10x+ or classic Trilium)
- Older DSH lines (0.1.x/0.2.x) are not supported.

## Development

```sh
npm install
npm run typecheck
npm run build
npm test
```

See [DEV_DEPENDENCIES.md](./DEV_DEPENDENCIES.md) for the exact development
versions installed for DSH 0.3.0-rc.1 and the reinstall commands.

## Distribution

This repository is the maintained fork. Install it from GitHub with the
command above. The `dsh-trilium` package on npm is the upstream release and
does not contain these DSH 0.3 changes.

## License

[MIT](./LICENSE)
