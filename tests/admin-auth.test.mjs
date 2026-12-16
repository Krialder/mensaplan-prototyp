import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";
import test from "node:test";

const appRoot = path.resolve("src/app/verwaltung");

async function collectAdminRoutes(dir = appRoot) {
  const entries = await readdir(dir, { withFileTypes: true });
  const routes = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      routes.push(...(await collectAdminRoutes(fullPath)));
      continue;
    }

    if (entry.isFile() && entry.name === "page.tsx") {
      const relativeDir = path.relative(appRoot, path.dirname(fullPath));
      const routeSegments = relativeDir
        .split(path.sep)
        .filter((segment) => segment && !segment.startsWith("(") && !segment.startsWith("@"));

      const routePath = `/verwaltung${routeSegments.length ? `/${routeSegments.join("/")}` : ""}`;
      routes.push({ routePath, filePath: fullPath });
    }
  }

  return routes.sort((a, b) => a.routePath.localeCompare(b.routePath));
}

async function startDevServer(port) {
  const child = spawn("node_modules/.bin/next", ["dev", "--port", String(port), "--hostname", "127.0.0.1"], {
    env: {
      ...globalThis.process.env,
      PERSONAL_ACCESS_PASSWORD: "test-personal-password",
      SESSION_SECRET: "test-session-secret",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  const ready = new Promise((resolve, reject) => {
    let output = "";

    const onData = (chunk) => {
      output += chunk.toString();
      if (output.includes("Ready") || output.includes("ready")) {
        resolve();
      }
    };

    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    child.on("exit", (code) => reject(new Error(`next dev exited early (${code})`)));
  });

  await ready;
  return child;
}

async function stopServer(server) {
  if (server.killed) {
    return;
  }

  await new Promise((resolve) => {
    const timeout = setTimeout(() => {
      server.kill("SIGKILL");
      resolve();
    }, 5_000);
    server.once("exit", () => {
      clearTimeout(timeout);
      resolve();
    });
    server.kill("SIGTERM");
  });

  server.stdout?.destroy();
  server.stderr?.destroy();
}

test("all admin pages reject unauthenticated access", { timeout: 120_000 }, async () => {
  const routes = await collectAdminRoutes();
  assert.ok(routes.length > 0, "expected at least one admin page under src/app/verwaltung");

  const port = 3210;
  const server = await startDevServer(port);

  try {
    for (const { routePath } of routes) {
      const response = await fetch(`http://127.0.0.1:${port}${routePath}`, { redirect: "manual" });
      assert.equal(response.status, 307, `${routePath} should redirect when unauthenticated`);
      assert.equal(response.headers.get("location"), "/login", `${routePath} should redirect to /login`);
    }
  } finally {
    await stopServer(server);
  }
});

test("auth cookie options include HttpOnly and conditional Secure", async () => {
  const authSource = await readFile("src/lib/auth.ts", "utf8");

  assert.match(authSource, /httpOnly:\s*true/);
  assert.match(authSource, /\bsecure\b/);
  assert.match(authSource, /x-forwarded-proto/);
});

test("all admin pages call the central role check", async () => {
  const routes = await collectAdminRoutes();

  for (const { routePath, filePath } of routes) {
    const source = await readFile(filePath, "utf8");

    assert.match(source, /requireRole\("personal"\)/, `${routePath} must call requireRole("personal")`);
  }
});
