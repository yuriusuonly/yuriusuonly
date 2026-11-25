# AGENTS.md

## Stack & scope
- Expo (SDK ~58) + Expo Router app targeting **web only** (`app.config.js` sets `platforms: ["web"]`, `web.output: "static"`, `bundler: "metro"` with `apiRoutes: true`).
- UI/styling: React 19, React Native Web, NativeWind v4 + Tailwind v3. Global CSS entry is `stylesheets/global.css` (wired in `metro.config.js`).
- Plain JavaScript codebase: no TypeScript dependency. Types are documented with JSDoc (`@module`, `@typedef`/`@type`, `@param`, `@returns` — never `@example`).
- **Bun (≥1.4.5) is the only runtime.** Install, scripts, unit tests, CI and Docker all use Bun; there is no npm/`package-lock.json`. The app is a static export, so Bun runs the toolchain, not a server runtime.

## Commands (from `package.json`)
- `bun install` — install from `bun.lock`; `bun run bun:test` — run the `test/system/` suite with `bun:test`.
- `bun run expo:start` — dev server on `$URL_PORT`; `expo:start:tunnel` — tunnel mode; `expo:build` — static export into `build/`; `expo:serve` — serve `build/` on `$URL_PORT`.
- `bun run opencode` — launch OpenCode; `bun run skill` — manage the skills in `.agents/skills/`.
- `bun run caddy` / `caddy:trust` — HTTPS edge and local CA trust; `bun run docker:build|up|down|logs|docker` — Compose lifecycle.
- `bun run eas:initialize` / `eas:deploy` — link the EAS project and deploy the exported artifact; `bun run gh`, `git`, `gh:secrets`, `git:push`, `github:remote`, `github:deploy` — GitHub tooling.
- Every command loads `.env` through `scripts/*` launchers; never `set -a && . ./.env` in `package.json`.

## Launcher & system conventions
- `package.json` scripts are the source of truth for tool invocations and call thin launchers in `scripts/`. Each launcher uses `rawArguments()` (original argv order), loads `.env` with `{ optional: true }`, chdirs to the workspace root, then spawns the tool with the merged environment.
- Expo's dev/serve commands ignore `URL_PORT` in the environment, so `scripts/expo.js` appends `--port` for `start`/`serve`. The same launcher is used in Docker, where `URL_PORT` arrives as a container env var.
- `scripts/gh.js` injects `--repo` from `GITHUB_REPOSITORY` for `secret set`; `scripts/git.js` injects the origin URL from `GITHUB_REPOSITORY` for `remote add origin` and a token credential helper for `push`; `scripts/eas.js` maps `EAS_TOKEN` → `EXPO_TOKEN` and runs `bun x --bun eas-cli`; `scripts/caddy.js` passes `.env` through the process environment instead of using Caddy's `--envfile`.
- `system/*` modules wrap Node built-ins rather than reimplementing them: `argument.js` → `node:util.parseArgs`, `console.js` → `node:console`, `io.js` → `node:fs`, `path.js` → `node:path`, `process.js` → `node:child_process`, `uri.js` → `URL`. Scripts import only from `system/*`, never `node:*` directly.
- `system/*` uses named ESM exports, no shebangs, and imports Node APIs from `node:*` (named bindings from `node:process` except `signal.js`). Modules return literal data (objects, arrays, strings, numbers, booleans, arrow functions) — never `Date`, `URL`, or stream objects. Modules with a real failure path define a private `*Error` factory returning a plain `{ name, message, cause }` object.
- `console.js` exports `info`, `warn`, `error`, `debug`, and `trace`; `debug(task, ...args)` times a sync or async task, prints only its elapsed duration, returns the task result and rethrows task failures. `error` and `debug` do not call `trace` implicitly. Object values render with `util.inspect` at unlimited depth.
- `process.js` is synchronous: `exec()` → `{code, stdout, stderr, error}`, `spawn()` → `{code, signal, stdout, stderr, error}`; neither returns a promise or child handle. Launchers time `spawn()` with `debug()` and `exit()` on failure.
- `path.base()` strips the extension; `extension()` has no leading dot; `parent()` is `dirname`. `io.js` exports only `read`/`write`; `uri.js` exports `url`, `encode`, `decode`, `encodeUriComponent`, `decodeUriComponent`, `fileUrlToPath`, `pathToFileUrl`.

