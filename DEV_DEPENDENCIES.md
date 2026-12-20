# Development dependencies used in this container

This file records the development environment used to port `dsh-trilium`
0.2.0 to DeepSeek Harness (DSH) `0.3.0-rc.1`. It is here because
`node_modules/` is intentionally ignored by Git and may disappear when the
container volume is not mounted or is recreated.

## Recorded environment

- Date: 2026-12-20 (Asia/Shanghai)
- Working directory: `/workspace/dsh-trilium`
- Node.js: `v24.22.3`
- npm: `11.19.1`
- Running DSH: `0.3.0-rc.1`
- npm cache used: `/workspace/.npm-cache`

## Installed direct development dependencies

These are the actual top-level versions resolved for this build. The DSH
packages are pinned exactly to the running `0.3.0-rc.1` line so typechecking
and tests run against the installed DSH version; `package.json`'s
`engines.dsh`/peer ranges still allow the supported `0.3.x` range.

| Package | Installed version |
|---|---|
| `@deepseek-ai/cordis` | `4.2.0` |
| `@deepseek-ai/dsh-client-locale` | `0.3.0-rc.1` |
| `@deepseek-ai/dsh-client-ui-plugin-manager` | `0.3.0-rc.1` |
| `@deepseek-ai/dsh-client-ui-renderer` | `0.3.0-rc.1` |
| `@deepseek-ai/dsh-client-ui-slots` | `0.3.0-rc.1` |
| `@deepseek-ai/dsh-host-webserver` | `0.3.0-rc.1` |
| `@deepseek-ai/dsh-llm` | `0.3.0-rc.1` |
| `@deepseek-ai/dsh-system-prompt` | `0.3.0-rc.1` |
| `@deepseek-ai/dsh-tools` | `0.3.0-rc.1` |
| `@deepseek-ai/schemastery` | `3.20.0` |
| `@types/node` | `24.13.3` |
| `@types/react` | `18.3.31` |
| `@types/react-dom` | `18.3.7` |
| `lightningcss` | `1.33.0` |
| `react` | `18.3.1` |
| `react-dom` | `18.2.0` |
| `tsdown` | `0.22.14` |
| `typescript` | `5.7.3` |

`package-lock.json` is the authoritative complete lockfile (including
transitive packages). The original install was run as:

```sh
cd /workspace/dsh-trilium
npm install --ignore-scripts --cache /workspace/.npm-cache --no-audit --no-fund
```

`--ignore-scripts` avoids the package's `prepare` build while installing;
the build is run explicitly below. The cache flag is only needed when the
default npm cache is not writable in the container.

## Reinstall after node_modules is lost

From a workspace containing `package.json`, `package-lock.json`, and `src/`:

```sh
cd /workspace/dsh-trilium
npm ci --ignore-scripts --cache /workspace/.npm-cache --no-audit --no-fund
npm run typecheck
npm run build
npm test
```

If `npm ci` is unavailable, `npm install --ignore-scripts` can be used
instead; `package-lock.json` still pins the versions. The DSH package
versions in the table can be changed together with `package.json` and
`package-lock.json` when moving to a newer DSH release.

## Generated versus ignored files

- `lib/` is the build output consumed by the package (`main` and
  `exports["./client"]`), and is tracked in this repository.
- `node_modules/` is ignored by `.gitignore`; recreate it with the commands
  above.
- `DEV_DEPENDENCIES.md` itself is not included in the npm package's `files`
  list; it is a repository/development record.
