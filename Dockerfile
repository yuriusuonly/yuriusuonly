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

# Build args from .env (via docker-compose `build.args`); consumed at runtime by
# the Caddyfile's `{$URL_PORT}`/`{$URL_PROXY_PORT}` placeholders.
ARG URL_PORT
ARG URL_PROXY_PORT
ENV URL_PORT=${URL_PORT} URL_PROXY_PORT=${URL_PROXY_PORT}

# Caddy binary from the official image
COPY --from=caddy:2-alpine /usr/bin/caddy /usr/local/bin/caddy

WORKDIR /app

# Production deps (expo serve needs expo CLI; all deps are runtime deps)
COPY package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/build ./build
COPY Caddyfile ./
COPY scripts ./scripts
COPY system ./system

# No CMD: both service commands are plain argv arrays in `docker-compose.yml` —
# the image is only the built artifact ("build once, define commands at the
# compose level"). `expo serve` needs `--port`, which the launcher takes from
# URL_PORT (injected as a container env var), so the commands live in compose.
