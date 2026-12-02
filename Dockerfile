# Syntax: docker/dockerfile:1

# --- Build: install deps and export the static web app ---
FROM oven/bun:1.4.5-alpine AS builder
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run expo:build

# --- Runtime image, shared by the two `docker-compose.yml` services ---
FROM oven/bun:1.4.5-alpine

# Build args from .env (via docker-compose `build.args`); src/main.js reads
# URL_PORT for the app and URL_PROXY_PORT for the HTTPS proxy.
ARG URL_PORT
ARG URL_PROXY_PORT
ENV URL_PORT=${URL_PORT} URL_PROXY_PORT=${URL_PROXY_PORT}

WORKDIR /app

# Warm the bunx cache so local-ssl-proxy can start without a fresh download.
RUN bun x local-ssl-proxy --version

# Production deps (expo serve needs expo CLI; all deps are runtime deps)
COPY package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/build ./build
COPY bunfig.toml ./
COPY src ./src

# No CMD: both service commands are plain argv arrays in `docker-compose.yml` —
# the image is only the built artifact ("build once, define commands at the
# compose level"). `expo serve` needs `--port`, which src/main.js takes from
# URL_PORT (injected as a container env var), so the commands live in compose.
