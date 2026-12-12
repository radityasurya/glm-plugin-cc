import { describe, it, expect, afterEach } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), "..", "plugins", "glm", "scripts");
let tmpDir;

// Starts the real broker in a child process. HOME points at the temp dir, so the job
// store under ~/.glm-plugin is never read or written.
function runBroker(scriptsDir) {
  return spawnSync(process.execPath, [join(scriptsDir, "glm-broker.mjs"), "status"], {
    encoding: "utf8",
    env: { HOME: join(tmpDir, "home") },
  });
}

afterEach(() => {
  if (tmpDir) rmSync(tmpDir, { recursive: true, force: true });
});

describe("broker entry", () => {
  it("runs when started through a symlinked directory, as it does through the real path", () => {
    // Same shape as a Claude profile whose `plugins` directory links to ~/.claude/plugins.
    tmpDir = mkdtempSync(join(tmpdir(), "glm-broker-symlink-"));
    mkdirSync(join(tmpDir, "home"));
    symlinkSync(SCRIPTS, join(tmpDir, "plugins-link"), "dir");

    const real = runBroker(SCRIPTS);
    const linked = runBroker(join(tmpDir, "plugins-link"));

    expect(real.status).toBe(0);
    expect(real.stdout.trim()).toBe("(no glm jobs yet)");
    expect(linked.status).toBe(real.status);
    expect(linked.stdout).toBe(real.stdout);
  });
});
