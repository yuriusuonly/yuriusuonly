# Contributing

Conventions for files, code, documentation, and commits in this repository. Follow them when editing; they are enforced by review, not by tooling.

## Prerequisites & setup
- Bun ≥1.4.5 is the only runtime (`bun install`, `bun run ...`, `bun run bun:test`); Docker image and CI use Bun 1.4.5 too.
- Docker + Compose for containerized runs. `eas-cli`, `local-ssl-proxy`, OpenCode, and skills are fetched on demand via `bun x` through the launcher; `gh` and `git` are system tools routed through the launcher.
- Run `bun install` (installs from `bun.lock`). `.env` is gitignored and is the **single source of truth** for configuration — do not add fallback/default values elsewhere. Keep it POSIX-compatible (`KEY=value` lines): `src/main.js` parses it with `node:util.parseEnv`, Compose interpolates it for ports/build args, and MCP servers inherit it from OpenCode launched through the wrapper.
- GitHub credentials use `GITHUB_REPOSITORY` and `GITHUB_TOKEN` (the `ENV` repository secret must be refreshed when they change locally).

## Development workflow
- The app is **web-only** (Expo Router, Metro, static web output with API routes). Do not assume native platforms are configured.
- Edit source under `src/` and root configs. Do not edit generated artifacts in `build/`, `node_modules/`, or `.expo/`.
- `package.json` scripts are the single source of truth for tool invocations. Each calls `bun ./src/main.js <command> ...`; do not put `set -a && . ./.env` or long shell pipelines in `package.json`. The wrapper forwards argv in order, chdirs to the root, loads `.env`, and spawns the tool with the merged environment.
- Keep `package.json` dependency entries limited to what is actually imported/used in source, root configs, or the launcher. List explicitly imported packages even if another package also depends on them. Tooling that is only invoked on demand (`@opencode/cli`, `skills`) is fetched via `bun x` in the launcher instead of being a dependency.
- Expo's CLI ignores its port env var, so the wrapper appends `--port` from `URL_PORT` for `start`/`serve`. Add similar env-derived arguments in `src/main.js`, not in the script string.

## File format (all files)
| Rule | Value | Notes |
| --- | --- | --- |
| Indentation | 2 spaces | No tabs |
| Trailing whitespace | Trimmed | No spaces or tabs at line ends |
| Final newline | Inserted | Every text file ends with one newline |
| Line endings | LF | No CRLF |

Binary assets are exempt from the text-file rules.

## JSON/TOML
- Always expand `{}` and `[]`, including empty ones: opening and closing tokens go on their own lines. Put one value per line.
- Keep `package.json` `scripts` alphabetically ordered so each base command sits with its `:` variants.

```json
{
  "name": "Template",
  "scripts": {
  },
  "items": [
    "a",
    "b"
  ]
}
```

## JavaScript
### Statement order
1. `import` statements
2. variable declaration statements
3. function declaration statements
4. `export {...}` statement
5. `export default` statement

Arrow functions assigned to `const` are declarations, so the function-declaration slot stays empty in this repo.

```js
import { readFile } from "node:fs/promises";

const root = "/path";

/** Reads a file as text. */
const load = async (path) => readFile(path, "utf8");

export {
  load
};
```

### Conventions
| Rule | Convention |
| --- | --- |
| Object/array literals | Expand when they hold 2 or more values, one value per line |
| Trailing commas | Trim them in JS files, including expanded literals, imports, exports, and destructuring |
| Import/export/destructuring | Expand when they name 2 or more bindings |
| JSDoc | Always on public variables and functions, with `@param`/`@returns` where applicable; `@module` on app modules; never `@example` |
| Functions | Use `export default function` for Expo config modules; the launcher is a top-level script |
| Language | Vanilla JavaScript (ESM); no TypeScript files or type annotations |
| Built-ins | The launcher imports Node APIs directly from `node:*`; app modules stick to framework APIs |
| Console | Launcher errors print to stderr and exit non-zero; tool output is inherited so progress stays visible |

## Markdown
| Data | Format |
| --- | --- |
| Key-value pairs, layout data | Table |
| Files and directories | Tree-like structure |
| Flow charts and diagrams | Mermaid code block |

Trees use `├──`, `└──`, and `│` prefixes. Diagrams use fenced `mermaid` blocks. Explain why a rule or field exists, not just what it is; reserve tables for key-value maps and layout data.

