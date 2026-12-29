// =============================
// E2E Global Setup
// =============================
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const webDirectory = fileURLToPath(new URL("..", import.meta.url));
const apiDirectory = fileURLToPath(new URL("../../api", import.meta.url));
const apiPort = process.env.E2E_API_PORT ?? "3100";
const webPort = process.env.E2E_WEB_PORT ?? "5174";
const apiOrigin = `http://127.0.0.1:${apiPort}`;
const webOrigin = `http://127.0.0.1:${webPort}`;
const mongodbUri =
  process.env.E2E_MONGODB_URI ?? "mongodb://127.0.0.1:27017/task_manager_e2e";
const childProcesses = [];

const startProcess = (name, command, args, cwd, env) => {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];

  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding("utf8");
    stream.on("data", (chunk) => output.push(chunk));
  }

  childProcesses.push({ child, name, output });
  return childProcesses.at(-1);
};

const stopProcess = async ({ child }) => {
  if (child.exitCode !== null || child.signalCode !== null) return;

  const exited = once(child, "exit");
  child.kill("SIGTERM");
  await Promise.race([exited, delay(5000)]);

  if (child.exitCode === null && child.signalCode === null) {
    const forceExited = once(child, "exit");
    child.kill("SIGKILL");
    await forceExited;
  }
};

const waitForService = async ({ child, name, output }, url) => {
  const deadline = Date.now() + 90000;
  let lastError;

  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      const recentOutput = output.join("").split("\n").slice(-40).join("\n");
      throw new Error(`${name} exited before becoming ready.\n${recentOutput}`);
    }

    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(1500),
      });
      if (response.ok) return;
      lastError = new Error(`${name} returned HTTP ${response.status}.`);
    } catch (error) {
      lastError = error;
    }

    await delay(500);
  }

  const recentOutput = output.join("").split("\n").slice(-40).join("\n");
  throw new Error(
    `${name} did not become ready at ${url}. ${lastError?.message ?? ""}\n${recentOutput}`,
  );
};

export default async function globalSetup() {
  const apiProcess = startProcess(
    "API",
    process.execPath,
    ["src/server.js"],
    apiDirectory,
    {
      NODE_ENV: "test",
      PORT: apiPort,
      MONGODB_URI: mongodbUri,
      CORS_ORIGIN: webOrigin,
      JWT_ACCESS_SECRET: "e2e-access-secret-for-local-test-only",
      JWT_REFRESH_SECRET: "e2e-refresh-secret-for-local-test-only",
      LOG_LEVEL: "silent",
    },
  );

  const webProcess = startProcess(
    "Web app",
    process.execPath,
    [
      fileURLToPath(
        new URL("../../../node_modules/vite/bin/vite.js", import.meta.url),
      ),
      "--host",
      "127.0.0.1",
      "--port",
      webPort,
      "--strictPort",
    ],
    webDirectory,
    { VITE_BASE_URI: `${apiOrigin}/api/v1` },
  );

  try {
    await waitForService(apiProcess, `${apiOrigin}/health`);
    await waitForService(webProcess, webOrigin);
  } catch (error) {
    for (const service of [...childProcesses].reverse()) {
      await stopProcess(service);
    }
    throw error;
  }

  return async () => {
    for (const service of [...childProcesses].reverse()) {
      await stopProcess(service);
    }
  };
}
