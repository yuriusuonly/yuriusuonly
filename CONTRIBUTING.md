# Contributing

Conventions for files, code, documentation, and commits in this repository. Follow them when editing; they are enforced by review, not by tooling.

## Prerequisites & setup
- Bun ≥1.4.5 is the only runtime (`bun install`, `bun run ...`, `bun run bun:test`); Docker image and CI use Bun 1.4.5 too.
- Docker + Compose for containerized runs. `eas-cli` is invoked on demand via `bun x --bun` by the `eas:*` scripts; `gh` and `git` are system tools wrapped by launchers; Caddy is bundled in the Docker image, so local Caddy commands need a local install.
- Run `bun install` (installs from `bun.lock`). `.env` is gitignored and is the **single source of truth** for configuration — do not add fallback/default values elsewhere. Keep it POSIX-compatible (`KEY=value` lines): `system/environment.js` parses it with `node:util.parseEnv`, Compose interpolates it for ports/build args, and MCP servers inherit it from the launcher.
- GitHub credentials use `GITHUB_REPOSITORY` and `GITHUB_TOKEN` (the `DOT_ENV` repository secret must be refreshed when they change locally).

## Development workflow
- The app is **web-only** (Expo Router, Metro, static web output with API routes). Do not assume native platforms are configured.
- Edit source in the `app/`, `components/`, `screens/`, `shared/`, `stores/`, and `stylesheets/` folders and in root configs. Do not edit generated artifacts in `build/`, `node_modules/`, or `.expo/`.
- `package.json` scripts are the single source of truth for tool invocations, but they call thin launchers in `scripts/` — do not put `set -a && . ./.env` or long shell pipelines in `package.json`. Launchers load `.env`, preserve argv order with `rawArguments()`, chdir to the root, and spawn tools through `system/process.js`.
- Keep `package.json` dependency entries limited to what is actually imported/used in source, root configs, or scripts. List explicitly imported packages even if another package also depends on them. `devDependencies` holds workspace-local tooling (`@opencode/cli`, `skills`).
- Expo's CLI ignores its port env var, so `scripts/expo.js` appends `--port` from `URL_PORT` for `start`/`serve`. Add similar env-derived arguments in the relevant launcher, not in the script string.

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
| Functions | Arrow functions only in `system/*` and `scripts/*`; `export default function` is used by Expo config modules |
| Language | Vanilla JavaScript (ESM); no TypeScript files or type annotations |
| Built-ins | Wrap the corresponding Node built-in rather than reimplementing it; scripts import only from `system/*`, never `node:*` directly |
| Console | `console.js` exports `info`, `warn`, `error`, `debug`, and `trace`; `error` prints errors, `debug(task, ...args)` times a sync or async task and prints only its elapsed duration, and object values use `util.inspect` at unlimited depth |

### Return values
Implementations return only literal data types: object literals, array literals, strings, numbers, booleans, and arrow functions. Class instances, `Date`, `URL`, and stream objects force callers to know a concrete type, so keep return values serializable. Thrown values are the exception: a module with a real failure path defines a private `*Error` factory returning a plain `{ name, message, cause }` object.

### Error handling
| Module | Failure behavior |
| --- | --- |
| `argument.js` | Throws `ArgumentError` for invalid input |
| `console.js` | Delegates to `node:console`; throws `ConsoleError` with `cause` for a failed built-in call |
| `date.js` | Returns `""` or a `valid: false` object for invalid input |
| `environment.js` | `load()` throws `EnvironmentError` with `cause`, except with `{ optional: true }`, which returns `{}` for a missing file |
| `io.js` | Throws `IoError` with `cause` |
| `os.js` | Cannot fail |
| `path.js` | Throws `PathError` for failed filesystem operations and missing paths in `details()` |
| `process.js` | `exec` and `spawn` return an `error` field; invalid commands throw `ProcessError` |
| `signal.js` | Cannot fail for valid signal names |
| `uri.js` | `url()` returns `null` for invalid input |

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
  A["Browser / Client"] -->|"HTTPS :URL_PROXY_PORT"| B["Caddy"]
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
  C -->|"Local"| D["bun run expo:serve (:URL_PORT) behind Caddy"]
  C -->|"Docker"| E["bun run docker:build (Dockerfile)"]
  E --> F["Container runs expo serve + Caddy via Bun"]
  F --> G["Healthcheck GET /api/health on :URL_PORT"]
```

## Routing & API conventions (Expo Router)
- File-based routes live in `app/`.
- API/special web routes use the `+api` suffix, e.g. `api/health+api.js` → `/api/health`, `robots.txt+api.js`, `manifest.json+api.js`, `service-worker.js+api.js`. Handlers receive a web `Request` and return a `Response`.
- Root layout is `app/_layout.js`; custom document shell is `app/+html.js`.

### Adding a page/route
1. Create `app/<route>.js` and `export default` the screen component (React Native Web primitives with NativeWind `className`).
2. If it should register in the navigator, nothing else is needed — the Stack renders all file routes; use the `+not-found.js` pattern for unmatched routes.
3. Add the route to the **Routes & endpoints** table in `README.md`.

### Adding an API route
1. Create `app/<path>+api.js` with `export function GET()` (and other HTTP verbs when needed), receiving a web `Request` and returning a `Response`.
2. Set a correct `Content-Type` and sensible cache semantics (e.g. `Cache-Control: no-store` for probes like `/api/health`).
3. Add the endpoint to the **Routes & endpoints** table in `README.md` (and note build/runtime coupling, e.g. the Docker healthcheck).

## Styling & config
- Use NativeWind/Tailwind classes (`className`) with React Native Web primitives. Global CSS is `stylesheets/global.css` (imported in the layout and wired via `withNativeWind` in `metro.config.js`).
- Tailwind content scans the `app/`, `components/`, `screens/`, `shared/`, and `stores/` folders (`**/*.{js,jsx,ts,tsx}` under each); dark mode is `class`-based.
- Client-visible config comes from `EXPO_PUBLIC_*` vars (see `shared/config.js`, `app.config.js`). Keep secrets out of `EXPO_PUBLIC_*`.

## Verification
- Run `bun run bun:test` before finishing any change to `system/*` or `scripts/*`; scripts are verified by running them.
- No lint/typecheck scripts are configured. Verify app changes with `bun run expo:build` and/or `bun run expo:start` (and `bun run docker:build` when touching container/runtime config).
- `/api/health` returns `{ status: "ok", timestamp, uptime }` with `Cache-Control: no-store` (used by the Docker healthcheck).

## Documentation maintenance
- Keep `README.md`, `CONTRIBUTING.md`, `DESIGN.md`, and `AGENTS.md` in sync with relevant changes. State each fact once in its canonical doc and reference it elsewhere.

## Commits & PRs
- Commit messages use `(new)`, `(fix)`, `(refactor)`, `(chore)`, or `(ui)` followed by a short description whose first letter is uppercase, e.g. `(new) Add env-aware Expo launcher`.
- Commit automatically as work completes, staging only intentional files (never `.env`). **Never push automatically** — pushes are explicit requests; the push-to-deploy workflow handles deploys, and an explicit deploy push uses `bun run github:deploy`.
- Keep changes focused; include manual verification steps in commits when relevant.
