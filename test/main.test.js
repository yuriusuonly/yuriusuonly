/**
 * @fileoverview Tests for the env-aware CLI launcher in src/main.js.
 * Tests avoid relying on repository .env secret values.
 */

import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "bun:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Run src/main.js with the provided arguments.
 *
 * @param {string[]} args - Arguments forwarded to the launcher.
 * @returns {import("node:child_process").SpawnSyncReturns<string>} Spawn result.
 */
const run = (args) =>
  spawnSync("bun", ["./src/main.js", ...args], {
    cwd: root,
    encoding: "utf8"
  });

describe("src/main.js", () => {
  test("forwards flags to a spawned command", () => {
    const result = run(["bun", "-p", "process.version"]);
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toMatch(/^v\d+/);
  });

  test("bun passthrough script forwards arguments", () => {
    const result = spawnSync("bun", ["run", "bun", "--", "--version"], {
      cwd: root,
      encoding: "utf8"
    });
    expect(result.status).toBe(0);
    expect(result.stdout).toMatch(/^1\./);
  });

  test("propagates spawned command exit code", () => {
    const result = run(["bun", "-e", "process.exit(7)"]);
    expect(result.status).toBe(7);
  });

  test("rejects commands that are not configured", () => {
    const result = run(["not-a-command"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Unsupported command");
  });
});
