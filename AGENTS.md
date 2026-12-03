# AGENTS.md

## Stack & scope
- Expo (SDK ~58) + Expo Router app targeting **web only** (`app.config.js` sets `platforms: ["web"]`, `web.output: "static"`, `bundler: "metro"` with `apiRoutes: true`).
- UI/styling: React 19, React Native Web, NativeWind v4 + Tailwind v3. Global CSS entry is `src/stylesheets/global.css` (wired in `metro.config.js`).
- Plain JavaScript codebase: no TypeScript dependency. Types are documented with JSDoc (`@module`, `@typedef`/`@type`, `@param`, `@returns` — never `@example`).
- **Bun (≥1.4.5) is the only runtime.** Install, scripts, unit tests, CI and Docker all use Bun; there is no npm/`package-lock.json`. The app is a static export, so Bun runs the toolchain, not a server runtime.

## Commands (from `package.json`)
- `bun install` — install from `bun.lock`; `bun run bun:test` — run the `test/` suite with `bun:test`.
- `bun run expo:start` — dev server on `$URL_PORT`; `expo:start:tunnel` — tunnel mode; `expo:build` — static export into `build/`; `expo:serve` — serve `build/` on `$URL_PORT`.
- `bun run opencode` — launch OpenCode; `bun run skill` — manage the skills in `.agents/skills/`.
- `bun run local-ssl-proxy` — local HTTPS edge via `bun x local-ssl-proxy`; `bun run docker:build|up|down|logs|docker` — Compose lifecycle.
- `bun run eas:deploy` — export and deploy the artifact; `bun run gh`, `gh:secret:set`, `git` — GitHub tooling.
- Every script routes through `src/main.js`, which loads `.env`; never `set -a && . ./.env` in `package.json`.

## Launcher conventions
- `package.json` scripts are the source of truth for tool invocations. Each calls `bun ./src/main.js <command> ...`; the wrapper forwards argv in its original order, chdirs to the workspace root, spawns through `node:child_process.spawnSync` with inherited stdio, and propagates the child's exit code.
- `src/main.js` resolves `.env` relative to itself and merges it over the host environment (repo values win). Bun's automatic `.env` loading is disabled via `bunfig.toml` (`[env] file = false`). A missing `.env` is tolerated.
- Command aliases live in one `targets` map in `src/main.js`: `bun`, `docker`, `eas` (`bun x --bun eas-cli`), `expo` (local Expo CLI), `gh`, `git`, `opencode` (`bun x --trust @opencode/cli`), and `skills` (`bun x skills`). `local-ssl-proxy` and `eas-cli` run through the `bun` alias via `bun x`. Unsupported commands exit non-zero. These tools are fetched on demand — there are no devDependencies or trusted-dependency entries.
- Command-specific behavior stays in the wrapper: Expo's dev/serve commands get `--port $URL_PORT` (the CLI ignores the env var; Docker injects it as a real env var); `bun x local-ssl-proxy` gets `--source` (`URL_PROXY_PORT`) and `--target` (`URL_PORT`); `gh secret set` gets `--repo` from `GITHUB_REPOSITORY`; `git remote add origin` with no URL uses `GITHUB_REPOSITORY`; `git push` installs a short-lived token credential helper from `GITHUB_TOKEN` and refreshes `ENV` from `.env` before pushing.
- The HTTPS proxy gets `--source` (`URL_PROXY_PORT`) and `--target` (`URL_PORT`) injected by the wrapper; Docker adds `--hostname 0.0.0.0` so the listener is reachable through the published port. Its self-signed localhost certificate is accepted as a browser warning — there is no CA-trust command.
- `test/main.test.js` covers argument forwarding, exit-code propagation, and unsupported commands without depending on `.env` secrets.