## Project structure / conventions
- **No absolute paths anywhere in the project** (source, configs, docs). Use workspace-relative paths; exception: `node_modules/` internals may do what the tooling requires.
- Routing uses Expo Router file-based routes under `app/` (e.g. `_layout.js`, `index.js`, `+not-found.js`, `+html.js`, and dimension routes like `app/projects/index.js` — thin re-exports of their screens). Screens live under `screens/` (`root.js` — the home screen; `projects/`, `awards/`, `career/`, `resume/` — one folder per dimension with its screen named after the folder, plus flat content files per card).
- Shared modules live under `shared/` (`config.js` reads `EXPO_PUBLIC_*` env vars; `theme.js` exports base color tokens and the `DimensionTheme` shape only). Zustand stores live under `stores/`; reusable components under `components/`.
- Motion stack: React Native `Animated` + DOM pointer events only — no WebGL; `zustand` for expansion overture state.
- API/special routes follow Expo Router web conventions in filenames: `app/api/health+api.js`, `manifest.json+api.js`, `robots.txt+api.js`, `service-worker.js+api.js`.
- Assets: `png/`, `jpg/` (photos, e.g. `jpg/avatar.jpg`), `svg/`, `ttf/` (custom font `Outfit` loaded in `app/_layout.js`). Local design references (e.g. `.dribbble/portfolio-website-v1.png`, gitignored) may live under `.dribbble/`.
- MCP: `opencode.json` keeps the local `dribbble` MCP (`bun x --bun dribbble-mcp`) and adds the remote `github` MCP authenticated with `GITHUB_TOKEN` (`oauth: false`). The Dribbble server passes `DRIBBBLE_CLIENT_ID`/`DRIBBBLE_CLIENT_SECRET` explicitly through its `environment` mapping with `{env:...}` substitutions — relying on inheritance alone breaks when the shared OpenCode service was started from another project without this workspace's `.env`. It also sets `instructions` to `CONTRIBUTING.md` and `DESIGN.md`, and disables automatic compaction.

## Runtime & deployment notes
- `.env` holds `EXPO_PUBLIC_*` (bundled/client-visible), URL/proxy vars (`URL_PROTOCOL`, `URL_HOST`, `URL_PORT`, `URL_PROXY_*`, `URL_BASE`, `URL_API`), Expo/EAS auth and linkage (`EAS_TOKEN` remapped to `EXPO_TOKEN`, `EAS_PROJECT_ID`, `EAS_PROJECT_SLUG`), and GitHub config (`GITHUB_REPOSITORY`, `GITHUB_TOKEN`). Keep it POSIX-compatible (`KEY=value` lines); `system/environment.js` parses it with `node:util.parseEnv` and `.env` is gitignored.
- Expo's CLI ignores its own port env var, so the port is expanded by the launcher (`scripts/expo.js`) before spawning the CLI; Caddy receives ports from the process environment or Compose interpolation.
- `Dockerfile` uses `oven/bun:1.4.5-alpine` in both stages, installs with `bun install --frozen-lockfile`, and exports with `bun run expo:build`. It defines no CMD: Compose's `server` runs `bun ./scripts/expo.js serve build` and `caddy` runs the HTTPS edge. Healthcheck hits `/api/health` on `$URL_PORT`.
- CI (`.github/workflows/deploy.yml`) sets up Bun, restores `.env` from the `DOT_ENV` secret, installs with `bun install --frozen-lockfile` and runs `bun run eas:deploy`. When the GitHub keys are renamed locally, refresh `DOT_ENV`.
- `build/`, `node_modules/` and `.expo/` are generated/ignored. Edit source in the six root source folders (`app/`, `components/`, `screens/`, `shared/`, `stores/`, `stylesheets/`) and config/launchers at the repo root, not `build/`.
- `expo export` can keep Metro's transformer cache across runs even with `--clear` — if a rebuilt bundle still shows previously inlined strings, delete `.expo/web/cache` and `build/` and export again.

## Maintenance
- Keep `README.md`, `CONTRIBUTING.md`, `DESIGN.md`, and this file in sync with behavioral/config changes. State each fact once in its canonical doc and reference it elsewhere.
- Update `.gitignore`/`.dockerignore` when new generated artifacts or local files appear.
- Follow `CONTRIBUTING.md` for formatting and commit prefixes: `(new|fix|refactor|chore|ui) <Short description>`. Commit automatically when work is done, staging only intentional files (never `.env`); never push automatically.
