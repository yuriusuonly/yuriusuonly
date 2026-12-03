#!/usr/bin/env bun

/**
 * @fileoverview Env-aware CLI launcher.
 * Loads .env from the repository root, merges it over the host environment,
 * resolves a named command, and forwards arguments to the child process.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { argv, chdir, env as hostEnv, execPath, exit } from "node:process";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

// Resolve the repository root relative to this file so the wrapper works
// from any directory, including container entrypoints.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
chdir(root);

// Bun's automatic .env loading is disabled in bunfig.toml; .env stays the
// single source of truth and its values take precedence over host variables.
const envPath = join(root, ".env");
const fileEnv = existsSync(envPath) ? parseEnv(readFileSync(envPath, "utf8")) : {};
const environment = {
  ...hostEnv,
  ...fileEnv
};

/** Executable and fixed leading arguments for each supported command alias. */
const targets = {
  bun: [execPath],
  docker: ["docker"],
  eas: [execPath, "x", "--bun", "eas-cli"],
  expo: [execPath, join(root, "node_modules", "expo", "bin", "cli")],
  gh: ["gh"],
  git: ["git"],
  opencode: [execPath, "x", "--trust", "@opencode/cli"],
  skills: [execPath, "x", "skills"]
};

const [name, ...args] = argv.slice(2);
const target = targets[name];

if (!target) {
  console.error(`Unsupported command: ${name ?? "(none)"}`);
  exit(1);
}

const [command, ...prefix] = target;

// Expo's dev and static servers ignore URL_PORT in the environment, so pass
// the port explicitly. The container supplies URL_PORT as a real env var.
if (name === "expo" && (args[0] === "start" || args[0] === "serve") && environment.URL_PORT && !args.includes("--port")) {
  args.push("--port", environment.URL_PORT);
}

// `bun x local-ssl-proxy` takes its ports from .env; Docker passes --hostname
// explicitly so the listener binds all container interfaces.
if (name === "bun" && args.includes("local-ssl-proxy")) {
  if (!args.includes("--source")) args.push("--source", environment.URL_PROXY_PORT);
  if (!args.includes("--target")) args.push("--target", environment.URL_PORT);
}


// Scope gh secret set to the configured repository when no --repo was given.
if (name === "gh" && args[0] === "secret" && args[1] === "set" && !args.includes("--repo") && environment.GITHUB_REPOSITORY) {
  args.push("--repo", environment.GITHUB_REPOSITORY);
}

// Push with a short-lived credential helper instead of an interactive prompt.
if (name === "git" && args[0] === "push") {
  if (!environment.GITHUB_TOKEN) {
    console.error("Missing GITHUB_TOKEN for git push");
    exit(1);
  }

  Object.assign(environment, {
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "credential.helper",
    GIT_CONFIG_VALUE_0: '!f() { printf "username=x-access-token\\npassword=%s\\n" "$GITHUB_TOKEN"; }; f',
    GIT_TERMINAL_PROMPT: "0"
  });

  // Always refresh the `ENV` GitHub secret from .env before pushing.
  if (existsSync(envPath)) {
    const secretArgs = ["secret", "set", "ENV"];
    if (environment.GITHUB_REPOSITORY) secretArgs.push("--repo", environment.GITHUB_REPOSITORY);

    const secret = spawnSync("gh", secretArgs, {
      cwd: root,
      env: environment,
      stdio: ["pipe", "inherit", "inherit"],
      input: readFileSync(envPath, "utf8")
    });

    if (secret.error || secret.status !== 0) {
      console.error("Failed to update GitHub ENV secret before push");
      exit(secret.status ?? 1);
    }
  }
}

// `git remote add origin` with no URL uses GITHUB_REPOSITORY.
if (name === "git" && args[0] === "remote" && args[1] === "add" && args[2] === "origin" && !args[3] && environment.GITHUB_REPOSITORY) {
  args.push(environment.GITHUB_REPOSITORY);
}

const result = spawnSync(command, [...prefix, ...args], {
  stdio: "inherit",
  cwd: root,
  env: environment
});

exit(result.status ?? 1);