## Guides
### Project structure (tree)
Show the canonical up-to-date tree from `README.md` → **Project structure**; keep trees in tree-like format. (The canonical snapshot lives there — do not duplicate it here so there is a single source of truth.)

### Diagrams & flowcharts (Mermaid)
Use Mermaid for diagrams/flowcharts. Example: local dev/proxy runtime flow:

```mermaid
flowchart LR
  A["Browser / Client"] -->|"HTTPS :URL_PROXY_PORT"| B["local-ssl-proxy"]
  B -->|"reverse_proxy localhost:URL_PORT"| C["Expo Router app (expo serve / dev server via Bun)"]
  C --> D["Static web output"]
  C --> E["API routes (/api/health, /manifest.json, /robots.txt, /service-worker.js)"]
  C --> F["Service worker registered on mount"]
```

Example: build & deploy pipeline:

```mermaid
flowchart TD
  A["bun run expo:build (expo export --platform web)"] --> B["build/"]
  B --> C{"Deploy target"}
  C -->|"Local"| D["bun run expo:serve (:URL_PORT) behind local-ssl-proxy"]
  C -->|"Docker"| E["bun run docker:build (Dockerfile)"]
  E --> F["Container runs expo serve + local-ssl-proxy via Bun"]
  F --> G["Healthcheck GET /api/health on :URL_PORT"]
```

## Routing & API conventions (Expo Router)
- File-based routes live in `src/app/`.
- API/special web routes use the `+api` suffix, e.g. `api/health+api.js` → `/api/health`, `robots.txt+api.js`, `manifest.json+api.js`, `service-worker.js+api.js`. Handlers receive a web `Request` and return a `Response`.
- Root layout is `src/app/_layout.js`; custom document shell is `src/app/+html.js`.

### Adding a page/route
1. Create `src/app/<route>.js` and `export default` the screen component (React Native Web primitives with NativeWind `className`).
2. If it should register in the navigator, nothing else is needed — the Stack renders all file routes; use the `+not-found.js` pattern for unmatched routes.
3. Add the route to the **Routes & endpoints** table in `README.md`.

### Adding an API route
1. Create `src/app/<path>+api.js` with `export function GET()` (and other HTTP verbs when needed), receiving a web `Request` and returning a `Response`.
2. Set a correct `Content-Type` and sensible cache semantics (e.g. `Cache-Control: no-store` for probes like `/api/health`).
3. Add the endpoint to the **Routes & endpoints** table in `README.md` (and note build/runtime coupling, e.g. the Docker healthcheck).

## Styling & config
- Use NativeWind/Tailwind classes (`className`) with React Native Web primitives. Global CSS is `src/stylesheets/global.css` (imported in the layout and wired via `withNativeWind` in `metro.config.js`).
- Tailwind content scans `src/**/*.{js,jsx,ts,tsx}`; dark mode is `class`-based.
- Client-visible config comes from `EXPO_PUBLIC_*` vars (see `src/shared/config.js`, `app.config.js`). Keep secrets out of `EXPO_PUBLIC_*`.

## Verification
- Run `bun run bun:test` before finishing any change to `src/main.js` or `package.json`; the launcher tests cover forwarding, exit codes, and unsupported commands.
- No lint/typecheck scripts are configured. Verify app changes with `bun run expo:build` and/or `bun run expo:start` (and `bun run docker:build` when touching container/runtime config).
- `/api/health` returns `{ status: "ok", timestamp, uptime }` with `Cache-Control: no-store` (used by the Docker healthcheck).

## Documentation maintenance
- Keep `README.md`, `CONTRIBUTING.md`, `DESIGN.md`, and `AGENTS.md` in sync with relevant changes. State each fact once in its canonical doc and reference it elsewhere.

## Commits & PRs
- Commit messages use `(new)`, `(fix)`, `(refactor)`, `(chore)`, or `(ui)` followed by a short description whose first letter is uppercase, e.g. `(new) Add env-aware Expo launcher`.
- Commit automatically as work completes, staging only intentional files (never `.env`). **Never push automatically** — pushes are explicit requests; the push-to-deploy workflow handles deploys, and a manual push uses `bun run git push origin HEAD`, which first refreshes the `ENV` secret.
- Keep changes focused; include manual verification steps in commits when relevant.