## Project structure / conventions
- **No absolute paths anywhere in the project** (source, configs, docs). Use workspace-relative paths; exception: `node_modules/` internals may do what the tooling requires.
- Routing uses Expo Router file-based routes under `src/app/` (e.g. `_layout.js`, `index.js`, `+not-found.js`, `+html.js`, and dimension routes like `src/app/projects/index.js` — thin re-exports of their screens). Screens live under `src/screens/` (`root.js` — the home screen; `projects/`, `awards/`, `career/`, `resume/` — one folder per dimension with its screen named after the folder, plus flat content files per card).
- Shared modules live under `src/shared/` (`config.js` reads `EXPO_PUBLIC_*` env vars; `theme.js` exports base color tokens and the `DimensionTheme` shape only). Zustand stores live under `src/stores/`; reusable components under `src/components/`.
- Motion stack: React Native `Animated` + DOM pointer events only — no WebGL; `zustand` for expansion overture state.
- API/special routes follow Expo Router web conventions in filenames: `src/app/api/health+api.js`, `manifest.json+api.js`, `robots.txt+api.js`, `service-worker.js+api.js`.
- Assets: `png/`, `jpg/` (photos, e.g. `jpg/avatar.jpg`), `svg/`, `ttf/` (custom font `Outfit` loaded in `src/app/_layout.js`). Local design references (e.g. `.dribbble/portfolio-website-v1.png`, gitignored) may live under `.dribbble/`.
- MCP: `opencode.json` keeps the local `dribbble` MCP (`bun x --bun dribbble-mcp`) and adds the remote `github` MCP authenticated with `GITHUB_TOKEN` (`oauth: false`), plus the official remote `expo` MCP (`https://mcp.expo.dev/mcp`) with `Authorization: Bearer {env:EXPO_TOKEN}` (`oauth: false`; Expo accepts robot tokens for MCP, not personal `EXPO_TOKEN`s). The Dribbble server passes `DRIBBBLE_CLIENT_ID`/`DRIBBBLE_CLIENT_SECRET` explicitly through its `environment` mapping with `{env:...}` substitutions — relying on inheritance alone breaks when the shared OpenCode service was started from another project without this workspace's `.env`. It also sets `instructions` to `CONTRIBUTING.md` and `DESIGN.md`.

## Runtime & deployment notes
- `.env` holds `EXPO_PUBLIC_*` (bundled/client-visible), URL vars (`URL_PORT`, `URL_PROXY_PORT`, `URL_BASE`, `URL_API_BASE`), Expo/EAS auth and linkage (`EXPO_TOKEN`, `EAS_PROJECT_ID`, `EAS_PROJECT_SLUG`), GitHub config (`GITHUB_REPOSITORY`, `GITHUB_TOKEN`), and Dribbble OAuth client credentials. Keep it POSIX-compatible (`KEY=value` lines); `src/main.js` parses it with `node:util.parseEnv` and `.env` is gitignored.
- Expo's CLI ignores its own port env var, so the port is appended by `src/main.js` before spawning the CLI; the HTTPS proxy receives its source/target ports from the same process environment or Compose interpolation.
- `Dockerfile` uses `oven/bun:1.4.5-alpine` in both stages, installs with `bun install --frozen-lockfile`, and exports with `bun run expo:build`. It defines no CMD: Compose's `server` runs `bun ./src/main.js expo serve build`, `proxy` runs `bun ./src/main.js bun x local-ssl-proxy --hostname 0.0.0.0`, and the bunx cache is warmed at build time. Healthcheck hits `/api/health` on `$URL_PORT`.
- CI (`.github/workflows/deployment.yml`) sets up Bun, restores `.env` from the `ENV` secret, installs with `bun install --frozen-lockfile` and runs `bun run eas:deploy`. When the GitHub keys are renamed locally, refresh `ENV`.
- `build/`, `node_modules/` and `.expo/` are generated/ignored. Edit source under `src/` and root configs, not `build/`.
- `expo export` can keep Metro's transformer cache across runs even with `--clear` — if a rebuilt bundle still shows previously inlined strings, delete `.expo/web/cache` and `build/` and export again.

## Maintenance
- Keep `README.md`, `CONTRIBUTING.md`, `DESIGN.md`, and this file in sync with behavioral/config changes. State each fact once in its canonical doc and reference it elsewhere.
- Update `.gitignore`/`.dockerignore` when new generated artifacts or local files appear.
- Follow `CONTRIBUTING.md` for formatting and commit prefixes: `(new|fix|refactor|chore|ui) <Short description>`. Commit automatically when work is done, staging only intentional files (never `.env`); never push automatically.
